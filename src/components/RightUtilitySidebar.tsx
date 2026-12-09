import React, { useState } from 'react';
import {
  ArrowUpRight,
  Fuel,
  MapPin,
  Plus,
  ShoppingBasket,
  Stethoscope,
  TrainFront,
  Lightbulb,
  SlidersHorizontal,
  PawPrint,
} from 'lucide-react';
import {
  ALL_PROVIDERS,
  GUIDE_SECTIONS,
  NavGroupId,
  ProviderItem,
  QuickFilterId,
} from '../data/perthGuideData';

interface RightUtilitySidebarProps {
  activeNav: NavGroupId;
  activeSectionNumber: string | null;
  quickFilter: QuickFilterId;
  onToggleLocalFocus: () => void;
  pinnedIds: string[];
  onOpenPinModal: () => void;
  onJumpToSection: (group: NavGroupId, sectionNumber?: string) => void;
}

type QuickToolId = 'transit' | 'indian-groceries' | 'fuel' | 'gp-pharmacy';

interface QuickToolAction {
  label: string;
  sublabel: string;
  url: string;
}

const QUICK_TOOL_LINKS: Record<QuickToolId, QuickToolAction[]> = {
  transit: [
    {
      label: 'Transperth Planner',
      sublabel: 'transperth.wa.gov.au',
      url: 'https://www.transperth.wa.gov.au',
    },
    {
      label: 'SmartRider Card & Fares',
      sublabel: 'Public transport fares',
      url: 'https://www.transperth.wa.gov.au/smartrider',
    },
  ],
  'indian-groceries': [
    {
      label: 'Indian Groceries Map',
      sublabel: 'Google Maps · Perth',
      url: 'https://www.google.com/maps/search/?api=1&query=Indian+grocery+stores+Perth',
    },
    {
      label: 'MCQ Supermarket',
      sublabel: 'mcqsupermarket.com.au',
      url: 'https://mcqsupermarket.com.au',
    },
  ],
  fuel: [
    {
      label: 'FuelWatch WA',
      sublabel: 'fuelwatch.wa.gov.au',
      url: 'https://www.fuelwatch.wa.gov.au',
    },
    {
      label: 'Main Roads WA',
      sublabel: 'Traffic & road alerts',
      url: 'https://www.mainroads.wa.gov.au',
    },
  ],
  'gp-pharmacy': [
    {
      label: 'HotDoc GP Booking',
      sublabel: 'hotdoc.com.au',
      url: 'https://www.hotdoc.com.au',
    },
    {
      label: 'Chemist Warehouse',
      sublabel: 'chemistwarehouse.com.au',
      url: 'https://www.chemistwarehouse.com.au',
    },
  ],
};

