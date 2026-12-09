import { useCallback, useEffect, useState } from 'react';

export type NewsTopic = 'hospital' | 'fremantle' | 'perth';

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  link: string;
  publishedAt: string;
  topic: NewsTopic;
  topicLabel: string;
}

interface NewsResponse {
  articles: NewsArticle[];
  updatedAt: string;
  totalCount?: number;
  error?: string;
}

const AUTO_REFRESH_INTERVAL_MS = 15 * 60 * 1000;

export function formatRelativeTime(isoDate: string): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return 'Recent';
  const diffMs = Date.now() - ts;
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
  });
}

export function usePerthNews() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshing(true);
    } else {
      setLoading((prev) => (prev ? true : false));
    }
    setError(null);

    try {
      const endpoint = isManual ? '/api/perth-news?refresh=1' : '/api/perth-news';
      const res = await fetch(endpoint);
      if (!res.ok) {
        throw new Error('Could not load live news');
      }
      const data: NewsResponse = await res.json();
      setArticles(Array.isArray(data.articles) ? data.articles : []);
      setUpdatedAt(data.updatedAt ?? new Date().toISOString());
    } catch {
      setError('Unable to reach Perth news feeds right now.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(false);
    const interval = window.setInterval(() => {
      fetchNews(false);
    }, AUTO_REFRESH_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [fetchNews]);

  return {
    articles,
    updatedAt,
    loading,
    refreshing,
    error,
    refresh: () => fetchNews(true),
  };
}
