/**
 * SafeSakhi Service Worker with Background Sync
 * Automatically uploads locally-captured offline incident reports from IndexedDB
 */

const CACHE_NAME = 'safesakhi-cache-v2';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/favicon.ico',
];

const DB_NAME = 'SafeSakhiOfflineDB';
const DB_VERSION = 1;
const STORE_NAME = 'offline_incidents';

// Install Event - Precache critical shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Precache notice:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate Event - Clean old caches and claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Network-First for APIs & Dynamic routes, Cache-Fallback for static assets
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip POST and non-GET requests for cache
  if (request.method !== 'GET') {
    return;
  }

  // API endpoints are always network-only
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Navigation requests: Network first with cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match('/index.html');
        return cached || new Response('Offline - SafeSakhi Local Mode Active', {
          headers: { 'Content-Type': 'text/html' }
        });
      })
    );
    return;
  }

  // Static assets: Stale while revalidate
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseToCache));
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});

// Background Sync Event Listener
self.addEventListener('sync', (event) => {
  console.log('[SW] Background Sync event triggered:', event.tag);
  if (event.tag === 'sync-offline-incidents' || event.tag === 'sync-incident-reports') {
    event.waitUntil(processBackgroundSyncInWorker());
  }
});

// Process unsynced IndexedDB items directly inside Service Worker
async function processBackgroundSyncInWorker() {
  try {
    const db = await openIndexedDbInWorker();
    const pendingItems = await getPendingIncidentsFromDb(db);

    console.log(`[SW Sync] Found ${pendingItems.length} pending offline incidents to upload.`);

    let syncedCount = 0;
    for (const item of pendingItems) {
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
          const resJson = await response.json();
          await updateIncidentStatusInDb(db, item.id, 'synced', resJson?.incident?.id);
          syncedCount++;
        }
      } catch (postErr) {
        console.warn(`[SW Sync] Failed to upload incident ${item.id}:`, postErr);
      }
    }

    // Notify any active clients
    const clients = await self.clients.matchAll();
    clients.forEach((client) => {
      client.postMessage({
        type: 'OFFLINE_SYNC_TRIGGERED',
        syncedCount,
      });
    });
  } catch (err) {
    console.warn('[SW Sync] Worker background sync process notice:', err);
  }
}

// Helper: Open IndexedDB within Service Worker context
function openIndexedDbInWorker() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Helper: Get pending items from IndexedDB
function getPendingIncidentsFromDb(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const all = req.result || [];
      const pending = all.filter((i) => i.syncStatus === 'pending' || i.syncStatus === 'failed');
      resolve(pending);
    };
    req.onerror = () => reject(req.error);
  });
}

// Helper: Mark item status in IndexedDB
function updateIncidentStatusInDb(db, id, status, serverId) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const data = getReq.result;
      if (!data) return resolve();
      data.syncStatus = status;
      data.syncedAt = new Date().toISOString();
      if (serverId) data.serverId = serverId;
      const putReq = store.put(data);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

// Message handler for client communication
self.addEventListener('message', (event) => {
  if (event.data?.type === 'TRIGGER_SYNC') {
    event.waitUntil(processBackgroundSyncInWorker());
  } else if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
