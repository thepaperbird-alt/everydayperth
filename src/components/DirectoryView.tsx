import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  MapPin,
  Phone,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  getGoogleMapsUrl,
  GUIDE_SECTIONS,
  GuideSection,
  NavGroupId,
  ProviderItem,
  QuickFilterId,
} from '../data/perthGuideData';

interface DirectoryViewProps {
  activeNav: NavGroupId;
  activeSectionNumber: string | null;
  onSelectSection: (sectionNumber: string | null) => void;
  searchQuery: string;
  quickFilter: QuickFilterId;
  onResetFilters: () => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

const GROUP_TITLES: Record<string, { title: string; subtitle: string }> = {
  'essentials-home': {
    title: 'Essentials & Housing',
    subtitle: 'Banking, mobile & NBN, renting, second-hand goods, repairs, furniture and utilities.',
  },
  'food-retail': {
    title: 'Food & Retail',
    subtitle: 'Food delivery, groceries & Indian food, food streets near Fremantle, online retail and shopping malls.',
  },
  'parks-recs': {
    title: 'Parks & Recs',
    subtitle: "Children's playgrounds, forests, botanic parks, lakes, zoos, wildlife parks, amusements and sightseeing.",
  },
  'perth-news': {
    title: 'Perth News',
    subtitle: 'Local Perth newspapers, Fremantle community media, Fremantle Hospital updates and WA emergency alerts.',
  },
  'transport-auto': {
    title: 'Transport & Auto',
    subtitle: 'Transperth trains/buses/ferries, SmartRider, FuelWatch, used cars, PPSR and servicing.',
  },
  'health-pets-gov': {
    title: 'Health, Pets & Gov',
    subtitle: 'Healthcare, pharmacies, Labrador & pet care, government accounts and community.',
  },
  saved: {
    title: 'Saved Places',
    subtitle: 'Your bookmarked Perth shops, utilities, government portals and local services.',
  },
  'all-directories': {
    title: 'Complete Perth Directory',
    subtitle: 'Every Perth settlement, food, park, news and daily living directory in one place.',
  },
};

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  activeNav,
  activeSectionNumber,
  onSelectSection,
  searchQuery,
  quickFilter,
  onResetFilters,
  savedIds,
  onToggleSave,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (provider: ProviderItem) => {
    const valueToCopy = provider.phone ? provider.phone : provider.url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(valueToCopy).catch(() => {});
    }
    setCopiedId(provider.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === provider.id ? null : prev));
    }, 1600);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Determine candidate sections based on activeNav
  const candidateSections: GuideSection[] = GUIDE_SECTIONS.filter((sec) => {
    if (normalizedQuery) return true;
    if (activeNav === 'all-directories' || activeNav === 'saved' || activeNav === 'overview') {
      return true;
    }
    return sec.group === activeNav;
  });

  // Filter providers inside each section
  const filteredSections = candidateSections
    .filter((sec) => {
      if (normalizedQuery) return true;
      if (activeSectionNumber && activeNav !== 'saved') {
        return sec.number === activeSectionNumber;
      }
      return true;
    })
    .map((sec) => {
      const sectionMatchesQuery =
        normalizedQuery.length > 0 &&
        (sec.title.toLowerCase().includes(normalizedQuery) ||
          sec.subtitle.toLowerCase().includes(normalizedQuery) ||
          sec.number.includes(normalizedQuery) ||
          (sec.fieldNote?.toLowerCase().includes(normalizedQuery) ?? false));

      const matchedProviders = sec.providers.filter((p) => {
        if (activeNav === 'saved' && !savedIds.includes(p.id)) {
          return false;
        }
        if (quickFilter === 'fremantle' && !p.fremantleFocus) return false;
        if (quickFilter === 'maps' && !p.isMapsSearch) return false;
        if (quickFilter === 'gov' && !p.isGovOfficial) return false;

        if (!normalizedQuery) return true;
        if (sectionMatchesQuery) return true;

        return (
          p.name.toLowerCase().includes(normalizedQuery) ||
          p.description.toLowerCase().includes(normalizedQuery) ||
          p.displayLink.toLowerCase().includes(normalizedQuery) ||
          p.url.toLowerCase().includes(normalizedQuery)
        );
      });

      return {
        ...sec,
        providers: matchedProviders,
      };
    })
    .filter((sec) => sec.providers.length > 0);

  const totalMatchingProviders = filteredSections.reduce(
    (sum, s) => sum + s.providers.length,
    0
  );

  const groupMeta = normalizedQuery
    ? {
        title: `Search results for "${searchQuery.trim()}"`,
        subtitle: `${totalMatchingProviders} matching ${
          totalMatchingProviders === 1 ? 'provider' : 'providers'
        } across ${filteredSections.length} ${
          filteredSections.length === 1 ? 'section' : 'sections'
        }.`,
      }
    : GROUP_TITLES[activeNav] ?? GROUP_TITLES['all-directories'];

  const showSectionTabs =
    !normalizedQuery &&
    activeNav !== 'saved' &&
    candidateSections.length > 1;

  return (
    <div className="space-y-6">
      {/* Header summary */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-bold tracking-tight text-[#1E2029]">
            {groupMeta.title}
          </h2>
          <p className="mt-0.5 text-[13px] text-[#8A8E9E]">{groupMeta.subtitle}</p>
        </div>
        <div className="text-[12px] font-semibold text-[#8A8E9E] tabular-nums">
          {totalMatchingProviders} {totalMatchingProviders === 1 ? 'listing' : 'listings'}
        </div>
      </div>

      {/* Section selector tabs */}
      {showSectionTabs && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 thin-scrollbar">
          <button
            type="button"
            onClick={() => onSelectSection(null)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-[12px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
              activeSectionNumber === null
                ? 'bg-[#5B5CE6] text-white shadow-sm'
                : 'bg-[#F6F7FB] text-[#5D6175] hover:bg-[#EEF0FF] hover:text-[#1E2029]'
            }`}
          >
            All ({candidateSections.length})
          </button>
          {candidateSections.map((sec) => {
            const isSelected = activeSectionNumber === sec.number;
            return (
              <button
                key={sec.number}
                type="button"
                onClick={() => onSelectSection(sec.number)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-[12px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isSelected
                    ? 'bg-[#5B5CE6] text-white shadow-sm'
                    : 'bg-[#F6F7FB] text-[#5D6175] hover:bg-[#EEF0FF] hover:text-[#1E2029]'
                }`}
              >
                {sec.shortTitle}
              </button>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {filteredSections.length === 0 ? (
        <div className="rounded-2xl bg-[#F8F9FD] border border-[#ECEEF6] px-6 py-12 text-center">
          <p className="text-[15px] font-bold text-[#1E2029]">
            {activeNav === 'saved' && savedIds.length === 0
              ? 'No saved places yet'
              : 'No matching providers found'}
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-[13px] text-[#8A8E9E]">
            {activeNav === 'saved' && savedIds.length === 0
              ? 'Click the bookmark icon on any supermarket, utility, rental portal, or clinic to build your personal Perth quick-reference list.'
              : 'Try clearing your search term or switching back to the All filter to view all 156 providers.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#5B5CE6] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#4A4BD4] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{activeNav === 'saved' ? 'Browse All Directories' : 'Reset Filters'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredSections.map((section) => (
            <section key={section.number} className="space-y-3.5">
              {/* Section header */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F0F1F7] pb-2.5">
                <div>
                  <h3 className="text-[16px] font-bold text-[#1E2029] tracking-tight">
                    {section.title}
                  </h3>
                  <p className="text-[12px] text-[#8A8E9E] mt-0.5">{section.subtitle}</p>
                </div>
                <span className="text-[12px] font-semibold text-[#8A8E9E] tabular-nums">
                  {section.providers.length}{' '}
                  {section.providers.length === 1 ? 'service' : 'services'}
                </span>
              </div>

              {/* Section Field Note (clean subtle container, zero thick left stripe) */}
              {section.fieldNote && (
                <div className="flex items-start gap-3 rounded-2xl bg-[#F4F5FE] border border-[#E4E6FA] px-4 py-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#5B5CE6]/12 text-[#5B5CE6]">
                    <Info className="h-3.5 w-3.5" />
                  </span>
                  <div className="text-[12.5px] leading-relaxed text-[#383C52]">
                    <span className="font-bold text-[#1E2029]">
                      Field Note{section.fieldNoteTitle ? ` — ${section.fieldNoteTitle}` : ''}:{' '}
                    </span>
                    {section.fieldNote}
                  </div>
                </div>
              )}

              {/* Provider cards grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {section.providers.map((provider) => {
                  const isSaved = savedIds.includes(provider.id);
                  const isCopied = copiedId === provider.id;
                  const mapsUrl = getGoogleMapsUrl(provider);

                  const metaTags: string[] = [];
                  if (provider.fremantleFocus) metaTags.push('Fremantle focus');
                  if (provider.isMapsSearch) metaTags.push('Maps search');
                  if (provider.isGovOfficial) metaTags.push('Official gov');
                  if (provider.phone) metaTags.push('Direct call');

                  return (
                    <article
                      key={provider.id}
                      className="group flex flex-col justify-between rounded-2xl bg-[#F9FAFD] border border-[#EFF1F8] p-3.5 transition-all duration-150 hover:bg-white hover:border-[#DCDFF5] hover:shadow-[0_10px_24px_-14px_rgba(91,92,230,0.35)]"
                    >
                      <div className="flex items-start gap-3">
                        {/* Crisp monogram / map / phone tile */}
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[12px] font-bold text-white shadow-xs"
                          style={{ backgroundColor: provider.accentColor }}
                        >
                          {provider.isMapsSearch ? (
                            <MapPin className="h-4 w-4" />
                          ) : provider.phone ? (
                            <Phone className="h-4 w-4" />
                          ) : (
                            provider.shortCode
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <a
                              href={provider.url}
                              target={provider.phone ? undefined : '_blank'}
                              rel={provider.phone ? undefined : 'noopener noreferrer'}
                              className="text-[14px] font-bold leading-snug text-[#1E2029] hover:text-[#5B5CE6] transition-colors"
                            >
                              {provider.name}
                            </a>

                            <div className="flex items-center gap-1 shrink-0">
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Open ${provider.name} in Google Maps`}
                                aria-label={`Open ${provider.name} in Google Maps`}
                                className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E6E8F2] px-2 py-1 text-[11px] font-semibold text-[#5C6073] transition-colors hover:border-[#C8CBF2] hover:bg-[#EEF0FF] hover:text-[#5B5CE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] whitespace-nowrap"
                              >
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span>Map</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => onToggleSave(provider.id)}
                                title={isSaved ? 'Remove from Saved Places' : 'Save to Saved Places'}
                                aria-label={
                                  isSaved
                                    ? `Remove ${provider.name} from Saved Places`
                                    : `Save ${provider.name} to Saved Places`
                                }
                                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] whitespace-nowrap ${
                                  isSaved
                                    ? 'bg-[#5B5CE6] text-white'
                                    : 'bg-white border border-[#E6E8F2] text-[#5C6073] hover:border-[#C8CBF2] hover:text-[#1E2029]'
                                }`}
                              >
                                <Bookmark
                                  className={`h-3 w-3 shrink-0 ${isSaved ? 'fill-current' : ''}`}
                                />
                                <span>{isSaved ? 'Saved' : 'Save'}</span>
                              </button>
                            </div>
                          </div>

                          <p className="mt-1 text-[12.5px] leading-snug text-[#5C6073]">
                            {provider.description}
                          </p>

                          {metaTags.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#8A8E9E]">
                              {metaTags.map((tag, i) => (
                                <React.Fragment key={tag}>
                                  {i > 0 && <span aria-hidden="true">·</span>}
                                  <span>{tag}</span>
                                </React.Fragment>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer action row */}
                      <div className="mt-3 pt-2.5 border-t border-[#ECEEF6] flex items-center justify-between gap-2">
                        <span className="truncate text-[11.5px] font-medium text-[#7C8094]">
                          {provider.displayLink}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopy(provider)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] whitespace-nowrap ${
                              isCopied
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-white text-[#5C6073] border border-[#E6E8F2] hover:border-[#C8CBF2] hover:text-[#5B5CE6]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <a
                            href={provider.url}
                            target={provider.phone ? undefined : '_blank'}
                            rel={provider.phone ? undefined : 'noopener noreferrer'}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#EEF0FF] px-2.5 py-1 text-[11px] font-semibold text-[#5B5CE6] transition-colors hover:bg-[#5B5CE6] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] whitespace-nowrap"
                          >
                            <span>{provider.phone ? 'Call' : 'Open'}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
