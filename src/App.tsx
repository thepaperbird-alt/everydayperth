import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  Compass,
  Globe,
  Home,
  Map,
  MapPin,
  Menu,
  PhoneCall,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  TrainFront,
  Trees,
  X,
} from 'lucide-react';
import {
  ALL_PROVIDERS,
  getGoogleMapsUrl,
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
import { DirectoryView } from './components/DirectoryView';
import { PerthMapperView } from './components/PerthMapperView';
import { RightUtilitySidebar } from './components/RightUtilitySidebar';
import { HelplinesModal, MobileMoreDrawer } from './components/Modals';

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

  const [helplinesOpen, setHelplinesOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const mainScrollRef = useRef<HTMLElement | null>(null);

  const scrollWorkspaceToTop = () => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0 });
    }
    window.scrollTo({ top: 0 });
  };

  const handleSelectNav = (nav: NavGroupId) => {
    setActiveNav(nav);
    setActiveSectionNumber(null);
    if (nav === 'overview') {
      setSearchQuery('');
    }
    scrollWorkspaceToTop();
  };

  const handleJumpToSection = (group: NavGroupId, sectionNumber?: string) => {
    setSearchQuery('');
    setActiveNav(group);
    setActiveSectionNumber(sectionNumber ?? null);
    scrollWorkspaceToTop();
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

  return (
    <div className="min-h-screen w-full px-0 py-0 sm:px-3 sm:py-4 lg:px-6 lg:py-6 flex justify-center items-start">
      {/* Main white rounded dashboard container framed by the soft periwinkle canvas */}
      <div className="flex w-full max-w-[1440px] min-h-screen sm:min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-3rem)] flex-col lg:flex-row overflow-hidden bg-white sm:rounded-[28px] lg:rounded-[32px] shadow-[0_26px_64px_-20px_rgba(68,70,148,0.24)]">
        {/* Mobile & Tablet Top Bar (< lg) */}
        <header className="flex items-center justify-between gap-3 border-b border-[#F0F1F7] bg-white px-4 py-2.5 lg:hidden sticky top-0 z-30">
          <BrandLogo compact onClick={() => handleSelectNav('overview')} />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectNav('perth-mapper')}
              aria-label="Open Perth Mapper"
              className={`inline-flex h-8.5 items-center gap-1 rounded-xl px-2.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors ${
                activeNav === 'perth-mapper'
                  ? 'bg-[#5B5CE6] text-white'
                  : 'bg-[#EEF0FF] text-[#5B5CE6]'
              }`}
            >
              <Map className="h-3.5 w-3.5" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={() => setHelplinesOpen(true)}
              aria-label="Open Emergency and Helplines"
              className="inline-flex h-8.5 items-center gap-1.5 rounded-xl bg-red-50 px-2.5 text-[12px] font-bold text-red-600 whitespace-nowrap"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>000</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open Quick Tools and More Menu"
              className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-[#F6F7FB] text-[#1E2029]"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Left Desktop Sidebar (228px) */}
        <SidebarNav
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          onOpenHelplines={() => setHelplinesOpen(true)}
        />

        {/* Center Scrollable Main Workspace */}
        <main
          ref={mainScrollRef}
          className="flex-1 min-w-0 px-4 py-3.5 sm:px-6 lg:px-7 lg:py-5 pb-20 lg:pb-6 overflow-y-auto thin-scrollbar"
        >
          {/* Compact Top Greeting Header & Global Search */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-[16px] sm:text-[18px] font-bold tracking-tight text-[#1E2029] leading-tight">
              Hi Newbie, Welcome to Perth
            </h1>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-[235px] md:w-[265px]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search guides, parks, food..."
                  aria-label="Search all Perth guide categories and places"
                  className="w-full rounded-2xl bg-[#F6F7FB] pl-4 pr-10 py-2 text-[13px] font-medium text-[#1E2029] placeholder:text-[#8A8E9E] transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B5CE6]"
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
                onClick={() => setHelplinesOpen(true)}
                title="Emergency & Helplines"
                aria-label="Open Emergency and Helplines"
                className="hidden sm:flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-2xl bg-[#F6F7FB] text-[#5B5CE6] transition-colors hover:bg-[#EEF0FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
              >
                <PhoneCall className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* MAIN WORKSPACE CONTENT */}
          <div className="mt-4">
            {showOverview ? (
              <div className="space-y-6">
                {/* FEATURED GUIDES */}
                <section>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="text-[15px] font-bold tracking-tight text-[#1E2029]">
                        Featured Guides
                      </h2>
                      <div className="mt-1.5 flex items-center gap-5">
                        {SPOTLIGHT_TABS.map((tab) => {
                          const isActive = spotlightTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setSpotlightTab(tab.id)}
                              className={`relative pb-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] rounded-xs ${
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
                        scrollWorkspaceToTop();
                      }}
                      className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#8A8E9E] hover:text-[#5B5CE6] transition-colors whitespace-nowrap"
                    >
                      <span>See all</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* 3 Visual Cards Row */}
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {visibleSpotlights.map((card) => {
                      const imgFailed = failedImages[card.id];
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() =>
                            handleJumpToSection(card.targetGroup, card.targetSection)
                          }
                          className="group relative aspect-[4/3.1] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#4D4EDB] to-[#2B2D6E] text-left shadow-[0_14px_28px_-14px_rgba(30,32,41,0.35)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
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
                          <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/32 to-black/5" />

                          <div className="relative z-10 flex h-full flex-col justify-end p-3.5 text-white">
                            <h3 className="text-[14.5px] font-bold leading-snug tracking-tight">
                              {card.title}
                            </h3>
                            <p className="mt-0.5 text-[11px] text-white/85 line-clamp-1">
                              {card.subtitle}
                            </p>
                            <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-white/90 tabular-nums">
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

                {/* TOP DIRECTORIES (Full-width 2-column grid, Website & Maps thumbnails) */}
                <section className="flex flex-col">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-bold text-[#1E2029] tracking-tight">
                      Top Directories
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav('all-directories');
                        setActiveSectionNumber(null);
                        scrollWorkspaceToTop();
                      }}
                      className="inline-flex items-center gap-0.5 rounded-xl bg-[#F6F7FB] px-3 py-1 text-[11.5px] font-semibold text-[#5B5CE6] hover:bg-[#EEF0FF] transition-colors whitespace-nowrap"
                    >
                      <span>See all</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {topDirectories.map(({ provider, thumbImage }) => {
                      const thumbKey = `thumb-${provider.id}`;
                      return (
                        <div
                          key={provider.id}
                          className="group flex flex-col justify-between gap-2.5 rounded-2xl bg-[#F9FAFD] border border-[#F0F1F7] p-3 transition-all duration-150 hover:bg-white hover:border-[#DCDFF5] hover:shadow-[0_8px_20px_-14px_rgba(91,92,230,0.45)]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="relative h-11 w-12 shrink-0 overflow-hidden rounded-xl flex items-center justify-center text-white text-[11px] font-bold"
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
                              <span className="relative z-10 text-[10.5px] font-extrabold tracking-wide">
                                {provider.shortCode}
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <a
                                href={provider.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block truncate text-[13.5px] font-bold text-[#1E2029] group-hover:text-[#5B5CE6] transition-colors"
                              >
                                {provider.name}
                              </a>
                              <div className="truncate text-[11.5px] text-[#8A8E9E] mt-0.5">
                                {provider.description}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#ECEEF6] flex items-center justify-between gap-2">
                            <a
                              href={provider.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-semibold text-[#5B5CE6] hover:text-[#4A4BD4] transition-colors"
                            >
                              <Globe className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{provider.displayLink}</span>
                              <ArrowUpRight className="h-3 w-3 shrink-0" />
                            </a>

                            <a
                              href={getGoogleMapsUrl(provider)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`Open ${provider.name} in Google Maps`}
                              aria-label={`Open ${provider.name} in Google Maps`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#EEF0FF] px-2.5 py-1 text-[11px] font-semibold text-[#5B5CE6] hover:bg-[#5B5CE6] hover:text-white transition-colors whitespace-nowrap"
                            >
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span>Maps</span>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Mobile & Tablet Inline Right-Utility Widgets (< lg) — Field Notes at bottom */}
                <div className="pt-4 border-t border-[#F0F1F7] lg:hidden">
                  <RightUtilitySidebar
                    activeNav={activeNav}
                    activeSectionNumber={activeSectionNumber}
                    quickFilter={quickFilter}
                    onToggleLocalFocus={handleToggleLocalFocus}
                    onJumpToSection={handleJumpToSection}
                  />
                </div>
              </div>
            ) : activeNav === 'perth-mapper' && !isSearching ? (
              <PerthMapperView />
            ) : (
              <DirectoryView
                activeNav={activeNav}
                activeSectionNumber={activeSectionNumber}
                onSelectSection={setActiveSectionNumber}
                searchQuery={searchQuery}
                quickFilter={quickFilter}
                onResetFilters={handleResetFilters}
              />
            )}
          </div>

          <footer className="mt-8 border-t border-[#F0F1F7] pt-4 text-center text-[11.5px] font-medium text-[#8A8E9E]">
            © 2026 Mahesh Ravi. All rights reserved.
          </footer>
        </main>

        {/* Right Desktop Utility Sidebar (300px) */}
        <aside className="hidden lg:block w-[300px] shrink-0 border-l border-[#F0F1F7] bg-white px-5 py-6 overflow-y-auto thin-scrollbar">
          <RightUtilitySidebar
            activeNav={activeNav}
            activeSectionNumber={activeSectionNumber}
            quickFilter={quickFilter}
            onToggleLocalFocus={handleToggleLocalFocus}
            onJumpToSection={handleJumpToSection}
          />
        </aside>
      </div>

      {/* Mobile & Tablet Bottom Navigation Bar (Overview, Housing, Food, Transport, Parks + More) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-6 items-center border-t border-[#ECEEF6] bg-white/95 px-1 py-1.5 backdrop-blur-md lg:hidden"
      >
        {[
          { id: 'overview' as NavGroupId, label: 'Overview', icon: Compass },
          { id: 'essentials-home' as NavGroupId, label: 'Housing', icon: Home },
          { id: 'food-retail' as NavGroupId, label: 'Food', icon: ShoppingBag },
          { id: 'transport-auto' as NavGroupId, label: 'Transport', icon: TrainFront },
          { id: 'parks-recs' as NavGroupId, label: 'Parks', icon: Trees },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeNav === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectNav(tab.id)}
              className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10.5px] font-semibold transition-colors ${
                isActive ? 'text-[#5B5CE6]' : 'text-[#8A8E9E]'
              }`}
            >
              <Icon className="h-[19px] w-[19px] shrink-0" />
              <span className="truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10.5px] font-semibold transition-colors ${
            activeNav === 'perth-mapper' ||
            activeNav === 'perth-news' ||
            activeNav === 'health-pets-gov'
              ? 'text-[#5B5CE6]'
              : 'text-[#8A8E9E] hover:text-[#5B5CE6]'
          }`}
        >
          <Menu className="h-[19px] w-[19px] shrink-0" />
          <span className="truncate max-w-full">More</span>
        </button>
      </nav>

      {/* Modals & Drawers */}
      <HelplinesModal open={helplinesOpen} onClose={() => setHelplinesOpen(false)} />
      <MobileMoreDrawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        activeNav={activeNav}
        activeSectionNumber={activeSectionNumber}
        quickFilter={quickFilter}
        onSelectNav={handleSelectNav}
        onToggleLocalFocus={handleToggleLocalFocus}
        onOpenHelplines={() => setHelplinesOpen(true)}
        onJumpToSection={handleJumpToSection}
      />
    </div>
  );
}
