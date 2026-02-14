// IndexedDB utilities for offline data storage and sync queue management

const DB_NAME = 'newsreader-db';
const DB_VERSION = 1;

let dbInstance = null;

// Initialize IndexedDB
export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB error:', request.error);
      reject(request.error);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Create object stores
      if (!db.objectStoreNames.contains('articles')) {
        const articleStore = db.createObjectStore('articles', { keyPath: 'id' });
        articleStore.createIndex('url', 'url', { unique: true });
        articleStore.createIndex('savedDate', 'savedDate', { unique: false });
      }

      if (!db.objectStoreNames.contains('bookmarks')) {
        const bookmarkStore = db.createObjectStore('bookmarks', { keyPath: 'articleId' });
        bookmarkStore.createIndex('savedDate', 'savedDate', { unique: false });
      }

      if (!db.objectStoreNames.contains('sync-queue')) {
        const syncStore = db.createObjectStore('sync-queue', { keyPath: 'id', autoIncrement: true });
        syncStore.createIndex('type', 'type', { unique: false });
        syncStore.createIndex('status', 'status', { unique: false });
      }

      if (!db.objectStoreNames.contains('app-settings')) {
        db.createObjectStore('app-settings', { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      console.log('IndexedDB initialized successfully');
      resolve(dbInstance);
    };
  });
}

// Get database instance
function getDB() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDB() first.');
  }
  return dbInstance;
}

// =====================
// ARTICLES
// =====================

export async function saveArticle(article) {
  const db = getDB();
  const transaction = db.transaction(['articles'], 'readwrite');
  const store = transaction.objectStore('articles');

  const articleData = {
    ...article,
    id: article.id || article.url,
    savedDate: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const request = store.put(articleData);
    request.onsuccess = () => resolve(articleData);
    request.onerror = () => reject(request.error);
  });
}

export async function getArticle(id) {
  const db = getDB();
  const transaction = db.transaction(['articles'], 'readonly');
  const store = transaction.objectStore('articles');

  return new Promise((resolve, reject) => {
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllArticles() {
  const db = getDB();
  const transaction = db.transaction(['articles'], 'readonly');
  const store = transaction.objectStore('articles');

  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteArticle(id) {
  const db = getDB();
  const transaction = db.transaction(['articles'], 'readwrite');
  const store = transaction.objectStore('articles');

  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// =====================
// BOOKMARKS
// =====================

export async function addBookmark(articleId, articleData) {
  const db = getDB();
  const transaction = db.transaction(['bookmarks', 'articles'], 'readwrite');

  // Save article first
  const articleStore = transaction.objectStore('articles');
  const articleWithMeta = {
    ...articleData,
    id: articleId,
    savedDate: new Date().toISOString(),
  };
  articleStore.put(articleWithMeta);

  // Add bookmark
  const bookmarkStore = transaction.objectStore('bookmarks');
  const bookmark = {
    articleId,
    savedDate: new Date().toISOString(),
    articleData: articleWithMeta,
  };

  return new Promise((resolve, reject) => {
    const request = bookmarkStore.put(bookmark);
    request.onsuccess = () => {
      // Also queue sync action
      queueSyncAction('bookmark', {
        type: 'add_bookmark',
        articleId,
        articleData: { ...articleData, id: articleId },
      });
      resolve(bookmark);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function removeBookmark(articleId) {
  const db = getDB();
  const transaction = db.transaction(['bookmarks'], 'readwrite');
  const store = transaction.objectStore('bookmarks');

  return new Promise((resolve, reject) => {
    const request = store.delete(articleId);
    request.onsuccess = () => {
      // Queue sync action for removal
      queueSyncAction('bookmark', {
        type: 'remove_bookmark',
        articleId,
      });
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getBookmarks() {
  const db = getDB();
  const transaction = db.transaction(['bookmarks'], 'readonly');
  const store = transaction.objectStore('bookmarks');

  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function isBookmarked(articleId) {
  const db = getDB();
  const transaction = db.transaction(['bookmarks'], 'readonly');
  const store = transaction.objectStore('bookmarks');

  return new Promise((resolve, reject) => {
    const request = store.get(articleId);
    request.onsuccess = () => resolve(!!request.result);
    request.onerror = () => reject(request.error);
  });
}

// =====================
// SYNC QUEUE
// =====================

export async function queueSyncAction(type, data) {
  const db = getDB();
  const transaction = db.transaction(['sync-queue'], 'readwrite');
  const store = transaction.objectStore('sync-queue');

  const action = {
    type,
    data,
    timestamp: new Date().toISOString(),
    status: 'pending',
    attempts: 0,
  };

  return new Promise((resolve, reject) => {
    const request = store.add(action);
    request.onsuccess = () => {
      console.log('Action queued for sync:', action);
      // Trigger background sync
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.sync.register('sync-actions');
        });
      }
      resolve({ ...action, id: request.result });
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getPendingSyncActions() {
  const db = getDB();
  const transaction = db.transaction(['sync-queue'], 'readonly');
  const store = transaction.objectStore('sync-queue');
  const index = store.index('status');

  return new Promise((resolve, reject) => {
    const request = index.getAll('pending');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function updateSyncActionStatus(id, status) {
  const db = getDB();
  const transaction = db.transaction(['sync-queue'], 'readwrite');
  const store = transaction.objectStore('sync-queue');

  return new Promise((resolve, reject) => {
    const getRequest = store.get(id);
    getRequest.onsuccess = () => {
      const action = getRequest.result;
      action.status = status;
      action.lastUpdated = new Date().toISOString();
      const putRequest = store.put(action);
      putRequest.onsuccess = () => resolve(action);
      putRequest.onerror = () => reject(putRequest.error);
    };
    getRequest.onerror = () => reject(getRequest.error);
  });
}

export async function removeSyncAction(id) {
  const db = getDB();
  const transaction = db.transaction(['sync-queue'], 'readwrite');
  const store = transaction.objectStore('sync-queue');

  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearSyncQueue() {
  const db = getDB();
  const transaction = db.transaction(['sync-queue'], 'readwrite');
  const store = transaction.objectStore('sync-queue');

  return new Promise((resolve, reject) => {
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// =====================
// APP SETTINGS
// =====================

export async function setSetting(key, value) {
  const db = getDB();
  const transaction = db.transaction(['app-settings'], 'readwrite');
  const store = transaction.objectStore('app-settings');

  return new Promise((resolve, reject) => {
    const request = store.put({ key, value });
    request.onsuccess = () => resolve(value);
    request.onerror = () => reject(request.error);
  });
}

export async function getSetting(key) {
  const db = getDB();
  const transaction = db.transaction(['app-settings'], 'readonly');
  const store = transaction.objectStore('app-settings');

  return new Promise((resolve, reject) => {
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result?.value);
    request.onerror = () => reject(request.error);
  });
}

// Clean up old articles (keep last 50)
export async function cleanupOldArticles(maxArticles = 50) {
  const articles = await getAllArticles();
  if (articles.length > maxArticles) {
    const sorted = articles.sort(
      (a, b) => new Date(b.savedDate) - new Date(a.savedDate)
    );
    const toDelete = sorted.slice(maxArticles);
    for (const article of toDelete) {
      await deleteArticle(article.id);
    }
  }
}
