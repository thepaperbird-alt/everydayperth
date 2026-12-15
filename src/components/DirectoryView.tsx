import React from 'react';
import {
  ArrowUpRight,
  Globe,
  Info,
  MapPin,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  getGoogleMapsUrl,
  GUIDE_SECTIONS,
  GuideSection,
  NavGroupId,
  QuickFilterId,
} from '../data/perthGuideData';
import { PerthMetroMapCard } from './PerthMetroMapCard';
import { PerthFareCalculator } from './PerthFareCalculator';

interface DirectoryViewProps {
  activeNav: NavGroupId;
  activeSectionNumber: string | null;
  onSelectSection: (sectionNumber: string | null) => void;
  searchQuery: string;
  quickFilter: QuickFilterId;
  onResetFilters: () => void;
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
    subtitle: 'Perth Fare Calculator (car hire, bus & train), Transperth Metro Map, SmartRider, FuelWatch and used cars.',
  },
  utilities: {
    title: 'Utilities',
    subtitle: 'Print shops, photocopying, photo studios, internet cafes, electronic stores & mobile outlets in Fremantle & nearby areas.',
  },
  'health-pets-gov': {
    title: 'Health, Pets & Gov',
    subtitle: 'Healthcare, pharmacies, Labrador & pet care, government accounts and community.',
  },
  'all-directories': {
    title: 'Complete Perth Directory',
    subtitle: 'Every Perth housing, food, park, news and daily living directory in one place.',
  },
};

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  activeNav,
  activeSectionNumber,
  onSelectSection,
  searchQuery,
  quickFilter,
  onResetFilters,
}) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Determine candidate sections based on activeNav
  const candidateSections: GuideSection[] = GUIDE_SECTIONS.filter((sec) => {
    if (normalizedQuery) return true;
    if (activeNav === 'all-directories' || activeNav === 'overview') {
      return true;
    }
    return sec.group === activeNav;
  });

  // Filter providers inside each section
  const filteredSections = candidateSections
    .filter((sec) => {
      if (normalizedQuery) return true;
      if (activeSectionNumber) {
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
    .filter(
      (sec) =>
        sec.providers.length > 0 ||
        (!normalizedQuery && (Boolean(sec.hasFareCalculator) || Boolean(sec.hasMetroMap)))
    );

  const totalMatchingProviders = filteredSections.reduce(
    (sum, s) => sum + s.providers.length,
    0
  );

  const groupMeta = normalizedQuery
    ? {
        title: `Search results for "${searchQuery.trim()}"`,
        subtitle: `${totalMatchingProviders} matching ${
          totalMatchingProviders === 1 ? 'listing' : 'listings'
        } across ${filteredSections.length} ${
          filteredSections.length === 1 ? 'section' : 'sections'
        }.`,
      }
    : GROUP_TITLES[activeNav] ?? GROUP_TITLES['all-directories'];

  const showSectionTabs = !normalizedQuery && candidateSections.length > 1;

  // Collect field notes for the bottom of the directory view
  const bottomFieldNotes = filteredSections.filter((sec) => Boolean(sec.fieldNote));

  return (
    <div className="space-y-4">
      {/* Compact category header so entries appear immediately near the top */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-[16px] sm:text-[17px] font-bold tracking-tight text-[#1E2029]">
            {groupMeta.title}
          </h2>
          <p className="text-[11.5px] text-[#8A8E9E] leading-snug">{groupMeta.subtitle}</p>
        </div>
        <div className="text-[11.5px] font-semibold text-[#8A8E9E] tabular-nums shrink-0">
          {totalMatchingProviders} {totalMatchingProviders === 1 ? 'listing' : 'listings'}
        </div>
      </div>

      {/* Compact section selector tabs */}
      {showSectionTabs && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 thin-scrollbar">
          <button
            type="button"
            onClick={() => onSelectSection(null)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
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
                className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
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
        <div className="rounded-2xl bg-[#F8F9FD] border border-[#ECEEF6] px-6 py-10 text-center">
          <p className="text-[14.5px] font-bold text-[#1E2029]">No matching places found</p>
          <p className="mx-auto mt-1 max-w-md text-[12.5px] text-[#8A8E9E]">
            Try clearing your search term or resetting filters to view all Perth listings.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl bg-[#5B5CE6] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#4A4BD4] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredSections.map((section) => (
            <section key={section.number} className="space-y-2.5">
              {/* Compact subheading */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F0F1F7] pb-1.5">
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-bold text-[#1E2029] tracking-tight">
                    {section.title}
                  </h3>
                  <p className="text-[11px] text-[#8A8E9E]">{section.subtitle}</p>
                </div>
                <span className="text-[11px] font-semibold text-[#8A8E9E] tabular-nums shrink-0">
                  {section.providers.length}{' '}
                  {section.providers.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              {/* Embedded interactive Perth Fare Calculator for the main Transport item */}
              {section.hasFareCalculator && <PerthFareCalculator />}

              {/* Embedded interactive Perth Train Network Map for the Metro Map subsection */}
              {section.hasMetroMap && <PerthMetroMapCard />}

              {/* Clean provider thumbnails with Website & Maps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {section.providers.map((provider) => {
                  const mapsUrl = getGoogleMapsUrl(provider);

                  return (
                    <article
                      key={provider.id}
                      className="group flex flex-col justify-between rounded-2xl bg-[#F9FAFD] border border-[#EFF1F8] p-3 transition-all duration-150 hover:bg-white hover:border-[#DCDFF5] hover:shadow-[0_10px_24px_-14px_rgba(91,92,230,0.35)]"
                    >
                      <div className="flex items-start gap-2.5">
                        {/* Film-graded editorial monogram / map / phone tile */}
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#344270] via-[#4C5C8E] to-[#7D6652] shadow-xs">
                          <div
                            aria-hidden="true"
                            className="poster-film-grain pointer-events-none absolute inset-0"
                          />
                          <svg
                            viewBox="0 0 40 40"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full text-[#BFD2FF]/80"
                          >
                            <ellipse
                              cx="20"
                              cy="20"
                              rx="16.5"
                              ry="11.5"
                              fill="rgba(24, 31, 56, 0.26)"
                              stroke="currentColor"
                              strokeWidth="1.1"
                            />
                          </svg>
                          <span className="font-poster relative z-10 text-[11px] uppercase tracking-[-0.02em] text-[#DCE7FF] drop-shadow-[0_1px_4px_rgba(14,18,36,0.65)]">
                            {provider.isMapsSearch ? (
                              <MapPin className="h-4 w-4" />
                            ) : provider.phone ? (
                              <Phone className="h-4 w-4" />
                            ) : (
                              provider.shortCode
                            )}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <a
                            href={provider.url}
                            target={provider.phone ? undefined : '_blank'}
                            rel={provider.phone ? undefined : 'noopener noreferrer'}
                            className="block text-[13.5px] font-bold leading-snug text-[#1E2029] hover:text-[#5B5CE6] transition-colors"
                          >
                            {provider.name}
                          </a>

                          <p className="mt-0.5 text-[12px] leading-snug text-[#5C6073]">
                            {provider.description}
                          </p>
                        </div>
                      </div>

                      {/* Thumbnail footer: Website & Maps only */}
                      <div className="mt-2.5 pt-2 border-t border-[#ECEEF6] flex items-center justify-between gap-2">
                        <a
                          href={provider.url}
                          target={provider.phone ? undefined : '_blank'}
                          rel={provider.phone ? undefined : 'noopener noreferrer'}
                          className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-semibold text-[#5B5CE6] hover:text-[#4A4BD4] transition-colors"
                        >
                          {provider.phone ? (
                            <Phone className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Globe className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="truncate">
                            {provider.phone ? `Call ${provider.phone}` : provider.displayLink}
                          </span>
                          <ArrowUpRight className="h-3 w-3 shrink-0" />
                        </a>

                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Open ${provider.name} in Google Maps`}
                          aria-label={`Open ${provider.name} in Google Maps`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#EEF0FF] px-2.5 py-1 text-[11px] font-semibold text-[#5B5CE6] transition-colors hover:bg-[#5B5CE6] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] whitespace-nowrap"
                        >
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span>Maps</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}

          {/* All Field Notes grouped cleanly at the bottom */}
          {bottomFieldNotes.length > 0 && (
            <section className="pt-3 border-t border-[#ECEEF6] space-y-2.5">
              <h3 className="text-[13px] font-bold text-[#1E2029] tracking-tight">
                Field Notes
              </h3>
              <div className="space-y-2">
                {bottomFieldNotes.map((section) => (
                  <div
                    key={`note-${section.number}`}
                    className="flex items-start gap-2.5 rounded-2xl bg-[#F4F5FE] border border-[#E4E6FA] px-3.5 py-2.5"
                  >
                    <span className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg bg-[#5B5CE6]/12 text-[#5B5CE6]">
                      <Info className="h-3.5 w-3.5" />
                    </span>
                    <div className="text-[12px] leading-relaxed text-[#383C52]">
                      <span className="font-bold text-[#1E2029]">
                        {section.fieldNoteTitle || section.shortTitle}:{' '}
                      </span>
                      {section.fieldNote}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