export const RightUtilitySidebar: React.FC<RightUtilitySidebarProps> = ({
  activeNav,
  activeSectionNumber,
  quickFilter,
  onToggleLocalFocus,
  pinnedIds,
  onOpenPinModal,
  onJumpToSection,
}) => {
  const [selectedTool, setSelectedTool] = useState<QuickToolId | null>('transit');
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  const pinnedProviders: ProviderItem[] = pinnedIds
    .map((id) => ALL_PROVIDERS.find((p) => p.id === id))
    .filter((p): p is ProviderItem => Boolean(p));

  // Contextual Field Notes based on current active section or nav group
  const contextualNotes = (() => {
    const sectionsWithNotes = GUIDE_SECTIONS.filter((s) => Boolean(s.fieldNote));
    if (activeSectionNumber) {
      const exact = sectionsWithNotes.find((s) => s.number === activeSectionNumber);
      const peers = sectionsWithNotes.filter(
        (s) => s.number !== activeSectionNumber && s.group === exact?.group
      );
      if (exact) return [exact, ...peers].slice(0, 3);
    }
    if (
      activeNav === 'essentials-home' ||
      activeNav === 'food-retail' ||
      activeNav === 'parks-recs' ||
      activeNav === 'perth-news' ||
      activeNav === 'transport-auto' ||
      activeNav === 'health-pets-gov'
    ) {
      return sectionsWithNotes.filter((s) => s.group === activeNav).slice(0, 3);
    }
    // Overview / Checklist / Saved: show top 3 high-impact Perth settlement notes
    const priorityNumbers = ['07', '12', '09'];
    return priorityNumbers
      .map((num) => sectionsWithNotes.find((s) => s.number === num))
      .filter((s): s is (typeof sectionsWithNotes)[number] => Boolean(s));
  })();

  const isLocalFocusOn = quickFilter === 'fremantle';

  return (
    <div className="flex flex-col gap-6">
      {/* Header Profile / Location Pill matching Tourvisto top-right profile */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5B5CE6] to-[#8385F7] text-white shadow-sm">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-bold text-[#1E2029]">Perth, WA</div>
            <div className="truncate text-[11.5px] font-medium text-[#8A8E9E]">
              Fremantle · Southern Suburbs
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleLocalFocus}
          title="Toggle Fremantle local focus filter"
          className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] whitespace-nowrap ${
            isLocalFocusOn
              ? 'bg-[#5B5CE6] text-white shadow-xs'
              : 'bg-[#F6F7FB] text-[#5D6175] hover:bg-[#EEF0FF] hover:text-[#5B5CE6]'
          }`}
        >
          <SlidersHorizontal className="h-3 w-3" />
          <span>Local</span>
        </button>
      </div>

      {/* Quick Transport & Daily Tools (2x2 Icon Grid matching "Transportation") */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-[#1E2029]">Quick Daily Tools</h3>
          <span className="text-[11px] font-medium text-[#8A8E9E]">1-tap access</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { id: 'transit' as QuickToolId, label: 'Train & Bus', icon: TrainFront },
            {
              id: 'indian-groceries' as QuickToolId,
              label: 'Indian Groceries',
              icon: ShoppingBasket,
            },
            { id: 'fuel' as QuickToolId, label: 'Fuel Prices', icon: Fuel },
            { id: 'gp-pharmacy' as QuickToolId, label: 'GP & Pharmacy', icon: Stethoscope },
          ].map((tool) => {
            const Icon = tool.icon;
            const isSelected = selectedTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() =>
                  setSelectedTool((prev) => (prev === tool.id ? null : tool.id))
                }
                className={`group flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2.5 py-3.5 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isSelected
                    ? 'bg-[#5B5CE6] text-white shadow-[0_10px_20px_-8px_rgba(91,92,230,0.6)]'
                    : 'bg-[#EEF0FF] text-[#4C4EC9] hover:bg-[#E3E6FF]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11.5px] font-semibold leading-tight whitespace-nowrap">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Instant 1-click links for selected tool */}
        {selectedTool && (
          <div className="mt-2.5 space-y-1.5 rounded-2xl bg-[#F7F8FD] border border-[#ECEEF7] p-2.5">
            {QUICK_TOOL_LINKS[selectedTool].map((action) => (
              <a
                key={action.label}
                href={action.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-left transition-colors hover:bg-[#EEF0FF]/70"
              >
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-bold text-[#1E2029] group-hover:text-[#5B5CE6]">
                    {action.label}
                  </div>
                  <div className="truncate text-[10.5px] text-[#8A8E9E]">{action.sublabel}</div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5B5CE6]" />
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Pinned / Saved Shortcuts (Avatar/Badge Row matching "Friends") */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-[#1E2029]">Pinned Shortcuts</h3>
          <span className="text-[11px] font-semibold text-[#8A8E9E] tabular-nums">
            {pinnedProviders.length} pinned
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pinnedProviders.map((provider) => (
            <a
              key={provider.id}
              href={provider.url}
              target={provider.phone ? undefined : '_blank'}
              rel={provider.phone ? undefined : 'noopener noreferrer'}
              title={`${provider.name} — ${provider.displayLink}`}
              className="group relative flex h-10 w-10 items-center justify-center rounded-full text-[11px] font-bold text-white ring-2 ring-white shadow-xs transition-transform duration-150 hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
              style={{ backgroundColor: provider.accentColor }}
            >
              {provider.shortCode}
            </a>
          ))}

          <button
            type="button"
            onClick={onOpenPinModal}
            title="Pin or unpin providers"
            aria-label="Manage pinned shortcuts"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5B5CE6] text-white shadow-[0_6px_14px_-4px_rgba(91,92,230,0.75)] transition-transform duration-150 hover:bg-[#4A4BD4] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {pinnedProviders.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-[#8A8E9E]">
            {pinnedProviders.slice(0, 6).map((p, idx) => (
              <React.Fragment key={p.id}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{p.name}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </section>

      {/* Field Notes & Pro-Tips Stack (Clean white pill cards matching "Integrations") */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-[#1E2029]">Field Notes</h3>
          <span className="text-[11px] font-medium text-[#8A8E9E]">Local tips</span>
        </div>

        <div className="space-y-2.5">
          {contextualNotes.map((sec) => {
            const isExpanded = expandedNoteId === sec.number;
            return (
              <div
                key={sec.number}
                className="rounded-2xl bg-white border border-[#ECEEF6] p-3 shadow-[0_4px_14px_-8px_rgba(30,32,41,0.12)] transition-all hover:border-[#D4D7F4]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedNoteId((prev) => (prev === sec.number ? null : sec.number))
                  }
                  className="flex w-full items-center gap-2.5 text-left"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#5B5CE6]">
                    <Lightbulb className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-bold text-[#1E2029]">
                      {sec.fieldNoteTitle || sec.shortTitle}
                    </div>
                    <div className="text-[11px] text-[#8A8E9E]">
                      {sec.shortTitle}
                    </div>
                  </div>
                </button>

                <p
                  className={`mt-2 text-[12px] leading-relaxed text-[#575B6E] ${
                    isExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {sec.fieldNote}
                </p>

                {isExpanded && (
                  <button
                    type="button"
                    onClick={() => onJumpToSection(sec.group, sec.number)}
                    className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#5B5CE6] hover:text-[#4A4BD4]"
                  >
                    <span>Open {sec.shortTitle}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Fremantle Rental & Pet Target Card (Purple Gradient Card matching "My Cards") */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-[#1E2029]">Fremantle Target</h3>
          <span className="text-[11px] font-medium text-[#8A8E9E]">Rentals &amp; Pets</span>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4D4EDB] via-[#5F5CEB] to-[#7C6AF4] p-4 text-white shadow-[0_16px_30px_-12px_rgba(85,88,227,0.65)]">
          {/* Subtle decorative circular rings matching Tourvisto card sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 right-6 h-24 w-24 rounded-full bg-white/8"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between text-[11px] font-medium text-white/80">
              <span>Rental Budget Target</span>
              <PawPrint className="h-4 w-4 text-white/90" />
            </div>

            <div className="mt-1 text-[22px] font-extrabold tracking-tight tabular-nums">
              Up to $600
              <span className="text-[13px] font-semibold text-white/80">/wk</span>
            </div>

            <div className="mt-2.5 space-y-1 text-[11.5px] font-medium text-white/90">
              <div>2 Bed · House / Villa / Duplex</div>
              <div className="text-white/80">
                Labrador-Friendly · Near Fremantle Hospital
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <a
                href="https://reiwa.com.au"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/18 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/28 whitespace-nowrap"
              >
                <span>REIWA</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://www.realestate.com.au"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/18 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/28 whitespace-nowrap"
              >
                <span>realestate</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://www.fremantle.wa.gov.au"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#4D4EDB] transition-colors hover:bg-white/90 whitespace-nowrap"
              >
                <span>Dog Rego</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
