import React, { useState, useEffect } from 'react';
import { initDB } from './db.js';
import { useNetworkStatus, useSyncStatus, useServiceWorkerUpdates, usePWAInstall, useAppState } from './hooks.js';
import Header from './components/Header.jsx';
import NewsFeed from './components/NewsFeed.jsx';
import ArticleDetail from './components/ArticleDetail.jsx';
import Bookmarks from './components/Bookmarks.jsx';
import OfflineIndicator from './components/OfflineIndicator.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import UpdatePrompt from './components/UpdatePrompt.jsx';
import './App.css';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const isOnline = useNetworkStatus();
  const syncStatus = useSyncStatus();
  const { updateAvailable, installUpdate } = useServiceWorkerUpdates();
  const { installPrompt, isInstalled, handleInstall } = usePWAInstall();
  const { currentTab, selectedArticle, updateState } = useAppState();

  // Initialize IndexedDB on mount
  useEffect(() => {
    initDB()
      .then(() => {
        console.log('App initialized');
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Failed to initialize app:', error);
        setIsLoading(false);
      });
  }, []);

  // Show splash screen while loading
  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <div className="app">
      {/* Status Indicators */}
      <OfflineIndicator isOnline={isOnline} />
      
      {/* Update Prompt */}
      {updateAvailable && <UpdatePrompt onUpdate={installUpdate} />}

      {/* Header */}
      <Header
        currentTab={currentTab}
        onTabChange={(tab) => {
          updateState({ currentTab: tab, selectedArticle: null });
        }}
        onInstall={installPrompt ? handleInstall : null}
        isInstalled={isInstalled}
        isOnline={isOnline}
        syncStatus={syncStatus}
      />

      {/* Main Content */}
      <main className="main-content">
        {selectedArticle ? (
          <ArticleDetail
            article={selectedArticle}
            onBack={() => updateState({ selectedArticle: null })}
            isOnline={isOnline}
          />
        ) : currentTab === 'bookmarks' ? (
          <Bookmarks
            onSelectArticle={(article) => updateState({ selectedArticle: article })}
            isOnline={isOnline}
          />
        ) : (
          <NewsFeed
            onSelectArticle={(article) => updateState({ selectedArticle: article })}
            isOnline={isOnline}
          />
        )}
      </main>

      {/* Footer with sync status */}
      <footer className="app-footer">
        <div className="footer-content">
          {syncStatus.pendingCount > 0 && (
            <div className="sync-indicator">
              <span className="sync-badge">{syncStatus.pendingCount}</span>
              <span className="sync-text">
                {syncStatus.isSyncing ? 'Syncing...' : 'Pending sync'}
              </span>
            </div>
          )}
          <div className="footer-info">
            <small>NewsReader PWA • Offline-first • 100% Private</small>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
