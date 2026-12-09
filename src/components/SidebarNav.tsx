import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CheckSquare,
  ChevronRight,
  Compass,
  HeartPulse,
  Home,
  Newspaper,
  PhoneCall,
  RefreshCw,
  ShoppingBag,
  TrainFront,
} from 'lucide-react';
import { NavGroupId } from '../data/perthGuideData';
import { formatRelativeTime, NewsArticle } from '../hooks/usePerthNews';
import { BrandLogo } from './BrandLogo';

interface SidebarNavProps {
  activeNav: NavGroupId;
  onSelectNav: (nav: NavGroupId) => void;
  savedCount: number;
  checklistDone: number;
  checklistTotal: number;
  onOpenHelplines: () => void;
  newsArticles: NewsArticle[];
  newsLoading: boolean;
  newsRefreshing: boolean;
  onRefreshNews: () => void;
}

const NAV_ITEMS: Array<{
  id: NavGroupId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'daily-news', label: 'Daily News', icon: Newspaper },
  { id: 'essentials-home', label: 'Essentials & Home', icon: Home },
  { id: 'food-retail', label: 'Food & Retail', icon: ShoppingBag },
  { id: 'transport-auto', label: 'Transport & Auto', icon: TrainFront },
  { id: 'health-pets-gov', label: 'Health, Pets & Gov', icon: HeartPulse },
  { id: 'checklist', label: 'Setup Checklist', icon: CheckSquare },
  { id: 'saved', label: 'Saved Places', icon: Bookmark },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeNav,
  onSelectNav,
  savedCount,
  checklistDone,
  checklistTotal,
  onOpenHelplines,
  newsArticles,
  newsLoading,
  newsRefreshing,
  onRefreshNews,
}) => {
  // Pick a balanced trio of latest headlines: 1 Hospital/Health, 1 Fremantle, 1 Perth
  const sidebarHeadlines = useMemo(() => {
    const picked: NewsArticle[] = [];
    const seen = new Set<string>();
    const preferredOrder: Array<'hospital' | 'fremantle' | 'perth'> = [
      'hospital',
      'fremantle',
      'perth',
    ];

    for (const topic of preferredOrder) {
      const match = newsArticles.find((a) => a.topic === topic && !seen.has(a.id));
      if (match) {
        picked.push(match);
        seen.add(match.id);
      }
    }

    for (const a of newsArticles) {
      if (picked.length >= 3) break;
      if (!seen.has(a.id)) {
        picked.push(a);
        seen.add(a.id);
      }
    }
    return picked;
  }, [newsArticles]);

  return (
    <aside className="hidden lg:flex w-[252px] shrink-0 flex-col justify-between border-r border-[#F0F1F7] bg-white px-4 py-6 overflow-y-auto thin-scrollbar">
      <div>
        <div className="px-1.5 mb-6">
          <BrandLogo onClick={() => onSelectNav('overview')} />
        </div>

        <nav aria-label="Primary sections" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeNav === item.id ||
              (activeNav === 'all-directories' && item.id === 'overview');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`group flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2 text-[13px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isActive
                    ? 'bg-[#5B5CE6] text-white shadow-[0_10px_22px_-8px_rgba(91,92,230,0.65)]'
                    : 'text-[#7C8094] hover:bg-[#F6F7FB] hover:text-[#1E2029]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? 'bg-white/18 text-white'
                        : 'bg-[#F4F5FB] text-[#5B5CE6] group-hover:bg-[#EEF0FF]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>

                {item.id === 'saved' && savedCount > 0 && (
                  <span
                    className={`text-[11px] font-bold tabular-nums shrink-0 ${
                      isActive ? 'text-white/90' : 'text-[#5B5CE6]'
                    }`}
                  >
                    {savedCount}
                  </span>
                )}
                {item.id === 'checklist' && (
                  <span
                    className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                      isActive ? 'text-white/85' : 'text-[#8A8E9E]'
                    }`}
                  >
                    {checklistDone}/{checklistTotal}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Live Daily News section directly on the left sidebar */}
        <section
          aria-label="Daily Perth and Fremantle News"
          className="mt-6 rounded-2xl bg-[#F7F8FD] border border-[#ECEEF7] p-3.5"
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <button
              type="button"
              onClick={() => onSelectNav('daily-news')}
              className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#1E2029] hover:text-[#5B5CE6] transition-colors"
            >
              <Newspaper className="h-3.5 w-3.5 text-[#5B5CE6]" />
              <span>Daily News</span>
            </button>

            <button
              type="button"
              onClick={onRefreshNews}
              disabled={newsRefreshing}
              title="Refresh Perth & Fremantle news"
              aria-label="Refresh Perth and Fremantle news"
              className="flex h-6 w-6 items-center justify-center rounded-lg text-[#8A8E9E] hover:bg-white hover:text-[#5B5CE6] transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3 w-3 ${newsRefreshing ? 'animate-spin' : ''}`}
              />
            </button>
          </div>

          {newsLoading && sidebarHeadlines.length === 0 ? (
            <div className="space-y-2.5 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rounded-xl bg-white p-2.5 space-y-1.5">
                  <div className="h-2.5 w-20 rounded bg-[#E7E9F4]" />
                  <div className="h-3 w-full rounded bg-[#E7E9F4]" />
                </div>
              ))}
            </div>
          ) : sidebarHeadlines.length === 0 ? (
            <p className="text-[11.5px] text-[#8A8E9E] leading-snug">
              Live Perth and Fremantle news will appear here shortly.
            </p>
          ) : (
            <div className="space-y-2">
              {sidebarHeadlines.map((item) => (
                <a
                  key={item.id}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block rounded-xl bg-white border border-[#EFF1F8] p-2.5 transition-all hover:border-[#D0D3F4] hover:shadow-xs"
                >
                  <div className="flex items-center justify-between gap-1.5 text-[10px] font-semibold text-[#5B5CE6]">
                    <span className="truncate">
                      {item.topic === 'hospital'
                        ? 'Hospital & Health'
                        : item.topic === 'fremantle'
                        ? 'Fremantle'
                        : 'Perth & WA'}
                    </span>
                    <span className="text-[#8A8E9E] tabular-nums shrink-0">
                      {formatRelativeTime(item.publishedAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] font-semibold leading-snug text-[#1E2029] line-clamp-2 group-hover:text-[#5B5CE6] transition-colors">
                    {item.title}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-[#8A8E9E]">
                    <span className="truncate">{item.source}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60 group-hover:opacity-100 group-hover:text-[#5B5CE6]" />
                  </div>
                </a>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onSelectNav('daily-news')}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-white border border-[#E6E8F4] py-1.5 text-[11.5px] font-semibold text-[#5B5CE6] hover:bg-[#EEF0FF] transition-colors whitespace-nowrap"
          >
            <span>All Perth &amp; Freo news</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>

      {/* Bottom illustrated helplines card matching Tourvisto bottom-left card */}
      <div className="mt-5 rounded-2xl bg-[#F6F7FC] p-3.5 text-center">
        <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center">
          <svg
            width="48"
            height="48"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="28" fill="#E9ECFF" />
            <circle cx="51" cy="14" r="3" fill="#8C8EF2" />
            <circle cx="12" cy="21" r="2" fill="#A5A7F5" />
            <path
              d="M32 14L46 19.5V31.2C46 40.3 40 48.2 32 51C24 48.2 18 40.3 18 31.2V19.5L32 14Z"
              fill="url(#shieldGrad)"
            />
            <path
              d="M32 24V38M25 31H39"
              stroke="white"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient
                id="shieldGrad"
                x1="18"
                y1="14"
                x2="46"
                y2="51"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#6D6FF2" />
                <stop offset="1" stopColor="#4A4BD4" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <p className="text-[11.5px] font-medium leading-snug text-[#6E7287]">
          Need WA urgent help or{' '}
          <span className="font-bold text-[#5B5CE6]">24h health</span> advice?
        </p>

        <button
          type="button"
          onClick={onOpenHelplines}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5B5CE6] px-3 py-2 text-[12px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(91,92,230,0.65)] transition-all duration-150 hover:bg-[#4A4BD4] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2 whitespace-nowrap"
        >
          <PhoneCall className="h-3.5 w-3.5 shrink-0" />
          <span>Emergency &amp; Helplines</span>
        </button>
      </div>
    </aside>
  );
};
