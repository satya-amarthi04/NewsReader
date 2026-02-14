import React, { useState, useEffect } from 'react';
import { getBookmarks } from '../db.js';
import ArticleCard from './ArticleCard.jsx';
import './Bookmarks.css';

function Bookmarks({ onSelectArticle, isOnline }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBookmarks();
  }, []);

  async function loadBookmarks() {
    setIsLoading(true);
    try {
      const saved = await getBookmarks();
      // Convert bookmark objects to articles
      const articles = saved.map((bookmark) => bookmark.articleData);
      setBookmarks(articles);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="bookmarks">
        <div className="bookmarks-header">
          <h2>My Bookmarks</h2>
        </div>
        <div className="loading-container">
          <span className="loader"></span>
        </div>
      </div>
    );
  }

  return (
    <div className="bookmarks">
      <div className="bookmarks-header">
        <h2>My Bookmarks</h2>
        <p className="header-subtitle">
          {bookmarks.length === 0
            ? 'No bookmarks yet'
            : `${bookmarks.length} article${bookmarks.length !== 1 ? 's' : ''} saved`}
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔖</div>
          <h3 className="empty-state-title">No saved articles</h3>
          <p className="empty-state-text">
            Start bookmarking articles to save them for later. Bookmarks are stored locally
            on your device and always available, even offline!
          </p>
        </div>
      ) : (
        <div className="bookmarks-grid">
          {bookmarks.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onSelect={() => onSelectArticle(article)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Bookmarks;
