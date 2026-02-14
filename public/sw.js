// Service Worker for NewsReader PWA
// Manages caching, offline functionality, and background sync

const CACHE_VERSION = 'v1';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const DYNAMIC_CACHE = `${CACHE_VERSION}-dynamic`;
const API_CACHE = `${CACHE_VERSION}-api`;
const OFFLINE_CACHE = `${CACHE_VERSION}-offline`;

// Files to precache on install
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/logo.svg',
  '/manifest.json',
];

// Install event: precache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log('Precaching assets:', PRECACHE_ASSETS);
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate event: clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Delete caches not matching current version
          if (!cacheName.startsWith(CACHE_VERSION)) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Helper function to create offline fallback response
function createOfflineFallback() {
  return new Response(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Offline - NewsReader</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        .container {
          text-align: center;
          padding: 20px;
          max-width: 500px;
        }
        .offline-icon {
          font-size: 80px;
          margin-bottom: 20px;
        }
        h1 {
          font-size: 28px;
          margin-bottom: 10px;
          font-weight: 700;
        }
        p {
          font-size: 16px;
          opacity: 0.9;
          line-height: 1.6;
          margin-bottom: 30px;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background: white;
          color: #667eea;
          text-decoration: none;
          border-radius: 50px;
          font-weight: 600;
          transition: transform 0.2s;
        }
        .button:active {
          transform: scale(0.95);
        }
        .tips {
          margin-top: 40px;
          text-align: left;
          background: rgba(255,255,255,0.1);
          padding: 20px;
          border-radius: 10px;
          backdrop-filter: blur(10px);
        }
        .tips h3 {
          margin-bottom: 10px;
          font-size: 14px;
        }
        .tips ul {
          font-size: 13px;
          opacity: 0.8;
          list-style: none;
        }
        .tips li {
          padding: 5px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="offline-icon">📡</div>
        <h1>You're Offline</h1>
        <p>It looks like you've lost your internet connection. Don't worry—you can still read articles you've previously downloaded.</p>
        <a href="/" class="button">← Go Back Home</a>
        
        <div class="tips">
          <h3>💡 What you can do:</h3>
          <ul>
            <li>✓ Read previously cached articles</li>
            <li>✓ View your bookmarks</li>
            <li>✓ Bookmark new articles (will sync when online)</li>
            <li>✗ Fetch new articles (need internet)</li>
            <li>✗ Load external resources</li>
          </ul>
        </div>
      </div>
    </body>
    </html>
  `, {
    headers: { 'Content-Type': 'text/html' },
    status: 503,
  });
}

// Fetch event: implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and chrome extensions
  if (request.method !== 'GET' || url.protocol === 'chrome-extension:') {
    return;
  }

  // Handle API requests with Network-First strategy
  if (url.pathname.includes('/api/') || url.host.includes('newsapi.org')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful responses
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(API_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Fall back to cache, then offline page
          return caches.match(request).then((cached) => {
            return cached || createOfflineFallback();
          });
        })
    );
    return;
  }

  // Handle static assets with Cache-First strategy
  if (
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'font' ||
    request.destination === 'image' ||
    url.pathname.includes('/icons/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.svg')
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(request).then((response) => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        }).catch(() => {
          if (request.destination === 'image') {
            return new Response('Image not available', { status: 404 });
          }
          return createOfflineFallback();
        });
      })
    );
    return;
  }

  // Handle HTML documents with Network-First strategy
  if (request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(request).then((cached) => {
            return cached || createOfflineFallback();
          });
        })
    );
    return;
  }

  // Default: try network first, fall back to cache
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(request).then((cached) => {
          return cached || createOfflineFallback();
        });
      })
  );
});

// Background Sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'sync-actions') {
    event.waitUntil(
      // Open IndexedDB and sync pending actions
      self.indexedDB.open('newsreader-db', 1).then((db) => {
        const transaction = db.transaction(['sync-queue'], 'readonly');
        const store = transaction.objectStore('sync-queue');
        return store.getAll();
      }).then((actions) => {
        console.log('Syncing', actions.length, 'pending actions');
        // Send actions to server
        return Promise.all(actions.map((action) => {
          const url = action.type === 'bookmark' ? '/api/bookmarks' : '/api/actions';
          return fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(action.data),
          });
        }));
      }).catch((err) => {
        console.error('Sync failed:', err);
        // Re-throw to retry sync
        throw err;
      })
    );
  }
});

// Message handler for communication with clients
self.addEventListener('message', (event) => {
  console.log('Service Worker received message:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'SYNC_ACTIONS') {
    // Trigger background sync
    self.registration.sync.register('sync-actions');
  }
});

// Periodic background sync (check for new articles)
self.addEventListener('periodicsync', (event) => {
  console.log('Periodic sync triggered:', event.tag);
  
  if (event.tag === 'update-articles') {
    event.waitUntil(
      fetch('/api/latest-articles')
        .then((response) => response.json())
        .then((articles) => {
          return caches.open(API_CACHE).then((cache) => {
            articles.forEach((article) => {
              const url = `/api/article/${article.id}`;
              cache.put(url, new Response(JSON.stringify(article), {
                headers: { 'Content-Type': 'application/json' }
              }));
            });
          });
        })
        .catch((err) => console.error('Periodic sync failed:', err))
    );
  }
});
