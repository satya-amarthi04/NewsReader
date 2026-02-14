import { useState, useEffect, useCallback, useRef } from 'react';

// Hook to detect network connectivity
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => {
      console.log('Network: ONLINE');
      setIsOnline(true);
      // Trigger sync when coming back online
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.sync.register('sync-actions');
        });
      }
    };

    const handleOffline = () => {
      console.log('Network: OFFLINE');
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

// Hook to track sync status
export function useSyncStatus() {
  const [syncState, setSyncState] = useState({
    isSyncing: false,
    pendingCount: 0,
    lastSyncTime: null,
    errors: [],
  });

  const messageHandlerRef = useRef(null);

  useEffect(() => {
    const handleSyncMessage = (event) => {
      if (event.data && event.data.type === 'SYNC_UPDATE') {
        setSyncState((prev) => ({
          ...prev,
          ...event.data.payload,
          lastSyncTime: new Date().toISOString(),
        }));
      }
    };

    messageHandlerRef.current = handleSyncMessage;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSyncMessage);
    }

    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSyncMessage);
      }
    };
  }, []);

  const triggerSync = useCallback(async () => {
    setSyncState((prev) => ({ ...prev, isSyncing: true }));
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        if ('sync' in registration) {
          await registration.sync.register('sync-actions');
        }
      }
    } catch (error) {
      console.error('Failed to trigger sync:', error);
      setSyncState((prev) => ({
        ...prev,
        errors: [...prev.errors, error.message],
      }));
    } finally {
      setSyncState((prev) => ({ ...prev, isSyncing: false }));
    }
  }, []);

  return { ...syncState, triggerSync };
}

// Hook to detect Service Worker updates
export function useServiceWorkerUpdates() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const swRef = useRef(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('New Service Worker activated');
      // Reload page to get new version
      window.location.reload();
    });

    navigator.serviceWorker.ready.then((registration) => {
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        swRef.current = newWorker;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New service worker is ready
            setUpdateAvailable(true);
          }
        });
      });

      // Check for updates periodically
      setInterval(() => {
        registration.update();
      }, 60000); // Check every minute
    });
  }, []);

  const installUpdate = useCallback(() => {
    if (swRef.current && 'postMessage' in swRef.current) {
      swRef.current.postMessage({ type: 'SKIP_WAITING' });
      setUpdateAvailable(false);
    }
  }, []);

  return { updateAvailable, installUpdate };
}

// Hook for PWA installation
export function usePWAInstall() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleAppInstalled = () => {
      console.log('PWA installed successfully');
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Check if app is running in standalone mode
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    ) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = useCallback(async () => {
    if (!installPrompt) return;

    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted install prompt');
    }

    setInstallPrompt(null);
  }, [installPrompt]);

  return {
    installPrompt: !!installPrompt,
    isInstalled,
    handleInstall,
  };
}

// Hook for managing app state
export function useAppState() {
  const [state, setState] = useState({
    currentTab: 'latest',
    searchQuery: '',
    selectedArticle: null,
    showOfflineIndicator: false,
  });

  const updateState = useCallback((updates) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  return { ...state, updateState };
}
