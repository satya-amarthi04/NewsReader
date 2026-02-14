import React, { useState, useEffect } from 'react';
import './OfflineIndicator.css';

function OfflineIndicator({ isOnline }) {
  const [wasOnline, setWasOnline] = useState(isOnline);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (!isOnline && wasOnline) {
      // Just went offline
      setShowNotification(true);
      const timer = setTimeout(() => setShowNotification(false), 4000);
      return () => clearTimeout(timer);
    } else if (isOnline && !wasOnline) {
      // Just came back online
      setShowNotification(true);
      const timer = setTimeout(() => setShowNotification(false), 4000);
      setWasOnline(true);
      return () => clearTimeout(timer);
    }
    setWasOnline(isOnline);
  }, [isOnline]);

  if (!showNotification) return null;

  return (
    <div className={`offline-indicator ${isOnline ? 'online' : 'offline'}`}>
      <span className="indicator-icon">{isOnline ? '✅' : '⚠️'}</span>
      <span className="indicator-text">
        {isOnline ? 'Connection restored' : 'You are now offline'}
      </span>
      {!isOnline && (
        <span className="indicator-hint">
          Browsing cached content • Offline actions will sync when online
        </span>
      )}
    </div>
  );
}

export default OfflineIndicator;
