# NewsReader PWA - Progressive Web App with Offline Support

A fully-featured Progressive Web App for reading news articles with complete offline functionality. Built with React, Vite, and modern web APIs.

## 🚀 Features

### Core PWA Features
- **Installable**: Install as a native-like app on any device (mobile, tablet, desktop)
- **Offline-First**: Full functionality when offline with automatic sync when reconnected
- **App Manifest**: Professional manifest.json with app icons, splash screens, and shortcuts
- **Service Worker**: Intelligent caching with multiple strategies for optimal performance

### Offline Functionality
- **Cached Articles**: Browse and read previously viewed articles offline
- **Offline Indicator**: Clear visual feedback of network status
- **Custom Fallback Page**: User-friendly page for offline navigation attempts
- **Data Sync Queue**: Queue bookmarking actions offline, auto-sync when online
- **Background Sync API**: Automatic sync of pending actions via Background Sync (when available)

### User Experience
- **Responsive Design**: Optimized for mobile, tablet, and desktop screens
- **Fast Performance**: Network-first and cache-first strategies for lightning-fast loads
- **Smooth Animations**: Polished transitions and loading states
- **Bookmarking System**: Save articles locally for quick access
- **Article Detail View**: Full-screen reading experience with share functionality
- **Category Filters**: Browse news by different categories

### Architecture
- **Service Worker Management**: Workbox-ready caching strategies
- **IndexedDB Storage**: Client-side database for articles, bookmarks, and sync queue
- **Network Status Hook**: Real-time connectivity detection
- **State Management**: Centralized app state for predictable behavior
- **Component-Based**: Reusable React components for maintainability

## 🛠️ Tech Stack

- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Database**: IndexedDB
- **Service Worker**: Custom SW with Network-First and Cache-First strategies
- **API**: NewsAPI.org (with fallback demo data)
- **Styling**: CSS3 with modern features

## 📋 Project Structure

```
NewsReader/
├── public/
│   ├── manifest.json                 # PWA manifest
│   ├── sw.js                         # Service Worker
│   ├── logo.svg                      # App logo
│   └── icons/                        # App icons (192x192, 512x512)
├── src/
│   ├── components/
│   │   ├── Header.jsx               # Top navigation
│   │   ├── NewsFeed.jsx             # Article list
│   │   ├── ArticleCard.jsx          # Article preview
│   │   ├── ArticleDetail.jsx        # Full article view
│   │   ├── Bookmarks.jsx            # Saved articles
│   │   ├── OfflineIndicator.jsx     # Network status
│   │   ├── SplashScreen.jsx         # Loading screen
│   │   ├── UpdatePrompt.jsx         # Service Worker update
│   │   └── [Component].css          # Component styles
│   ├── App.jsx                       # Main app component
│   ├── App.css                       # App styles
│   ├── index.css                     # Global styles
│   ├── main.jsx                      # Entry point
│   ├── db.js                         # IndexedDB utilities
│   ├── hooks.js                      # Custom React hooks
│   └── newsApi.js                    # News API service
├── index.html                        # HTML entry point
├── vite.config.js                    # Vite configuration
├── package.json                      # Dependencies
└── README.md                          # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js 14+ and npm

### Installation

1. **Clone or navigate to project**
   ```bash
   cd NewsReader
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   
   The app will be available at `http://localhost:5173`

4. **Build for production**
   ```bash
   npm run build
   ```

   Output files will be in the `dist/` directory

5. **Preview production build**
   ```bash
   npm run preview
   ```

## 📱 Installation on Devices

### Desktop (Chrome, Edge, Safari)
1. Open the app in a supported browser
2. Look for the install prompt (usually in the address bar)
3. Click "Install" and follow prompts
4. Alternatively, use the "📲 Install App" button in the header

### Mobile (iOS/Android)
1. Open in Chrome, Edge, or Safari (iOS 16.4+)
2. Tap the share button
3. Select "Add to Home Screen"
4. Or use the "📲 Install App" button in the header

## 🔍 Testing Offline Functionality

### Using Chrome DevTools

1. **Open DevTools** (F12 or right-click → Inspect)
2. **Go to Application tab**
3. **Service Workers section**: Verify Service Worker is registered and active
4. **Cache Storage**: See cached files and API responses
5. **IndexedDB**: View stored articles, bookmarks, and sync queue

### Simulate Offline Mode

1. **Network tab**: Throttle to "Offline"
2. **Application tab**: Check "Offline" under Service Workers
3. **Test behavior**:
   - Browse cached articles
   - Try bookmarking (should be queued)
   - Attempt to fetch new articles (should show offline fallback)

