import React, { useState } from 'react';
import {
  ArrowUpRight,
  Fuel,
  MapPin,
  ShoppingBasket,
  Stethoscope,
  TrainFront,
  Lightbulb,
  SlidersHorizontal,
} from 'lucide-react';
import {
  GUIDE_SECTIONS,
  NavGroupId,
  QuickFilterId,
} from '../data/perthGuideData';

interface RightUtilitySidebarProps {
  activeNav: NavGroupId;
  activeSectionNumber: string | null;
  quickFilter: QuickFilterId;
  onToggleLocalFocus: () => void;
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
  onJumpToSection,
}) => {
  const [selectedTool, setSelectedTool] = useState<QuickToolId | null>('transit');
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  // Contextual Field Notes placed at the bottom of the utility panel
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
      activeNav === 'utilities' ||
      activeNav === 'health-pets-gov'
    ) {
      return sectionsWithNotes.filter((s) => s.group === activeNav).slice(0, 3);
    }
    const priorityNumbers = ['07', '12', '09'];
    return priorityNumbers
      .map((num) => sectionsWithNotes.find((s) => s.number === num))
      .filter((s): s is (typeof sectionsWithNotes)[number] => Boolean(s));
  })();

  const isLocalFocusOn = quickFilter === 'fremantle';

  return (
    <div className="flex flex-col gap-6">
      {/* Header Location Pill */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5B5CE6] to-[#8385F7] text-white shadow-sm">
            <MapPin className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13.5px] font-bold text-[#1E2029]">Perth, WA</div>
            <div className="truncate text-[11px] font-medium text-[#8A8E9E]">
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

      {/* Quick Daily Tools */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[13.5px] font-bold text-[#1E2029]">Quick Daily Tools</h3>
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
                className={`group flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2.5 py-3 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isSelected
                    ? 'bg-[#5B5CE6] text-white shadow-[0_10px_20px_-8px_rgba(91,92,230,0.6)]'
                    : 'bg-[#EEF0FF] text-[#4C4EC9] hover:bg-[#E3E6FF]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>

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

      {/* Field Notes at the bottom */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[13.5px] font-bold text-[#1E2029]">Field Notes</h3>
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
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#5B5CE6]">
                    <Lightbulb className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-bold text-[#1E2029]">
                      {sec.fieldNoteTitle || sec.shortTitle}
                    </div>
                    <div className="text-[10.5px] text-[#8A8E9E]">
                      {sec.shortTitle}
                    </div>
                  </div>
                </button>

                <p
                  className={`mt-2 text-[11.5px] leading-relaxed text-[#575B6E] ${
                    isExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {sec.fieldNote}
                </p>

                {isExpanded && (
                  <button
                    type="button"
                    onClick={() => onJumpToSection(sec.group, sec.number)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B5CE6] hover:text-[#4A4BD4]"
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
    </div>
  );
};
