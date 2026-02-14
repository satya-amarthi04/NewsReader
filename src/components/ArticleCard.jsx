import React, { useState, useEffect } from 'react';
import { isBookmarked, addBookmark, removeBookmark } from '../db.js';
import { formatTimeAgo } from '../newsApi.js';
import './ArticleCard.css';

function ArticleCard({ article, onSelect }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkBookmarkStatus();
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

  async function handleToggleBookmark(e) {
    e.stopPropagation();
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
    <article className="article-card" onClick={onSelect}>
      <div className="article-image-container">
        <img
          src={article.image}
          alt={article.title}
          className="article-image"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x225?text=No+Image';
          }}
        />
        <div className="article-overlay">
          {!isLoading && (
            <button
              className={`bookmark-btn ${bookmarked ? 'bookmarked' : ''}`}
              onClick={handleToggleBookmark}
              title={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
            >
              {bookmarked ? '🔖' : '📌'}
            </button>
          )}
        </div>
      </div>

      <div className="article-content">
        <h3 className="article-title">{article.title}</h3>

        <p className="article-description">{article.description}</p>

        <div className="article-meta">
          <div className="article-source">
            <span className="source-name">{article.source}</span>
            {article.author && <span className="author-name">• {article.author}</span>}
          </div>
          <time className="article-time">
            {formatTimeAgo(article.publishedAt)}
          </time>
        </div>

        <button className="read-more-btn">Read More →</button>
      </div>
    </article>
  );
}

export default ArticleCard;
