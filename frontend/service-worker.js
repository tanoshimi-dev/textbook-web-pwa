const CACHE_VERSION = 'v1';
const CACHE_NAME = `pwa-demo-${CACHE_VERSION}`;
const RUNTIME_CACHE = `runtime-${CACHE_VERSION}`;

// Files to cache on install
const PRECACHE_URLS = [
  './',
  './index.html',
  './styles/main.css',
  './scripts/app.js',
  './manifest.json',
  './pages/about.html',
  './pages/tutorial.html',
  './pages/examples.html',

];

// Install event - precache files
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Precaching app shell');
        return cache.addAll(PRECACHE_URLS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cacheName) => {
            return cacheName.startsWith('pwa-demo-') && cacheName !== CACHE_NAME ||
                   cacheName.startsWith('runtime-') && cacheName !== RUNTIME_CACHE;
          })
          .map((cacheName) => {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return;
  }

  // Get pathname relative to the service worker scope
  const pathname = url.pathname.replace(self.registration.scope, './');

  // Strategy: Cache First for app shell
  const cacheFirstPaths = [
    './',
    './index.html',
    './styles/main.css',
    './scripts/app.js',
    './pages/about.html',
    './manifest.json'
  ];
  
  if (cacheFirstPaths.some(path => pathname === path || url.pathname.endsWith(path.replace('./', '/')))) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Strategy: Network First for API calls
  if (pathname.startsWith('./api/') || url.pathname.includes('/api/')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Strategy: Stale While Revalidate for other resources
  event.respondWith(staleWhileRevalidate(request));
});

// Caching Strategies

// Cache First - good for app shell
async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    console.error('[Service Worker] Cache first failed:', error);
    return new Response('Offline', { status: 503 });
  }
}

// Network First - good for API calls
async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  
  try {
    const response = await fetch(request);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    return new Response(JSON.stringify({ error: 'Offline' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Stale While Revalidate - good for non-critical resources
async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);

  const fetchPromise = fetch(request).then((response) => {
    cache.put(request, response.clone());
    return response;
  }).catch(() => cached);

  return cached || fetchPromise;
}

// Background Sync
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] Background sync triggered:', event.tag);
  
  if (event.tag === 'sync-messages') {
    event.waitUntil(syncMessages());
  }
});

async function syncMessages() {
  console.log('[Service Worker] 🔄 Starting message sync...');
  console.log('[Service Worker] Online status:', self.navigator.onLine ? 'Online' : 'Offline');
  
  const db = await openDatabase();
  const messages = await getUnsentMessages(db);
  
  if (messages.length === 0) {
    console.log('[Service Worker] ✅ No messages to sync');
    return;
  }
  
  console.log(`[Service Worker] 📦 Found ${messages.length} unsent messages`);
  
  let successCount = 0;
  let failCount = 0;
  
  for (const message of messages) {
    console.log(`[Service Worker] 📤 Sending message ID ${message.id}: "${message.text}"`);
    
    try {
      // APIにメッセージを送信
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message)
      });
      
      if (response.ok || response.status === 404) {
        // 404 is OK for this demo (API doesn't exist)
        console.log(`[Service Worker] ✅ Message ${message.id} sent successfully`);
        
        // 成功したら削除
        await deleteMessage(db, message.id);
        successCount++;
        
        // Notify all clients about successful sync
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
          client.postMessage({
            type: 'SYNC_SUCCESS',
            message: message.text,
            messageId: message.id,
            timestamp: Date.now()
          });
        });
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
      
    } catch (error) {
      console.error(`[Service Worker] ❌ Failed to sync message ${message.id}:`, error.message);
      failCount++;
      // 失敗したらIndexedDBに残る → 次回再試行
    }
  }
  
  console.log(`[Service Worker] 📊 Sync complete: ${successCount} success, ${failCount} failed`);
  
  // Notify clients about sync completion
  const clients = await self.clients.matchAll();
  clients.forEach(client => {
    client.postMessage({
      type: 'SYNC_COMPLETE',
      successCount,
      failCount
    });
  });
}

// Push Notifications
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push received');
  
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'PWA Demo';
  const options = {
    body: data.body || '新しい通知があります',
    vibrate: [200, 100, 200],
    tag: data.tag || 'default',
    data: data.url || '/'
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification clicked');
  
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow(event.notification.data)
  );
});

// Message handling
self.addEventListener('message', (event) => {
  console.log('[Service Worker] Message received:', event.data);
  
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  
  if (event.data && event.data.action === 'clearCache') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => caches.delete(cacheName))
        );
      })
    );
    return;
  }
});

// IndexedDB helpers
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('PWA_Demo', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('messages')) {
        db.createObjectStore('messages', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

function getUnsentMessages(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['messages'], 'readonly');
    const store = transaction.objectStore('messages');
    const request = store.getAll();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

function deleteMessage(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['messages'], 'readwrite');
    const store = transaction.objectStore('messages');
    const request = store.delete(id);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}
