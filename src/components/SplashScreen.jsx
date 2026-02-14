import React from 'react';
import './SplashScreen.css';

function SplashScreen() {
  return (
    <div className="splash-screen">
      <div className="splash-content">
        <div className="splash-logo">📰</div>
        <h1>NewsReader</h1>
        <p>Stay informed, always</p>

        <div className="splash-progress">
          <div className="progress-bar"></div>
        </div>

        <div className="splash-messages">
          <div className="message">Initializing offline storage...</div>
          <div className="message">Setting up Service Worker...</div>
          <div className="message">Getting ready...</div>
        </div>
      </div>

      <div className="splash-features">
        <div className="feature">
          <span>📡</span>
          <p>Works offline</p>
        </div>
        <div className="feature">
          <span>⚡</span>
          <p>Fast & responsive</p>
        </div>
        <div className="feature">
          <span>🔒</span>
          <p>100% private</p>
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;
