import React from 'react';
import {
  ArrowUpRight,
  Check,
  Compass,
  FolderOpen,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import {
  CHECKLIST_ITEMS,
  GUIDE_DISCLAIMER,
  GUIDE_SECTIONS,
  LOCAL_SETTLEMENT_PRIORITY,
  NavGroupId,
  SETTLEMENT_TIP,
  USEFUL_LOCAL_DIRECTORIES,
} from '../data/perthGuideData';

interface ChecklistViewProps {
  completedIds: string[];
  onToggleTask: (id: string) => void;
  onResetChecklist: () => void;
  onJumpToSection: (group: NavGroupId, sectionNumber?: string) => void;
}

const PHASES: Array<{
  id: 'before-arrival' | 'first-week' | 'first-month';
  title: string;
  milestoneTag: string;
  description: string;
}> = [
  {
    id: 'before-arrival',
    title: 'Before or immediately after arrival',
    milestoneTag: 'Day 1 milestone',
    description: 'Core communications, banking, tax eligibility and visa health cover.',
  },
  {
    id: 'first-week',
    title: 'First week',
    milestoneTag: 'Week 1 milestone',
    description: 'Secure your Fremantle rental, connect utilities and map daily neighbourhood essentials.',
  },
  {
    id: 'first-month',
    title: 'First month',
    milestoneTag: 'Month 1 milestone',
    description: 'Government portals, WA driving rules, local vet & dog registration and cost comparisons.',
  },
];

export const ChecklistView: React.FC<ChecklistViewProps> = ({
  completedIds,
  onToggleTask,
  onResetChecklist,
  onJumpToSection,
}) => {
  const totalCount = CHECKLIST_ITEMS.length;
  const completedCount = completedIds.length;
  const pct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-6">
      {/* Header & progress summary */}
      <div className="rounded-2xl bg-[#F7F8FD] border border-[#ECEEF6] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold text-[#5B5CE6]">
              Personal Settlement Tracker
            </p>
            <h2 className="mt-1 text-[20px] font-bold tracking-tight text-[#1E2029]">
              MY CHECKLIST
            </h2>
            <p className="mt-1 text-[13px] text-[#6E7287]">
              First-month setup checklist — a sensible order for organising the essentials after arrival in Perth. Progress saves automatically on this device.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right tabular-nums">
              <div className="text-[22px] font-extrabold text-[#5B5CE6] leading-none">
                {pct}%
              </div>
              <div className="mt-1 text-[11.5px] font-semibold text-[#8A8E9E]">
                {completedCount} of {totalCount} done
              </div>
            </div>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetChecklist}
                title="Reset checklist progress"
                className="inline-flex items-center gap-1 rounded-xl border border-[#E2E4F0] bg-white px-3 py-2 text-[12px] font-semibold text-[#5C6073] hover:text-[#1E2029] hover:border-[#C5C8E8] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#E5E7F5]">
          <div
            className="h-full rounded-full bg-[#5B5CE6] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Local Settlement Priority Callout */}
      <div className="rounded-2xl bg-[#EEF0FF] border border-[#DCE0FA] p-4 flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#5B5CE6] text-white">
          <MapPin className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-[13px] font-bold text-[#1E2029]">
            Local Settlement Priority — Fremantle Area
          </h3>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#383C52]">
            {LOCAL_SETTLEMENT_PRIORITY}
          </p>
        </div>
      </div>

      {/* 3 Phases */}
      <div className="space-y-5">
        {PHASES.map((phase) => {
          const items = CHECKLIST_ITEMS.filter((item) => item.phase === phase.id);
          const doneInPhase = items.filter((item) => completedIds.includes(item.id)).length;

          return (
            <section
              key={phase.id}
              className="rounded-2xl bg-white border border-[#ECEEF6] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#F2F3F9]">
                <div>
                  <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#5B5CE6]">
                    <span>{phase.milestoneTag}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-[#8A8E9E]">
                      {doneInPhase}/{items.length} completed
                    </span>
                  </div>
                  <h3 className="mt-0.5 text-[16px] font-bold text-[#1E2029]">
                    {phase.title}
                  </h3>
                  <p className="text-[12px] text-[#8A8E9E] mt-0.5">{phase.description}</p>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {items.map((item) => {
                  const checked = completedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                        checked ? 'bg-[#F8F9FD]' : 'bg-[#F9FAFD] hover:bg-[#F3F4FC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleTask(item.id)}
                        className="flex flex-1 items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] rounded-lg"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            checked
                              ? 'border-[#5B5CE6] bg-[#5B5CE6] text-white'
                              : 'border-[#C9CEE0] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                        <span
                          className={`text-[13.5px] leading-snug ${
                            checked
                              ? 'text-[#8A8E9E] line-through'
                              : 'font-medium text-[#1E2029]'
                          }`}
                        >
                          {item.text}
                        </span>
                      </button>

                      {item.relatedGroup && item.relatedSection && (
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToSection(item.relatedGroup!, item.relatedSection)
                          }
                          className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white border border-[#E6E8F2] px-2.5 py-1 text-[11px] font-semibold text-[#5B5CE6] hover:bg-[#EEF0FF] transition-colors whitespace-nowrap"
                        >
                          <FolderOpen className="h-3 w-3" />
                          <span>
                            {GUIDE_SECTIONS.find((s) => s.number === item.relatedSection)
                              ?.shortTitle ?? 'View Guide'}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Useful Local Directories from Page 20 */}
      <section className="rounded-2xl bg-[#F9FAFD] border border-[#ECEEF6] p-5">
        <div className="flex items-center gap-2 mb-3">
          <Compass className="h-4 w-4 text-[#5B5CE6]" />
          <h3 className="text-[15px] font-bold text-[#1E2029]">
            Useful Local Directories
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {USEFUL_LOCAL_DIRECTORIES.map((dir) => (
            <a
              key={dir.id}
              href={dir.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-2 rounded-xl bg-white border border-[#ECEEF6] px-3.5 py-2.5 transition-all hover:border-[#C7CAF2] hover:shadow-xs"
            >
              <div className="min-w-0">
                <div className="truncate text-[13px] font-bold text-[#1E2029] group-hover:text-[#5B5CE6]">
                  {dir.name}
                </div>
                <div className="text-[11px] text-[#8A8E9E]">{dir.region}</div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8A8E9E] group-hover:text-[#5B5CE6]" />
            </a>
          ))}
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#ECEEF6] space-y-1.5 text-[12px] text-[#6E7287]">
          <p>
            <span className="font-bold text-[#1E2029]">Settlement Tip: </span>
            {SETTLEMENT_TIP}
          </p>
          <p className="text-[11.5px] text-[#8A8E9E]">{GUIDE_DISCLAIMER}</p>
        </div>
      </section>
    </div>
  );
};
