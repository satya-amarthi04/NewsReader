import React, { useState } from 'react';
import './UpdatePrompt.css';

function UpdatePrompt({ onUpdate }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="update-prompt">
      <div className="update-content">
        <div className="update-icon">📥</div>
        <div className="update-text">
          <h4>Update Available</h4>
          <p>A new version of NewsReader is available. Get the latest features and improvements.</p>
        </div>
      </div>

      <div className="update-actions">
        <button
          className="btn btn-primary"
          onClick={() => {
            onUpdate();
            setDismissed(true);
          }}
        >
          Update Now
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => setDismissed(true)}
        >
          Later
        </button>
      </div>
    </div>
  );
}

export default UpdatePrompt;
