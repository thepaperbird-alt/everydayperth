import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  CheckSquare,
  ChevronRight,
  Compass,
  Copy,
  Home,
  Menu,
  PhoneCall,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ALL_PROVIDERS,
  CHECKLIST_ITEMS,
  DEFAULT_PINNED_IDS,
  GUIDE_SECTIONS,
  NavGroupId,
  ProviderItem,
  QuickFilterId,
  SPOTLIGHT_CARDS,
  SpotlightTabId,
  TOP_OVERVIEW_DIRECTORY_IDS,
} from './data/perthGuideData';
import { BrandLogo } from './components/BrandLogo';
import { SidebarNav } from './components/SidebarNav';
import { SettlementCalendar } from './components/SettlementCalendar';
import { DirectoryView } from './components/DirectoryView';
import { ChecklistView } from './components/ChecklistView';
import { DailyNewsView } from './components/DailyNewsView';
import { RightUtilitySidebar } from './components/RightUtilitySidebar';
import {
  HelplinesModal,
  MobileMoreDrawer,
  PinShortcutsModal,
} from './components/Modals';
import { usePerthNews } from './hooks/usePerthNews';

const STORAGE_KEYS = {
  SAVED: 'everyday_perth_saved_v1',
  PINNED: 'everyday_perth_pinned_v1',
  CHECKLIST: 'everyday_perth_checklist_v1',
};

function loadStoredArray(key: string, fallback: string[]): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : fallback;
  } catch {
    return fallback;
  }
}

const QUICK_FILTERS: Array<{ id: QuickFilterId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'fremantle', label: 'Fremantle Focus' },
  { id: 'maps', label: 'Maps Search' },
  { id: 'gov', label: 'Gov & Official' },
];

const SPOTLIGHT_TABS: Array<{ id: SpotlightTabId; label: string }> = [
  { id: 'quick-launch', label: 'Quick Launch' },
  { id: 'daily-essentials', label: 'Daily Essentials' },
  { id: 'fremantle-local', label: 'Fremantle Local' },
];

