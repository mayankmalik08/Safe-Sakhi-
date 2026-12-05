import { IncidentCategory, IncidentSeverity, IncidentReport } from '../types';
import { dbService } from './db';

export interface QueuedOfflineIncident {
  id: string; // Unique queue identifier
  userId?: string;
  authorName: string;
  isAnonymous: boolean;
  category: IncidentCategory;
  severity: IncidentSeverity;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  locationName: string;
  evidenceUrl?: string;
  queuedAt: string;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
  errorMessage?: string;
  syncedAt?: string;
  serverId?: string;
}

const DB_NAME = 'SafeSakhiOfflineDB';
const DB_VERSION = 1;
const STORE_NAME = 'offline_incidents';
const SYNC_TAG = 'sync-offline-incidents';

type SyncListener = (incidents: QueuedOfflineIncident[]) => void;
const listeners: Set<SyncListener> = new Set();

let simulatedOffline = false;

/**
 * Open or upgrade the IndexedDB database.
 */
export function openIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB is not supported in this environment'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('syncStatus', 'syncStatus', { unique: false });
        store.createIndex('queuedAt', 'queuedAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Helper to notify listeners of queue updates.
 */
async function notifyQueueChanged() {
  try {
    const list = await getQueuedIncidents();
    listeners.forEach((fn) => fn(list));
    // Broadcast custom event for other components/windows
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('safesakhi-queue-updated', { detail: list }));
    }
  } catch (err) {
    console.warn('Failed to notify queue change:', err);
  }
}

/**
 * Check whether application should act as offline.
 */
export function isNetworkOffline(): boolean {
  if (simulatedOffline) return true;
  return typeof navigator !== 'undefined' ? !navigator.onLine : false;
}

/**
 * Toggle simulated offline mode (for testing and demo in poor reception zones).
 */
export function setSimulatedOffline(offline: boolean) {
  simulatedOffline = offline;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('safesakhi-connectivity-changed', { detail: { isOffline: isNetworkOffline() } }));
    if (!offline) {
      // Reconnected! Automatically trigger background sync
      syncAllPendingIncidents();
    }
  }
}

export function getSimulatedOffline(): boolean {
  return simulatedOffline;
}

/**
 * Enqueue an incident report in IndexedDB when offline.
 */
