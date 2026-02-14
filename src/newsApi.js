// News API service for fetching articles
// Using NewsAPI.org free tier for demo purposes

const API_KEY = 'demo'; // In production, use environment variable
const API_BASE = 'https://newsapi.org/v2';

// Alternative: Use a public API without key requirement
const FALLBACK_API = {
  topHeadlines: [
    {
      id: '1',
      title: 'Breaking: Technology Transforms Daily Life',
      description: 'Latest innovations are changing how we work and communicate.',
      content: 'New technologies are emerging every day that transform the way we live and work. From artificial intelligence to quantum computing, the future is here.',
      urlToImage: 'https://via.placeholder.com/400x225?text=Technology+News',
      source: { id: null, name: 'Tech Daily' },
      author: 'John Smith',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      url: '#article-1',
    },
    {
      id: '2',
      title: 'Global Climate Summit Reaches Historic Agreement',
      description: 'Nations commit to ambitious sustainability targets.',
      content: 'World leaders have come together to address climate change with new frameworks for sustainable development.',
      urlToImage: 'https://via.placeholder.com/400x225?text=Climate+News',
      source: { id: null, name: 'Global News' },
      author: 'Jane Doe',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      url: '#article-2',
    },
    {
      id: '3',
      title: 'Space Exploration: Private Companies Lead New Era',
      description: 'Commercial space ventures accelerate humanity\'s journey beyond Earth.',
      content: 'Private space companies are revolutionizing space exploration, making it more accessible and affordable than ever before.',
      urlToImage: 'https://via.placeholder.com/400x225?text=Space+News',
      source: { id: null, name: 'Space Today' },
      author: 'Bob Johnson',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      url: '#article-3',
    },
    {
      id: '4',
      title: 'Healthcare Innovation Saves Millions of Lives',
      description: 'New medical breakthroughs combat previously untreatable diseases.',
      content: 'Medical researchers announce breakthrough treatments for complex diseases, offering hope to millions.',
      urlToImage: 'https://via.placeholder.com/400x225?text=Health+News',
      source: { id: null, name: 'Medical Journal' },
      author: 'Dr. Sarah Wilson',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      url: '#article-4',
    },
    {
      id: '5',
      title: 'Renewable Energy Reaches Record Milestone',
      description: 'Solar and wind power now dominate global energy production.',
      content: 'Renewable energy sources have surpassed fossil fuels in several major economies, marking a historic shift in global energy.',
      urlToImage: 'https://via.placeholder.com/400x225?text=Energy+News',
      source: { id: null, name: 'Green Energy' },
      author: 'Emma Green',
      publishedAt: new Date(Date.now() - 18000000).toISOString(),
      url: '#article-5',
    },
  ],
};

// Cache articles in memory for quick access
let articleCache = {
  data: null,
  timestamp: null,
  ttl: 5 * 60 * 1000, // 5 minutes
};

export async function fetchTopHeadlines(country = 'us', category = 'general') {
  // Check cache first
  if (articleCache.data && Date.now() - articleCache.timestamp < articleCache.ttl) {
    console.log('Returning cached articles');
    return articleCache.data;
  }

  try {
    // Try real API first
    const response = await fetch(
      `${API_BASE}/top-headlines?country=${country}&category=${category}&apiKey=${API_KEY}`,
      { timeout: 5000 }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Ensure articles have proper IDs
    const articles = (data.articles || []).map((article, index) => ({
      ...article,
      id: article.url || `article-${index}`,
    }));

    // Cache the result
    articleCache = {
      data: articles,
      timestamp: Date.now(),
      ttl: articleCache.ttl,
    };

    return articles;
  } catch (error) {
    console.warn('Failed to fetch from real API, using fallback data:', error);
    // Return fallback offline data
    articleCache = {
      data: FALLBACK_API.topHeadlines,
      timestamp: Date.now(),
      ttl: articleCache.ttl,
    };
    return FALLBACK_API.topHeadlines;
  }
}

export async function searchArticles(query, page = 1) {
  try {
    const response = await fetch(
      `${API_BASE}/everything?q=${encodeURIComponent(query)}&page=${page}&apiKey=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    return (data.articles || []).map((article, index) => ({
      ...article,
      id: article.url || `article-${index}`,
    }));
  } catch (error) {
    console.warn('Search failed:', error);
    // Return fallback results
    return FALLBACK_API.topHeadlines.filter(
      (article) =>
        article.title.toLowerCase().includes(query.toLowerCase()) ||
        article.description.toLowerCase().includes(query.toLowerCase())
    );
  }
}

export async function fetchArticleDetails(articleUrl) {
  try {
    // For demo purposes, we'll return a mock detailed response
    const response = await fetch(articleUrl);
    // In production, you might parse the HTML or call a different API
    return {
      id: articleUrl,
      url: articleUrl,
      content: 'Article content would be fetched here in production.',
    };
  } catch (error) {
    console.error('Failed to fetch article details:', error);
    return null;
  }
}

// Format article for display
export function formatArticle(article) {
  return {
    id: article.id || article.url,
    title: article.title || 'Untitled',
    description: article.description || '',
    content: article.content || '',
    image: article.urlToImage || 'https://via.placeholder.com/400x225?text=News',
    source: article.source?.name || 'Unknown Source',
    author: article.author || 'Unknown Author',
    publishedAt: article.publishedAt ? new Date(article.publishedAt) : new Date(),
    url: article.url || '#',
  };
}

// Get human-readable time difference
export function formatTimeAgo(date) {
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  let interval = Math.floor(seconds / 31536000);
  if (interval > 1) return `${interval} years ago`;

  interval = Math.floor(seconds / 2592000);
  if (interval > 1) return `${interval} months ago`;

  interval = Math.floor(seconds / 86400);
  if (interval > 1) return `${interval} days ago`;

  interval = Math.floor(seconds / 3600);
  if (interval > 1) return `${interval} hours ago`;

  interval = Math.floor(seconds / 60);
  if (interval > 1) return `${interval} minutes ago`;

  return 'Just now';
}
