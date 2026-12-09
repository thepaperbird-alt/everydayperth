import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  MapPin,
  Newspaper,
  RefreshCw,
} from 'lucide-react';
import {
  formatRelativeTime,
  NewsArticle,
  NewsTopic,
} from '../hooks/usePerthNews';

interface DailyNewsViewProps {
  articles: NewsArticle[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
  searchQuery?: string;
}

type NewsTabFilter = 'all' | NewsTopic;

const NEWS_TABS: Array<{ id: NewsTabFilter; label: string }> = [
  { id: 'all', label: 'All Headlines' },
  { id: 'hospital', label: 'Fremantle Hospital & Health' },
  { id: 'fremantle', label: 'Fremantle Local' },
  { id: 'perth', label: 'Perth & WA' },
];

export const DailyNewsView: React.FC<DailyNewsViewProps> = ({
  articles,
  loading,
  refreshing,
  error,
  updatedAt,
  onRefresh,
  searchQuery = '',
}) => {
  const [topicFilter, setTopicFilter] = useState<NewsTabFilter>('all');

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (topicFilter !== 'all' && a.topic !== topicFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q) ||
        a.topicLabel.toLowerCase().includes(q)
      );
    });
  }, [articles, topicFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      all: articles.length,
      hospital: articles.filter((a) => a.topic === 'hospital').length,
      fremantle: articles.filter((a) => a.topic === 'fremantle').length,
      perth: articles.filter((a) => a.topic === 'perth').length,
    }),
    [articles]
  );

  return (
    <div className="space-y-6">
      {/* Header & refresh action */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-bold tracking-tight text-[#1E2029]">
            Daily Perth &amp; Fremantle News
          </h2>
          <p className="mt-0.5 text-[13px] text-[#8A8E9E]">
            Live headlines covering Fremantle Hospital, WA Health, Fremantle local updates, and Perth Metro — automatically refreshed from free Australian news feeds.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {updatedAt && (
            <span className="text-[11.5px] font-medium text-[#8A8E9E] tabular-nums whitespace-nowrap">
              Updated {formatRelativeTime(updatedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF0FF] px-3.5 py-2 text-[12px] font-semibold text-[#5B5CE6] transition-colors hover:bg-[#5B5CE6] hover:text-white disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Updating' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Topic filter tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 thin-scrollbar">
        {NEWS_TABS.map((tab) => {
          const active = topicFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTopicFilter(tab.id)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-[12px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                active
                  ? 'bg-[#5B5CE6] text-white shadow-xs'
                  : 'bg-[#F6F7FB] text-[#5D6175] hover:bg-[#EEF0FF] hover:text-[#1E2029]'
              }`}
            >
              {tab.label} ({counts[tab.id]})
            </button>
          );
        })}
      </div>

      {/* Loading skeletons */}
      {loading && articles.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-[#F9FAFD] border border-[#EFF1F8] p-4 animate-pulse space-y-2.5"
            >
              <div className="h-3 w-36 rounded bg-[#E8EAF5]" />
              <div className="h-4 w-full rounded bg-[#E8EAF5]" />
              <div className="h-4 w-3/4 rounded bg-[#E8EAF5]" />
            </div>
          ))}
        </div>
      ) : error && articles.length === 0 ? (
        <div className="rounded-2xl bg-[#F8F9FD] border border-[#ECEEF6] px-6 py-12 text-center">
          <p className="text-[15px] font-bold text-[#1E2029]">{error}</p>
          <p className="mt-1 text-[13px] text-[#8A8E9E]">
            Check your connection or try refreshing to pull the latest Perth and Fremantle headlines.
          </p>
          <button
            type="button"
            onClick={onRefresh}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#5B5CE6] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#4A4BD4]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="rounded-2xl bg-[#F8F9FD] border border-[#ECEEF6] px-6 py-10 text-center">
          <p className="text-[14.5px] font-bold text-[#1E2029]">
            No headlines match this filter yet
          </p>
          <p className="mt-1 text-[12.5px] text-[#8A8E9E]">
            Switch back to All Headlines to view all recent Perth, Fremantle, and Hospital news.
          </p>
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className="mt-3.5 rounded-xl bg-[#5B5CE6] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#4A4BD4]"
          >
            Show All Headlines
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredArticles.map((article) => {
            const Icon =
              article.topic === 'hospital'
                ? Building2
                : article.topic === 'fremantle'
                ? MapPin
                : Newspaper;

            return (
              <a
                key={article.id}
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl bg-[#F9FAFD] border border-[#EFF1F8] p-4 transition-all duration-150 hover:bg-white hover:border-[#D4D7F5] hover:shadow-[0_10px_24px_-14px_rgba(91,92,230,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
              >
                <div>
                  <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#5B5CE6]">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{article.topicLabel}</span>
                    <span aria-hidden="true" className="text-[#C3C7D9]">
                      ·
                    </span>
                    <span className="text-[#8A8E9E] tabular-nums shrink-0">
                      {formatRelativeTime(article.publishedAt)}
                    </span>
                  </div>

                  <h3 className="mt-2 text-[14px] font-bold leading-snug text-[#1E2029] group-hover:text-[#5B5CE6] transition-colors">
                    {article.title}
                  </h3>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-[#ECEEF6] flex items-center justify-between gap-2 text-[11.5px] font-medium text-[#7C8094]">
                  <span className="truncate">{article.source}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#5B5CE6] shrink-0">
                    <span>Read</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};