### Test Background Sync

1. Take an action while offline (e.g., bookmark an article)
2. Check DevTools → Application → IndexedDB → sync-queue
3. Go back online
4. Watch the sync queue auto-clear as actions are synced

## 🎨 Caching Strategies

### Network-First (Dynamic Content)
- News articles from API
- Always try network first for freshness
- Fall back to cache if offline
- Update cache with new responses

### Cache-First (Static Assets)
- CSS, JavaScript, fonts
- Serve from cache immediately
- Update in background
- Reduces load time

### Stale-While-Revalidate
- App shell (HTML)
- Serve cached version immediately
- Update cache in background
- Best of both worlds

## 📊 Relevant APIs & Technologies

### Service Worker APIs
- **Cache API**: Manage application caches
- **Fetch API**: Intercept and handle requests
- **IndexedDB**: Structured client-side data storage
- **Background Sync API**: Queue actions for sync when online

### Web App APIs
- **Web App Manifest**: Define app properties
- **Installation Prompts**: `beforeinstallprompt` event
- **App Lifecycle**: `appinstalled`, `beforeinstallprompt` events
- **Network Status**: Online/offline detection
- **Share API**: Native share functionality

### Storage APIs
- **IndexedDB**: For structured data (articles, bookmarks, sync queue)
- **LocalStorage**: For simple settings (if needed)
- **Cache Storage**: For HTTP request/response caching

## ⚙️ Configuration

### API Key (Optional)
To use real news data, add your NewsAPI key:
1. Get a free API key from [newsapi.org](https://newsapi.org)
2. Update `newsApi.js`:
   ```javascript
   const API_KEY = 'your-api-key-here';
   ```

### Manifest Configuration
Edit `public/manifest.json` to customize:
- App name, short name, description
- App icons (provide your own 192x192 and 512x512 PNG files)
- Theme colors
- Display modes
- Shortcuts and share target

## 🧪 Lighthouse PWA Audit

The app is designed to achieve a PWA score of 90+:

```
✅ Has a web app manifest and icon
✅ Can be installed on home screen
✅ Uses service worker for offline support
✅ Service worker controls page and start_url
✅ Uses HTTPS
✅ Page and start_url respond with 200 when offline
✅ Is responsive on tablets and mobiles
✅ Has sufficient color contrast
✅ Font sizes are legible
✅ Tap targets are appropriately sized
```

Run audit with Chrome DevTools:
1. Open DevTools (F12)
2. Go to "Lighthouse" tab
3. Select "PWA" category
4. Click "Analyze page load"

## 🔐 Best Practices Implemented

### Offline-First Architecture
- App assumes network is unavailable by default
- All functionality designed with offline in mind
- Graceful degradation when features unavailable

### Service Worker Lifecycle
- Proper install/activate phases
- Cache versioning for updates
- Old cache cleanup
- Update notifications to users

### Data Synchronization
- Queue system for offline mutations
- Automatic sync on connectivity
- Error handling and retry logic
- User feedback on sync status

### User Experience
- Non-intrusive status indicators
- Smooth loading states
- Clear feedback for all actions
- Responsive design for all devices

### Performance
- Code splitting by components
- Lazy loading where appropriate
- Image optimization
- Minimal JavaScript bundle

## 🐛 Troubleshooting

### Service Worker Not Installing
- Check HTTPS (not required for localhost)
- Clear browser cache and storage
- Unregister old Service Worker in DevTools
- Check browser console for errors

### Articles Not Caching
- Verify Service Worker is active
- Check Cache Storage in DevTools
- Ensure API responses are cacheable (status 200)
- Review Service Worker logic for exclusions

### Bookmarks Not Syncing
- Check IndexedDB → sync-queue has items
- Verify Background Sync API support
- Test sync by going back online
- Check browser console for errors

### Offline Mode Not Working
- Verify Service Worker is registered
- Check if offline pages are cached
- Test with DevTools offline simulation
- Check manifest HTTPS requirement

## 📚 Further Learning

### Documentation
- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

### Tools
- [Workbox](https://developers.google.com/web/tools/workbox) - Service Worker library
- [PWA Builder](https://www.pwabuilder.com) - PWA tools and templates
- [Lighthouse](https://developers.google.com/web/tools/lighthouse) - Audit tool

## 📄 License

This project is free to use and modify for personal or commercial purposes.

## 🤝 Contributing

Feel free to fork, modify, and improve this project. Share your enhancements with the community!

---

**Built with ❤️ as a showcase of modern Progressive Web App development.**

For questions or feedback, refer to the code comments throughout the project for detailed explanations of implementation patterns.