export async function enqueueOfflineIncident(
  data: Omit<QueuedOfflineIncident, 'id' | 'queuedAt' | 'syncStatus' | 'retryCount'>
): Promise<QueuedOfflineIncident> {
  const db = await openIndexedDb();
  const queueItem: QueuedOfflineIncident = {
    ...data,
    id: `off_inc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    queuedAt: new Date().toISOString(),
    syncStatus: 'pending',
    retryCount: 0,
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(queueItem);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });

  await notifyQueueChanged();

  // Try to register Background Sync with Service Worker
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'SyncManager' in window) {
    try {
      const reg = await navigator.serviceWorker.ready;
      if ('sync' in reg) {
        await (reg as any).sync.register(SYNC_TAG);
      }
    } catch (err) {
      console.warn('Background sync registration not permitted:', err);
    }
  }

  return queueItem;
}

/**
 * Retrieve all queued incidents from IndexedDB.
 */
export async function getQueuedIncidents(): Promise<QueuedOfflineIncident[]> {
  try {
    const db = await openIndexedDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const sorted = (req.result as QueuedOfflineIncident[]).sort(
          (a, b) => new Date(b.queuedAt).getTime() - new Date(a.queuedAt).getTime()
        );
        resolve(sorted);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to get queued incidents from indexedDB:', err);
    return [];
  }
}

/**
 * Get count of pending (unsynced) incidents.
 */
export async function getPendingIncidentCount(): Promise<number> {
  const all = await getQueuedIncidents();
  return all.filter((i) => i.syncStatus === 'pending' || i.syncStatus === 'failed').length;
}

/**
 * Remove a specific queued incident from IndexedDB.
 */
export async function removeQueuedIncident(id: string): Promise<void> {
  const db = await openIndexedDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
  await notifyQueueChanged();
}

/**
 * Clear all already-synced items from IndexedDB.
 */
export async function clearSyncedIncidents(): Promise<void> {
  const all = await getQueuedIncidents();
  const db = await openIndexedDb();
  const synced = all.filter((i) => i.syncStatus === 'synced');

  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  for (const item of synced) {
    store.delete(item.id);
  }

  await new Promise<void>((resolve) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });

  await notifyQueueChanged();
}

/**
 * Update an individual queued incident in IndexedDB.
 */
export async function updateQueuedIncident(
  id: string,
  updates: Partial<QueuedOfflineIncident>
): Promise<void> {
  const db = await openIndexedDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);

    getReq.onsuccess = () => {
      const existing = getReq.result as QueuedOfflineIncident | undefined;
      if (!existing) return resolve();
      const updated = { ...existing, ...updates };
      const putReq = store.put(updated);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    };
    getReq.onerror = () => reject(getReq.error);
  });
  await notifyQueueChanged();
}

/**
 * Uploads all pending incidents from IndexedDB once online.
 */
export async function syncAllPendingIncidents(): Promise<{
  attempted: number;
  synced: number;
  failed: number;
  syncedReports: IncidentReport[];
}> {
  if (isNetworkOffline()) {
    return { attempted: 0, synced: 0, failed: 0, syncedReports: [] };
  }

  const all = await getQueuedIncidents();
  const pending = all.filter((i) => i.syncStatus === 'pending' || i.syncStatus === 'failed');

  if (pending.length === 0) {
    return { attempted: 0, synced: 0, failed: 0, syncedReports: [] };
  }

  let synced = 0;
  let failed = 0;
  const syncedReports: IncidentReport[] = [];

  for (const item of pending) {
    try {
      await updateQueuedIncident(item.id, { syncStatus: 'syncing' });

      // First attempt backend API sync
      let serverId: string | null = null;
      try {
        const response = await fetch('/api/incidents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: item.userId,
            authorName: item.authorName,
            isAnonymous: item.isAnonymous,
            category: item.category,
            severity: item.severity,
            title: item.title,
            description: item.description,
            latitude: item.latitude,
            longitude: item.longitude,
            locationName: item.locationName,
            evidenceUrl: item.evidenceUrl,
            offlineQueuedAt: item.queuedAt,
          }),
        });

        if (response.ok) {
          const resData = await response.json();
          serverId = resData?.incident?.id || `srv_${Date.now()}`;
        }
      } catch (networkErr) {
        console.warn('Backend /api/incidents not reachable, falling back to local database store:', networkErr);
      }

      // Record in client repository so community feed is updated
      const createdReport = await dbService.reportIncident({
        userId: item.userId,
        authorName: item.authorName,
        isAnonymous: item.isAnonymous,
        category: item.category,
        severity: item.severity,
        title: item.title,
        description: item.description,
        latitude: item.latitude,
        longitude: item.longitude,
        locationName: item.locationName,
        evidenceUrl: item.evidenceUrl,
      });

      syncedReports.push(createdReport);

      // Mark as synced in IndexedDB
      await updateQueuedIncident(item.id, {
        syncStatus: 'synced',
        syncedAt: new Date().toISOString(),
        serverId: serverId || createdReport.id,
      });

      synced++;
    } catch (err: any) {
      console.error(`Sync failed for item ${item.id}:`, err);
      failed++;
      await updateQueuedIncident(item.id, {
        syncStatus: 'failed',
        retryCount: (item.retryCount || 0) + 1,
        errorMessage: err?.message || 'Network sync error',
      });
    }
  }

  await notifyQueueChanged();

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('safesakhi-sync-complete', {
        detail: { attempted: pending.length, synced, failed, syncedReports },
      })
    );
  }

  return { attempted: pending.length, synced, failed, syncedReports };
}

/**
 * Register a callback whenever the offline incident queue changes.
 */
export function subscribeToOfflineQueue(listener: SyncListener): () => void {
  listeners.add(listener);
  // Emit initial state
  getQueuedIncidents().then((list) => listener(list));
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Global initialization of connectivity event listeners.
 */
export function initBackgroundSyncListeners() {
  if (typeof window === 'undefined') return;

  const handleOnline = () => {
    console.log('[SafeSakhi Sync] Network connection restored. Processing offline incident queue...');
    syncAllPendingIncidents();
  };

  const handleFocus = () => {
    if (navigator.onLine && !simulatedOffline) {
      syncAllPendingIncidents();
    }
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('focus', handleFocus);

  // Listen to messages from Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'OFFLINE_SYNC_TRIGGERED') {
        syncAllPendingIncidents();
      }
    });
  }

  // Initial check on load
  if (navigator.onLine && !simulatedOffline) {
    syncAllPendingIncidents();
  }
}