export default function App() {
  const [activeNav, setActiveNav] = useState<NavGroupId>('overview');
  const [activeSectionNumber, setActiveSectionNumber] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilterId>('all');
  const [spotlightTab, setSpotlightTab] = useState<SpotlightTabId>('quick-launch');

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadStoredArray(STORAGE_KEYS.SAVED, ['reiwa', 'transperth', 'indian-grocery-search'])
  );
  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    loadStoredArray(STORAGE_KEYS.PINNED, DEFAULT_PINNED_IDS)
  );
  const [completedChecklistIds, setCompletedChecklistIds] = useState<string[]>(() =>
    loadStoredArray(STORAGE_KEYS.CHECKLIST, [])
  );

  const [helplinesOpen, setHelplinesOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const {
    articles: newsArticles,
    updatedAt: newsUpdatedAt,
    loading: newsLoading,
    refreshing: newsRefreshing,
    error: newsError,
    refresh: refreshNews,
  } = usePerthNews();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota issues
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PINNED, JSON.stringify(pinnedIds));
    } catch {
      // ignore storage quota issues
    }
  }, [pinnedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.CHECKLIST,
        JSON.stringify(completedChecklistIds)
      );
    } catch {
      // ignore storage quota issues
    }
  }, [completedChecklistIds]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const togglePin = (id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleChecklistTask = (id: string) => {
    setCompletedChecklistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectNav = (nav: NavGroupId) => {
    setActiveNav(nav);
    setActiveSectionNumber(null);
    if (nav === 'overview') {
      setSearchQuery('');
    }
  };

  const handleJumpToSection = (group: NavGroupId, sectionNumber?: string) => {
    setSearchQuery('');
    setActiveNav(group);
    setActiveSectionNumber(sectionNumber ?? null);
  };

  const handleQuickFilterClick = (filter: QuickFilterId) => {
    setQuickFilter(filter);
    if (filter !== 'all' && activeNav === 'overview') {
      setActiveNav('all-directories');
      setActiveSectionNumber(null);
    }
  };

  const handleToggleLocalFocus = () => {
    setQuickFilter((prev) => {
      const next = prev === 'fremantle' ? 'all' : 'fremantle';
      if (next === 'fremantle' && activeNav === 'overview') {
        setActiveNav('all-directories');
        setActiveSectionNumber(null);
      }
      return next;
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setQuickFilter('all');
    setActiveSectionNumber(null);
    if (activeNav === 'saved') {
      setActiveNav('all-directories');
    }
  };

  const handleCopyOverviewProvider = (provider: ProviderItem) => {
    const value = provider.phone ? provider.phone : provider.url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedId(provider.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === provider.id ? null : prev));
    }, 1500);
  };

  const visibleSpotlights = useMemo(
    () => SPOTLIGHT_CARDS.filter((c) => c.tab === spotlightTab),
    [spotlightTab]
  );

  const topDirectories = useMemo(() => {
    return TOP_OVERVIEW_DIRECTORY_IDS.map((id) => {
      const provider = ALL_PROVIDERS.find((p) => p.id === id);
      if (!provider) return null;
      const section = GUIDE_SECTIONS.find((s) => s.number === provider.sectionNumber);
      return {
        provider,
        thumbImage: section?.image ?? '',
      };
    }).filter((x): x is { provider: ProviderItem; thumbImage: string } => Boolean(x));
  }, []);

  const isSearching = searchQuery.trim().length > 0;
  const showOverview = activeNav === 'overview' && !isSearching;
  const showChecklist = activeNav === 'checklist' && !isSearching;
  const showDailyNews = activeNav === 'daily-news';

  return (
    <div className="min-h-screen w-full px-0 py-0 sm:px-3 sm:py-4 lg:px-6 lg:py-6 flex justify-center items-start">
      {/* Main white rounded dashboard container framed by the soft periwinkle canvas */}
      <div className="flex w-full max-w-[1440px] min-h-screen sm:min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-3rem)] flex-col lg:flex-row overflow-hidden bg-white sm:rounded-[28px] lg:rounded-[32px] shadow-[0_26px_64px_-20px_rgba(68,70,148,0.24)]">
        {/* Mobile & Tablet Top Bar (< lg) */}
        <header className="flex items-center justify-between gap-3 border-b border-[#F0F1F7] bg-white px-4 py-3 lg:hidden sticky top-0 z-30">
          <BrandLogo compact onClick={() => handleSelectNav('overview')} />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHelplinesOpen(true)}
              aria-label="Open Emergency and Helplines"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-red-50 px-3 text-[12px] font-bold text-red-600 whitespace-nowrap"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>000</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open Quick Tools and More Menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6F7FB] text-[#1E2029]"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Left Desktop Sidebar (252px) */}
        <SidebarNav
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          savedCount={savedIds.length}
          checklistDone={completedChecklistIds.length}
          checklistTotal={CHECKLIST_ITEMS.length}
          onOpenHelplines={() => setHelplinesOpen(true)}
          newsArticles={newsArticles}
          newsLoading={newsLoading}
          newsRefreshing={newsRefreshing}
          onRefreshNews={refreshNews}
        />

        {/* Center Scrollable Main Workspace */}
        <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-7 pb-24 lg:pb-8 overflow-y-auto thin-scrollbar">
          {/* Top Greeting Header & Instant Global Search */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#1E2029] leading-tight">
                Hi Neetu, Welcome to Perth
              </h1>
              <p className="mt-0.5 text-[13px] font-medium text-[#8A8E9E]">
                Fremantle, Perth Metro &amp; Southern Suburbs Daily Guide
              </p>
            </div>

            {/* Search pill input + compact Saved & Helpline icon actions matching Tourvisto */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-[235px] md:w-[265px]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 18 sections, apps..."
                  aria-label="Search all 18 Perth guide sections and providers"
                  className="w-full rounded-2xl bg-[#F6F7FB] pl-4 pr-10 py-2.5 text-[13px] font-medium text-[#1E2029] placeholder:text-[#8A8E9E] transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B5CE6]"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8E9E] hover:text-[#1E2029]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B5CE6]" />
                )}
              </div>

              <button
                type="button"
                onClick={() => handleSelectNav('saved')}
                title={`Saved Places (${savedIds.length})`}
                aria-label={`Open Saved Places (${savedIds.length} saved)`}
                className={`relative hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  activeNav === 'saved'
                    ? 'bg-[#5B5CE6] text-white'
                    : 'bg-[#F6F7FB] text-[#5B5CE6] hover:bg-[#EEF0FF]'
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${activeNav === 'saved' ? 'fill-current' : ''}`}
                />
                {savedIds.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1E2029] px-1 text-[10px] font-bold text-white tabular-nums">
                    {savedIds.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setHelplinesOpen(true)}
                title="Emergency & Helplines"
                aria-label="Open Emergency and Helplines"
                className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F6F7FB] text-[#5B5CE6] transition-colors hover:bg-[#EEF0FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
              >
                <PhoneCall className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick-Filter Bar (All, Fremantle Focus, Maps Search, Gov & Official) */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#F2F3F9]">
            <div
              role="group"
              aria-label="Quick directory filters"
              className="flex flex-wrap items-center gap-1.5"
            >
              {QUICK_FILTERS.map((f) => {
                const active = quickFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleQuickFilterClick(f.id)}
                    className={`rounded-xl px-3 py-1.5 text-[12px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] whitespace-nowrap ${
                      active
                        ? 'bg-[#5B5CE6] text-white shadow-xs'
                        : 'bg-[#F6F7FB] text-[#5D6175] hover:bg-[#EEF0FF] hover:text-[#1E2029]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {!showOverview && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setQuickFilter('all');
                  handleSelectNav('overview');
                }}
                className="text-[12px] font-semibold text-[#5B5CE6] hover:text-[#4A4BD4] whitespace-nowrap"
              >
                Back to Overview
              </button>
            )}
          </div>

          {/* MAIN WORKSPACE CONTENT */}
          <div className="mt-6">
            {showOverview ? (
              <div className="space-y-8">
                {/* FEATURED SPOTLIGHT CARDS (3-Card Visual Row matching Tourvisto "Hotels") */}
                <section>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <h2 className="text-[17px] font-bold tracking-tight text-[#1E2029]">
                        Featured Guides
                      </h2>
                      {/* Filter tabs matching "Most Popular | Best Price | Near Me" */}
                      <div className="mt-2.5 flex items-center gap-6">
                        {SPOTLIGHT_TABS.map((tab) => {
                          const isActive = spotlightTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setSpotlightTab(tab.id)}
                              className={`relative pb-2 text-[13px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] rounded-xs ${
                                isActive
                                  ? 'text-[#1E2029]'
                                  : 'text-[#8A8E9E] hover:text-[#4D5166]'
                              }`}
                            >
                              {tab.label}
                              {isActive && (
                                <span className="absolute bottom-0 left-0 h-[2.5px] w-7 rounded-full bg-[#5B5CE6]" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('all-directories');
                        setActiveSectionNumber(null);
                      }}
                      className="inline-flex items-center gap-0.5 text-[12.5px] font-semibold text-[#8A8E9E] hover:text-[#5B5CE6] transition-colors whitespace-nowrap"
                    >
                      <span>See all</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* 3 Visual Cards Row */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {visibleSpotlights.map((card) => {
                      const imgFailed = failedImages[card.id];
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() =>
                            handleJumpToSection(card.targetGroup, card.targetSection)
                          }
                          className="group relative aspect-[4/3.4] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#4D4EDB] to-[#2B2D6E] text-left shadow-[0_14px_28px_-14px_rgba(30,32,41,0.35)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
                        >
                          {!imgFailed && (
                            <img
                              src={card.image}
                              alt={`${card.title} — Perth Western Australia`}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                              }
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          )}
                          {/* Measured dark bottom scrim for crisp WCAG contrast */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/32 to-black/5" />

                          <div className="relative z-10 flex h-full flex-col justify-end p-4 text-white">
                            <h3 className="text-[15px] font-bold leading-snug tracking-tight">
                              {card.title}
                            </h3>
                            <p className="mt-0.5 text-[11.5px] text-white/85 line-clamp-1">
                              {card.subtitle}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-white/90 tabular-nums">
                              <span>
                                {card.metaPrimary} · {card.metaSecondary}
                              </span>
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs transition-colors group-hover:bg-[#5B5CE6]">
                                <ArrowUpRight className="h-3.5 w-3.5 text-white" />
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* LOWER SPLIT SECTION (2-Column Grid matching "Available Dates" & "Best Resorts") */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Left Widget: Interactive Settlement Milestones Calendar + Checklist */}
                  <div className="xl:col-span-6">
                    <SettlementCalendar
                      completedIds={completedChecklistIds}
                      onToggleTask={toggleChecklistTask}
                      onOpenFullChecklist={() => handleSelectNav('checklist')}
                    />
                  </div>

                  {/* Right Widget: Top Directories Feed matching "Best Resorts" */}
                  <section className="xl:col-span-6 flex flex-col">
                    <div className="mb-3.5 flex items-center justify-between gap-2">
                      <h2 className="text-[16px] font-bold text-[#1E2029] tracking-tight">
                        Top Directories
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNav('all-directories');
                          setActiveSectionNumber(null);
                        }}
                        className="inline-flex items-center gap-0.5 rounded-xl bg-[#F6F7FB] px-3 py-1.5 text-[12px] font-semibold text-[#5B5CE6] hover:bg-[#EEF0FF] transition-colors whitespace-nowrap"
                      >
                        <span>See all</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {topDirectories.map(({ provider, thumbImage }) => {
                        const isSaved = savedIds.includes(provider.id);
                        const isCopied = copiedId === provider.id;
                        const thumbKey = `thumb-${provider.id}`;
                        return (
                          <div
                            key={provider.id}
                            className="group flex items-center justify-between gap-3 rounded-2xl bg-[#F9FAFD] border border-[#F0F1F7] p-2.5 pr-3 transition-all duration-150 hover:bg-white hover:border-[#DCDFF5] hover:shadow-[0_8px_20px_-14px_rgba(91,92,230,0.45)]"
                          >
                            <a
                              href={provider.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex min-w-0 flex-1 items-center gap-3"
                            >
                              <div
                                className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl flex items-center justify-center text-white text-[12px] font-bold"
                                style={{ backgroundColor: provider.accentColor }}
                              >
                                {!failedImages[thumbKey] && thumbImage && (
                                  <img
                                    src={thumbImage}
                                    alt={provider.name}
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      setFailedImages((prev) => ({
                                        ...prev,
                                        [thumbKey]: true,
                                      }))
                                    }
                                    className="absolute inset-0 h-full w-full object-cover"
                                  />
                                )}
                                <div className="absolute inset-0 bg-black/25" />
                                <span className="relative z-10 text-[11px] font-extrabold tracking-wide">
                                  {provider.shortCode}
                                </span>
                              </div>

                              <div className="min-w-0">
                                <div className="truncate text-[13.5px] font-bold text-[#1E2029] group-hover:text-[#5B5CE6] transition-colors">
                                  {provider.name}
                                </div>
                                <div className="truncate text-[11.5px] text-[#8A8E9E] mt-0.5">
                                  {provider.description}
                                </div>
                              </div>
                            </a>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopyOverviewProvider(provider)}
                                title={isCopied ? 'Copied!' : 'Copy link'}
                                aria-label={`Copy ${provider.name} link`}
                                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                                  isCopied
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : 'text-[#8A8E9E] hover:bg-[#F0F1F8] hover:text-[#1E2029]'
                                }`}
                              >
                                {isCopied ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleSave(provider.id)}
                                title={isSaved ? 'Remove bookmark' : 'Save place'}
                                aria-label={
                                  isSaved
                                    ? `Remove ${provider.name} from Saved Places`
                                    : `Save ${provider.name}`
                                }
                                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                                  isSaved
                                    ? 'bg-[#5B5CE6] text-white'
                                    : 'text-[#8A8E9E] hover:bg-[#F0F1F8] hover:text-[#1E2029]'
                                }`}
                              >
                                <Bookmark
                                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                                />
                              </button>

                              <a
                                href={provider.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${provider.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#5B5CE6] hover:bg-[#5B5CE6] hover:text-white transition-colors"
                              >
                                <ArrowUpRight className="h-4 w-4" />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>

                {/* Mobile & Tablet Inline Daily News + Right-Utility Widgets (< lg) */}
                <div className="space-y-6 pt-4 border-t border-[#F0F1F7] lg:hidden">
                  <div className="rounded-2xl bg-[#F7F8FD] border border-[#ECEEF7] p-4">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-[15px] font-bold text-[#1E2029]">
                        Daily Perth &amp; Fremantle News
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('daily-news')}
                        className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#5B5CE6]"
                      >
                        <span>See all</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {newsArticles.slice(0, 3).map((item) => (
                        <a
                          key={item.id}
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded-xl bg-white border border-[#EFF1F8] p-3"
                        >
                          <div className="text-[10.5px] font-semibold text-[#5B5CE6]">
                            {item.topicLabel} · {item.source}
                          </div>
                          <div className="mt-0.5 text-[13px] font-bold text-[#1E2029] leading-snug">
                            {item.title}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>

                  <RightUtilitySidebar
                    activeNav={activeNav}
                    activeSectionNumber={activeSectionNumber}
                    quickFilter={quickFilter}
                    onToggleLocalFocus={handleToggleLocalFocus}
                    pinnedIds={pinnedIds}
                    onOpenPinModal={() => setPinModalOpen(true)}
                    onJumpToSection={handleJumpToSection}
                  />
                </div>
              </div>
            ) : showDailyNews ? (
              <DailyNewsView
                articles={newsArticles}
                loading={newsLoading}
                refreshing={newsRefreshing}
                error={newsError}
                updatedAt={newsUpdatedAt}
                onRefresh={refreshNews}
                searchQuery={searchQuery}
              />
            ) : showChecklist ? (
              <ChecklistView
                completedIds={completedChecklistIds}
                onToggleTask={toggleChecklistTask}
                onResetChecklist={() => setCompletedChecklistIds([])}
                onJumpToSection={handleJumpToSection}
              />
            ) : (
              <DirectoryView
                activeNav={activeNav}
                activeSectionNumber={activeSectionNumber}
                onSelectSection={setActiveSectionNumber}
                searchQuery={searchQuery}
                quickFilter={quickFilter}
                onResetFilters={handleResetFilters}
                savedIds={savedIds}
                pinnedIds={pinnedIds}
                onToggleSave={toggleSave}
                onTogglePin={togglePin}
              />
            )}
          </div>
        </main>

        {/* Right Desktop Utility Sidebar (300px) */}
        <aside className="hidden lg:block w-[300px] shrink-0 border-l border-[#F0F1F7] bg-white px-5 py-7 overflow-y-auto thin-scrollbar">
          <RightUtilitySidebar
            activeNav={activeNav}
            activeSectionNumber={activeSectionNumber}
            quickFilter={quickFilter}
            onToggleLocalFocus={handleToggleLocalFocus}
            pinnedIds={pinnedIds}
            onOpenPinModal={() => setPinModalOpen(true)}
            onJumpToSection={handleJumpToSection}
          />
        </aside>
      </div>

      {/* Mobile & Tablet Bottom Navigation Bar (4 core tabs + More drawer, <= 64px height) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-[#ECEEF6] bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        {[
          { id: 'overview' as NavGroupId, label: 'Overview', icon: Compass },
          { id: 'essentials-home' as NavGroupId, label: 'Home', icon: Home },
          { id: 'food-retail' as NavGroupId, label: 'Food', icon: ShoppingBag },
          { id: 'checklist' as NavGroupId, label: 'Checklist', icon: CheckSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeNav === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectNav(tab.id)}
              className={`flex min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[#5B5CE6]' : 'text-[#8A8E9E]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold text-[#8A8E9E] hover:text-[#5B5CE6]"
        >
          <Menu className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Modals & Drawers */}
      <HelplinesModal open={helplinesOpen} onClose={() => setHelplinesOpen(false)} />
      <PinShortcutsModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        pinnedIds={pinnedIds}
        onTogglePin={togglePin}
      />
      <MobileMoreDrawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        activeNav={activeNav}
        activeSectionNumber={activeSectionNumber}
        quickFilter={quickFilter}
        onSelectNav={handleSelectNav}
        onToggleLocalFocus={handleToggleLocalFocus}
        savedCount={savedIds.length}
        pinnedIds={pinnedIds}
        onOpenPinModal={() => setPinModalOpen(true)}
        onOpenHelplines={() => setHelplinesOpen(true)}
        onJumpToSection={handleJumpToSection}
      />
    </div>
  );
}
