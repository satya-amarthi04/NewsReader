# Setup and Deployment Guide

## Quick Start Guide

### 1. Initial Setup

```bash
# Navigate to project directory
cd c:\Users\ASPIRE\Desktop\NewsReader

# Install all dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

### 2. Development Workflow

The Vite development server provides hot module replacement (HMR):

```bash
npm run dev
```

All file changes will automatically reload in the browser.

### 3. Building for Production

```bash
# Build optimized production bundle
npm run build

# Build output goes to: dist/
```

This creates:
- Optimized JavaScript bundles
- Minified CSS
- Compressed assets
- Sourcemaps for debugging

### 4. Testing the Build Locally

```bash
# Preview production build
npm run preview

# Or use a simple HTTP server:
npm run serve
```

Then visit `http://localhost:5000` to test the production build.

## PWA Installation & Testing

### Test PWA Features

1. **Open DevTools** (Press F12)
2. **Go to Application Tab**
3. **Service Workers section**: Verify registered ✓
4. **Cache Storage**: See cached assets
5. **IndexedDB**: See stored articles and bookmarks

### Install as App

**Desktop (Chrome/Edge/Safari)**:
- Click install icon in address bar
- Or use "📲 Install App" button in header

**Mobile (Android)**:
- Open in Chrome
- Tap menu → "Add to Home Screen"
- Or use in-app install button

**Mobile (iOS)**:
- Open in Safari (iOS 16.4+)
- Tap Share → Add to Home Screen
- Select appropriate icon size

### Test Offline Mode

1. Open DevTools (F12)
2. Go to Network tab
3. Select "Offline" from throttle dropdown
4. Browse the app
5. Verify:
   - ✓ Can view cached articles
   - ✓ Can bookmark articles (queued for sync)
   - ✓ Offline indicator shows
   - ✓ Fallback page for new URLs

### Simulate Network Conditions

DevTools Network tab options:
- **Offline**: No network
- **GPRS**: Slow mobile (50 kbps)
- **2G**: Very slow (250 kbps)
- **3G**: Standard mobile (400 kbps)
- **4G/LTE**: Fast mobile (4 mbps)
- **Custom**: Define your own

## Service Worker Management

### Service Worker Lifecycle

**Install Phase**:
- Caches specified assets
- Waits until all cached

**Activate Phase**:
- Cleans up old cache versions
- Claims all pages

**Fetch Phase**:
- Intercepts all network requests
- Implements caching strategies

### Update Service Worker

When you receive the "Update Available" prompt:

1. Click "Update Now"
2. App reloads with latest version
3. Old cache cleaned up automatically

### Manual Update Check

```javascript
// In browser console:
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(registration => {
    registration.update(); // Check for updates
  });
});
```

### Clear All Service Workers

```javascript
// In browser console:
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(registration => {
    registration.unregister(); // Remove service worker
  });
});

// Then clear caches:
caches.keys().then(cacheNames => {
  cacheNames.forEach(cacheName => {
    caches.delete(cacheName); // Empty cache
  });
});
```

## IndexedDB Management

### View Stored Data

1. **DevTools** → **Application**
2. **IndexedDB** → **newsreader-db**
3. Choose object store:
   - **articles**: Cached news articles
   - **bookmarks**: User's saved articles
   - **sync-queue**: Pending offline actions
   - **app-settings**: User preferences

### Clear Database

```javascript
// In browser console:
indexedDB.deleteDatabase('newsreader-db');
```

### Export Data (for backup)

```javascript
// In browser console:
async function exportDB() {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('newsreader-db');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  
  const data = {};
  for (const storeName of ['articles', 'bookmarks', 'sync-queue']) {
    const tx = db.transaction([storeName], 'readonly');
    const store = tx.objectStore(storeName);
    data[storeName] = await new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  
  console.log(JSON.stringify(data, null, 2));
  return data;
}

exportDB();
```

## Performance Optimization

### Lighthouse Audit

1. **Open DevTools** (F12)
2. **Go to Lighthouse tab**
3. **Select "PWA"**
4. **Click "Analyze page load"**

Target score: **90+**

### Key Metrics Checked

- ✓ Installability (manifest, icons)
- ✓ Offline support (service worker)
- ✓ Response time when offline
- ✓ Responsive design
- ✓ Color contrast
- ✓ Font legibility
- ✓ Tap target sizes
- ✓ Safe browsing

