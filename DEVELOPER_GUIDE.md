# Developer Quick Reference

## Project Overview

**NewsReader PWA** - A production-ready Progressive Web App for reading news with complete offline support.

## 📁 Key Files & Their Purposes

### Core Configuration
- `package.json` - Dependencies and scripts
- `vite.config.js` - Vite build configuration
- `index.html` - HTML entry point with PWA metadata
- `public/manifest.json` - PWA manifest configuration

### Service Worker & Caching
- `public/sw.js` - Main Service Worker (handles all caching strategies)
  - Network-First for API calls
  - Cache-First for static assets
  - Offline fallback pages
  - Background sync for queued actions

### Database & Storage
- `src/db.js` - IndexedDB utilities
  - Article storage
  - Bookmark management
  - Sync queue operations
  - Settings management

### React Components
| Component | Purpose |
|-----------|---------|
| `App.jsx` | Main app shell and state |
| `Header.jsx` | Top navigation and status |
| `NewsFeed.jsx` | Article list view |
| `ArticleCard.jsx` | Article preview card |
| `ArticleDetail.jsx` | Full article reader |
| `Bookmarks.jsx` | Saved articles view |
| `OfflineIndicator.jsx` | Network status toast |
| `SplashScreen.jsx` | Loading/splash screen |
| `UpdatePrompt.jsx` | SW update notification |

### Hooks & Utilities
- `src/hooks.js` - Custom React hooks
  - `useNetworkStatus()` - Network detection
  - `useSyncStatus()` - Sync queue tracking
  - `useServiceWorkerUpdates()` - SW updates
  - `usePWAInstall()` - App installation
  - `useAppState()` - Global state management

- `src/newsApi.js` - News API integration
  - Article fetching
  - Search functionality
  - Fallback demo data

## 🚀 Development Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server (http://localhost:5173)
npm run build      # Build for production
npm run preview    # Preview production build
npm run serve      # Serve with Python HTTP server
```

## 🔌 API Endpoints

- **Fallback API**: Built-in demo data (no key required)
- **NewsAPI.org**: Production API (free tier available)
  - Get API key: https://newsapi.org/register
  - Update in `src/newsApi.js`: `const API_KEY = 'your-key'`

## 📊 Caching Strategies

| Request Type | Strategy | Location |
|--------------|----------|----------|
| HTML files | Network-First | sw.js line 140 |
| API calls | Network-First | sw.js line 95 |
| CSS/JS/Fonts | Cache-First | sw.js line 115 |
| Images | Cache-First | sw.js line 115 |

## 🛢️ IndexedDB Schema

### Store: `articles`
```javascript
{
  id: String,           // Unique article ID
  title: String,
  description: String,
  content: String,
  image: String,
  source: Object,
  author: String,
  publishedAt: Date,
  url: String,
  savedDate: Date       // When article was cached
}
```

### Store: `bookmarks`
```javascript
{
  articleId: String,    // Primary key
  savedDate: Date,
  articleData: Object   // Full article data
}
```

### Store: `sync-queue`
```javascript
{
  id: Number,           // Auto-increment
  type: String,         // 'bookmark'
  data: Object,         // Action payload
  timestamp: Date,
  status: String,       // 'pending', 'synced', 'failed'
  attempts: Number
}
```

### Store: `app-settings`
```javascript
{
  key: String,          // Setting name
  value: Any            // Setting value
}
```

## 🎨 Component Props

### Header
```jsx
<Header 
  currentTab="latest"
  onTabChange={(tab) => {}}
  onInstall={handleInstall}     // null if not installable
  isInstalled={false}
  isOnline={true}
  syncStatus={{ pendingCount: 0, isSyncing: false }}
/>
```

### ArticleCard
```jsx
<ArticleCard
  article={{
    id: String,
    title: String,
    description: String,
    image: String,
    source: String,
    author: String,
    publishedAt: Date,
    url: String
  }}
  onSelect={() => {}}
/>
```

## 🔑 Key Hooks Usage

```javascript
// Network status
const isOnline = useNetworkStatus();

// Sync operations
const { pendingCount, isSyncing, triggerSync } = useSyncStatus();

// Service Worker updates
const { updateAvailable, installUpdate } = useServiceWorkerUpdates();

// PWA installation
const { installPrompt, isInstalled, handleInstall } = usePWAInstall();

// App state
const { currentTab, selectedArticle, updateState } = useAppState();
```

## 📱 Environment Detection

```javascript
// Check if running as PWA
const isPWA = window.matchMedia('(display-mode: standalone)').matches;

// Check if online
const isOnline = navigator.onLine;

// Check if Service Worker supported
const hasSW = 'serviceWorker' in navigator;

// Check if IndexedDB supported
const hasIDB = window.indexedDB;

// Check if Background Sync supported
const hasSync = 'SyncManager' in window;
```

## 🐛 Debugging Tips

### Service Worker
```javascript
// In browser console:
navigator.serviceWorker.getRegistrations().then(regs => {
  regs.forEach(reg => console.log(reg));
});
```

### IndexedDB
```javascript
// List all databases
indexedDB.databases().then(dbs => console.log(dbs));

// Check storage quota
navigator.storage.estimate().then(({usage, quota}) => {
  console.log(`Using ${usage} of ${quota} bytes`);
});
```

### Cache Storage
```javascript
// List all caches
caches.keys().then(names => console.log(names));

// Clear specific cache
caches.delete('v1-api');
```

## 🎯 Performance Targets

| Metric | Target | Tool |
|--------|--------|------|
| PWA Score | 90+ | Lighthouse |
| First Contentful Paint | < 2s | Lighthouse |
| Largest Contentful Paint | < 3s | Lighthouse |
| Cumulative Layout Shift | < 0.1 | Lighthouse |
| First Input Delay | < 100ms | Lighthouse |

## 🔐 Security Considerations

1. **HTTPS Required** - Service Workers only work on HTTPS
2. **API Keys** - Keep API keys in environment variables
3. **Content Security Policy** - Add to HTML head if needed
4. **Data Storage** - All data stored locally on device
5. **No Tracking** - App doesn't send user data anywhere

## 📡 Network Handling

```javascript
// Check connectivity and sync
if (navigator.onLine) {
  // Trigger sync
  navigator.serviceWorker.ready.then(reg => {
    reg.sync.register('sync-actions');
  });
}

// Listen for status changes
window.addEventListener('online', () => triggerSync());
window.addEventListener('offline', () => updateUI());
```

## 🎭 Feature Flags (Easy to Implement)

Add to `hooks.js` to toggle features:

```javascript
const FEATURES = {
  BACKGROUND_SYNC: 'SyncManager' in window,
  SHARE_API: 'share' in navigator,
  WEB_NOTIFICATION: 'Notification' in window,
  PERIODIC_SYNC: 'periodicSync' in ServiceWorkerRegistration.prototype
};

const isFeatureAvailable = (feature) => FEATURES[feature];
```

## 📈 Next Enhancements

- [ ] Dark mode toggle
- [ ] Search functionality
- [ ] User preferences (font size, theme)
- [ ] Notification on new articles
- [ ] Sharing to social media
- [ ] Article reading time estimate
- [ ] Comment integration
- [ ] Push notifications
- [ ] Better images (WebP with fallback)
- [ ] Progressive image loading

---

**For detailed information, refer to:**
- [README.md](README.md) - Full project documentation
- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Deployment guide
- Code comments in `src/` files - Implementation details
