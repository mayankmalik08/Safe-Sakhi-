import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  QueuedOfflineIncident,
  enqueueOfflineIncident,
  getQueuedIncidents,
  getPendingIncidentCount,
  syncAllPendingIncidents,
  removeQueuedIncident,
  clearSyncedIncidents,
  subscribeToOfflineQueue,
  isNetworkOffline,
  setSimulatedOffline as setOfflineFlag,
  getSimulatedOffline,
  initBackgroundSyncListeners,
} from '../services/offlineSyncService';
import { dbService } from '../services/db';
import { useSafety } from './SafetyContext';

interface SyncContextType {
  isOnline: boolean;
  isRealOnline: boolean;
  isSimulatedOffline: boolean;
  setSimulatedOffline: (offline: boolean) => void;
  pendingCount: number;
  queuedIncidents: QueuedOfflineIncident[];
  isSyncing: boolean;
  lastSyncResult: { attempted: number; synced: number; failed: number } | null;
  triggerManualSync: () => Promise<{ attempted: number; synced: number; failed: number }>;
  submitReport: (
    report: Omit<QueuedOfflineIncident, 'id' | 'queuedAt' | 'syncStatus' | 'retryCount'>
  ) => Promise<{ isOffline: boolean; reportId: string }>;
  deleteQueuedReport: (id: string) => Promise<void>;
  clearSynced: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export const SyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useSafety();

  const [isRealOnline, setIsRealOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSimulatedOffline, setIsSimulatedOfflineState] = useState(getSimulatedOffline());
  const [queuedIncidents, setQueuedIncidents] = useState<QueuedOfflineIncident[]>([]);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncResult, setLastSyncResult] = useState<{
    attempted: number;
    synced: number;
    failed: number;
  } | null>(null);

  const isOnline = isRealOnline && !isSimulatedOffline;

  // Initialize service worker & global sync listeners
  useEffect(() => {
    initBackgroundSyncListeners();

    // Register service worker if supported
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('[SafeSakhi PWA] Service worker registered with scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('[SafeSakhi PWA] Service worker registration notice:', err);
        });
    }

    const handleOnline = () => {
      setIsRealOnline(true);
      showToast('🌐 Network connection restored. Auto-syncing offline incident queue...');
    };

    const handleOffline = () => {
      setIsRealOnline(false);
      showToast('📡 You are offline. Locally captured incident reports will be saved to IndexedDB.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Subscribe to IndexedDB changes
    const unsubscribe = subscribeToOfflineQueue((list) => {
      setQueuedIncidents(list);
      setPendingCount(list.filter((i) => i.syncStatus === 'pending' || i.syncStatus === 'failed').length);
    });

    const handleSyncComplete = (e: any) => {
      const detail = e.detail;
      if (detail && detail.synced > 0) {
        showToast(`✓ Background Sync: ${detail.synced} offline incident(s) uploaded to community radar!`);
      }
    };
    window.addEventListener('safesakhi-sync-complete', handleSyncComplete);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('safesakhi-sync-complete', handleSyncComplete);
      unsubscribe();
    };
  }, [showToast]);

  const setSimulatedOffline = useCallback(
    (offline: boolean) => {
      setIsSimulatedOfflineState(offline);
      setOfflineFlag(offline);
      if (offline) {
        showToast('📡 Simulated Offline Mode enabled. New incident reports will queue in IndexedDB.');
      } else {
        showToast('🌐 Simulated Online Mode restored. Auto-syncing offline queue...');
      }
    },
    [showToast]
  );

  const triggerManualSync = useCallback(async () => {
    if (!isOnline) {
      showToast('Cannot sync while offline. Please restore connectivity first.');
      return { attempted: 0, synced: 0, failed: 0 };
    }

    setIsSyncing(true);
    try {
      const res = await syncAllPendingIncidents();
      setLastSyncResult({ attempted: res.attempted, synced: res.synced, failed: res.failed });
      if (res.synced > 0) {
        showToast(`✓ Successfully synchronized ${res.synced} offline incident report(s)!`);
      } else if (res.attempted === 0) {
        showToast('All reports are already synchronized. Queue is up to date.');
      } else if (res.failed > 0) {
        showToast(`⚠️ Sync notice: ${res.failed} report(s) failed to sync. Will retry.`);
      }
      return res;
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, showToast]);

  const submitReport = useCallback(
    async (
      reportData: Omit<QueuedOfflineIncident, 'id' | 'queuedAt' | 'syncStatus' | 'retryCount'>
    ) => {
      if (!isOnline) {
        // Enqueue to IndexedDB!
        const queuedItem = await enqueueOfflineIncident(reportData);
        showToast(
          '📡 Offline: Incident safely stored in device IndexedDB queue. Will auto-upload once reconnected!'
        );
        return { isOffline: true, reportId: queuedItem.id };
      }

      // Online: submit to backend and local store
      try {
        let serverId: string | null = null;
        try {
          const resp = await fetch('/api/incidents', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reportData),
          });
          if (resp.ok) {
            const data = await resp.json();
            serverId = data?.incident?.id;
          }
        } catch (apiErr) {
          console.warn('Backend API submission skipped, storing to local DB:', apiErr);
        }

        const created = await dbService.reportIncident(reportData);
        showToast('✓ Incident report submitted directly to community safety radar.');
        return { isOffline: false, reportId: serverId || created.id };
      } catch (err) {
        // Fallback: If online submission encountered an unexpected failure, store in offline queue
        console.warn('Online submission failed, falling back to IndexedDB offline queue:', err);
        const queuedItem = await enqueueOfflineIncident(reportData);
        showToast('📡 Network hiccup: Report cached in offline queue for background retry.');
        return { isOffline: true, reportId: queuedItem.id };
      }
    },
    [isOnline, showToast]
  );

  const deleteQueuedReport = useCallback(async (id: string) => {
    await removeQueuedIncident(id);
  }, []);

  const clearSynced = useCallback(async () => {
    await clearSyncedIncidents();
  }, []);

  return (
    <SyncContext.Provider
      value={{
        isOnline,
        isRealOnline,
        isSimulatedOffline,
        setSimulatedOffline,
        pendingCount,
        queuedIncidents,
        isSyncing,
        lastSyncResult,
        triggerManualSync,
        submitReport,
        deleteQueuedReport,
        clearSynced,
      }}
    >
      {children}
    </SyncContext.Provider>
  );
};

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSync must be used within a SyncProvider');
  }
  return context;
};