### Performance Tips

1. **Minimize Cache**: Only cache necessary files
2. **Lazy Load**: Load images on demand
3. **Code Split**: Split components
4. **Optimize Images**: Use appropriate sizes
5. **Monitor Bundle**: Keep JS under 100KB

```bash
# Check bundle size
npm run build -- --analyze
```

## Deployment

### Deploy to Static Hosting

#### Netlify
```bash
npm run build
# Drag dist/ folder to Netlify, or:
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

#### Vercel
```bash
npm run build
npm install -g vercel
vercel --prod
```

#### GitHub Pages
```bash
npm run build
# Push dist/ to gh-pages branch
```

### Deploy to Server

**Requirements**:
- HTTPS enabled (required for Service Workers)
- Gzip compression enabled
- Cache control headers configured

**Nginx Configuration**:
```nginx
server {
    listen 443 ssl http2;
    server_name newsreader.example.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /var/www/newsreader/dist;
    
    # Cache busting for versioned assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    
    # Service Worker - no cache
    location = /sw.js {
        add_header Cache-Control "public, max-age=0, must-revalidate";
        add_header Service-Worker-Allowed "/";
    }
    
    # Manifest - short cache
    location = /manifest.json {
        add_header Cache-Control "public, max-age=3600";
    }
    
    # HTML - no cache
    location ~* \.html$ {
        add_header Cache-Control "public, max-age=0, must-revalidate";
    }
    
    # SPA fallback
    try_files $uri $uri/ /index.html;
}
```

**Apache Configuration**:
```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    
    # SPA fallback
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^ /index.html [L]
    
    # Cache headers
    <FilesMatch "\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </FilesMatch>
    
    <FilesMatch "^(sw\.js|manifest\.json|index\.html)$">
        Header set Cache-Control "public, max-age=0, must-revalidate"
    </FilesMatch>
    
    # HTTPS redirect
    RewriteCond %{HTTPS} !=on
    RewriteRule ^/?(.*) https://newsreader.example.com/$1 [R=301,L]
</IfModule>
```

## Environment Variables

Create `.env` file for API configuration:

```env
VITE_API_KEY=your-newsapi-key
VITE_API_BASE=https://newsapi.org/v2
VITE_APP_URL=https://newsreader.example.com
```

Use in code:
```javascript
const API_KEY = import.meta.env.VITE_API_KEY;
```

## Monitoring & Analytics

### Monitor Service Worker

```javascript
// Check for updates periodically
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then(registration => {
    setInterval(() => {
      registration.update();
    }, 60000); // Check every minute
  });
}
```

### Track Metrics

```javascript
// Monitor offline/online status
window.addEventListener('offline', () => {
  console.log('User went offline');
  // Send analytics
});

window.addEventListener('online', () => {
  console.log('User came back online');
  // Send analytics
});
```

### Measure Performance

```javascript
// Web Vitals
const perfObserver = new PerformanceObserver((list) => {
  list.getEntries().forEach((entry) => {
    console.log(`${entry.name}: ${entry.value}`);
  });
});

perfObserver.observe({entryTypes: ['paint', 'navigation']});
```

## Troubleshooting Deployments

### Service Worker Not Working in Production

**Common causes**:
1. Not using HTTPS
2. Service Worker not at correct path
3. Manifest not found
4. CORS issues with API

**Solutions**:
- Ensure HTTPS
- Place `sw.js` in root directory
- Verify manifest.json in public/
- Check API CORS headers

### Assets Not Cached

**Check**:
1. File paths in Service Worker
2. Cache busting in versions
3. Browser DevTools → Network tab

### App Not Installable

**Verify**:
1. Manifest.json valid (test with Manifest validator)
2. Icons present and correct size
3. HTTPS enabled
4. Valid icon format (PNG recommended)

## Next Steps

1. ✅ **Test locally** - npm run dev
2. ✅ **Build** - npm run build
3. ✅ **Test offline** - Use DevTools offline mode
4. ✅ **Lighthouse audit** - Target 90+
5. ✅ **Deploy** - Choose hosting platform
6. ✅ **Monitor** - Set up analytics
7. ✅ **Iterate** - Get user feedback

---

For detailed information, see README.md and inline code comments.

**Happy deploying! 🚀**
