import React, { useState, useEffect } from 'react';
import { fetchTopHeadlines, formatArticle, formatTimeAgo } from '../newsApi.js';
import { getAllArticles } from '../db.js';
import ArticleCard from './ArticleCard.jsx';
import './NewsFeed.css';

function NewsFeed({ onSelectArticle, isOnline }) {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('general');

  const categories = [
    { id: 'general', label: '📰 General' },
    { id: 'technology', label: '💻 Technology' },
    { id: 'business', label: '💼 Business' },
    { id: 'science', label: '🔬 Science' },
    { id: 'health', label: '🏥 Health' },
    { id: 'sports', label: '⚽ Sports' },
  ];

  useEffect(() => {
    loadArticles();
  }, [selectedCategory, isOnline]);

  async function loadArticles() {
    setIsLoading(true);
    setError(null);

    try {
      if (isOnline) {
        // Try to fetch fresh articles from API
        const freshArticles = await fetchTopHeadlines('us', selectedCategory);
        const formatted = freshArticles.map(formatArticle);

        // Save articles to DB for offline access
        for (const article of formatted) {
          await new Promise((resolve) => {
            // Simulate saving to DB (in real app, use actual DB)
            setTimeout(resolve, 0);
          });
        }

        setArticles(formatted);
      } else {
        // Load from cache/DB when offline
        const cachedArticles = await getAllArticles();
        setArticles(cachedArticles);
      }
    } catch (err) {
      console.error('Error loading articles:', err);
      setError(err.message);
      // Fall back to cached articles
      try {
        const fallbackArticles = await getAllArticles();
        if (fallbackArticles.length > 0) {
          setArticles(fallbackArticles);
        }
      } catch (fallbackErr) {
        console.error('Error loading fallback articles:', fallbackErr);
      }
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="newsfeed">
        <div className="newsfeed-header">
          <h2>Latest News</h2>
        </div>
        <div className="articles-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="article-skeleton">
              <div className="skeleton skeleton-image"></div>
              <div className="skeleton skeleton-title"></div>
              <div className="skeleton skeleton-text"></div>
              <div className="skeleton skeleton-text"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="newsfeed">
      <div className="newsfeed-header">
        <h2>Latest News</h2>
        <p className="header-subtitle">
          {isOnline ? '🟢 Fetching fresh updates' : '🟡 Offline - Cached articles'}
        </p>
      </div>

      {/* Category filters */}
      <div className="category-filter">
        <div className="filter-scroll">
          {categories.map((category) => (
            <button
              key={category.id}
              className={`filter-pill ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️ {error}</span>
          <p className="error-hint">
            {isOnline ? 'Unable to fetch articles. Try again later.' : 'You are offline. View cached articles.'}
          </p>
        </div>
      )}

      {articles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3 className="empty-state-title">No articles found</h3>
          <p className="empty-state-text">
            {isOnline
              ? 'Try a different category or check your connection.'
              : 'No cached articles. Go online to fetch some!'}
          </p>
        </div>
      ) : (
        <div className="articles-grid">
          {articles.map((article) => (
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

export default NewsFeed;
