import React, { useState, useEffect } from 'react';
import { isBookmarked, addBookmark, removeBookmark, saveArticle } from '../db.js';
import { formatTimeAgo } from '../newsApi.js';
import './ArticleDetail.css';

function ArticleDetail({ article, onBack, isOnline }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkBookmarkStatus();
    // Save article for offline access
    saveArticle(article).catch((err) => console.error('Error saving article:', err));
  }, [article.id]);

  async function checkBookmarkStatus() {
    try {
      const marked = await isBookmarked(article.id);
      setBookmarked(marked);
    } catch (error) {
      console.error('Error checking bookmark status:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleToggleBookmark() {
    try {
      if (bookmarked) {
        await removeBookmark(article.id);
        setBookmarked(false);
      } else {
        await addBookmark(article.id, article);
        setBookmarked(true);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  }

  return (
    <div className="article-detail">
      <div className="detail-header">
        <button className="back-btn" onClick={onBack} title="Go back">
          ← Back
        </button>
        <div className="detail-actions">
          {!isLoading && (
            <button
              className={`bookmark-btn ${bookmarked ? 'bookmarked' : ''}`}
              onClick={handleToggleBookmark}
            >
              {bookmarked ? '🔖 Saved' : '📌 Save'}
            </button>
          )}
          <button
            className="share-btn"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: article.title,
                  text: article.description,
                  url: window.location.href,
                });
              }
            }}
          >
            📤 Share
          </button>
        </div>
      </div>

      <div className="detail-container">
        <div className="detail-image">
          <img
            src={article.image}
            alt={article.title}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/800x450?text=Article+Image';
            }}
          />
        </div>

        <div className="detail-content">
          <h1>{article.title}</h1>

          <div className="detail-meta">
            <div className="meta-left">
              <span className="source">{article.source}</span>
              {article.author && <span className="author">• By {article.author}</span>}
            </div>
            <time className="publish-time">
              {article.publishedAt.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </time>
          </div>

          <div className="detail-body">
            <p className="description">{article.description}</p>

            <div className="article-text">
              {article.content || (
                <p>
                  {article.description}
                  <br />
                  <br />
                  Full article content would be loaded here in production. This is a
                  demonstration of the NewsReader PWA showing article details with
                  offline support.
                </p>
              )}
            </div>

            {!isOnline && (
              <div className="offline-badge">
                <span>📡</span> This article is cached and available offline
              </div>
            )}

            {article.url && article.url !== '#' && (
              <a href={article.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Read Full Article on Source
              </a>
            )}
          </div>

          <div className="related-section">
            <h3>Related Topics</h3>
            <div className="tags">
              {['News', 'Technology', 'Trending'].map((tag) => (
                <span key={tag} className="tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArticleDetail;
