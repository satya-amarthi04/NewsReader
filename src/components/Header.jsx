import React, { useState, useEffect } from 'react';
import './Header.css';

function Header({
  currentTab,
  onTabChange,
  onInstall,
  isInstalled,
  isOnline,
  syncStatus,
}) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="header">
      <div className="container header-content">
        <div className="header-logo">
          <div className="logo-icon">📰</div>
          <div className="logo-text">
            <h1>NewsReader</h1>
            <p className="logo-subtitle">Stay informed, always</p>
          </div>
        </div>

        <nav className="header-nav">
          <button
            className={`nav-item ${currentTab === 'latest' ? 'active' : ''}`}
            onClick={() => {
              onTabChange('latest');
              setShowMenu(false);
            }}
          >
            📰 Latest
          </button>
          <button
            className={`nav-item ${currentTab === 'bookmarks' ? 'active' : ''}`}
            onClick={() => {
              onTabChange('bookmarks');
              setShowMenu(false);
            }}
          >
            🔖 Bookmarks
          </button>
        </nav>

        <div className="header-actions">
          {!isOnline && (
            <div className="status-badge offline">
              <span>📡</span> Offline
            </div>
          )}

          {syncStatus.pendingCount > 0 && (
            <div className="status-badge syncing">
              <span className={syncStatus.isSyncing ? 'loading-spinner' : ''}>
                ↔️
              </span>
              {syncStatus.pendingCount}
            </div>
          )}

          {onInstall && !isInstalled && (
            <button className="btn btn-primary btn-sm" onClick={onInstall}>
              📲 Install App
            </button>
          )}

          {isInstalled && (
            <span className="status-badge installed" title="App installed">
              ✓ Installed
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
