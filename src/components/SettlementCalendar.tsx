import React, { useState } from 'react';
import { ChevronRight, Check, Calendar as CalendarIcon } from 'lucide-react';
import { CHECKLIST_ITEMS, ChecklistItem } from '../data/perthGuideData';

interface SettlementCalendarProps {
  completedIds: string[];
  onToggleTask: (id: string) => void;
  onOpenFullChecklist: () => void;
}

type PhaseFilter = 'before-arrival' | 'first-week' | 'first-month';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const PHASE_OPTIONS: Array<{
  id: PhaseFilter;
  label: string;
  shortLabel: string;
  milestoneDay: number;
}> = [
  { id: 'before-arrival', label: 'Day 1 · Arrival', shortLabel: 'Arrival', milestoneDay: 1 },
  { id: 'first-week', label: 'Day 7 · First Week', shortLabel: 'Week 1', milestoneDay: 7 },
  { id: 'first-month', label: 'Day 28 · Month 1', shortLabel: 'Month 1', milestoneDay: 28 },
];

// Clean 30-day Month 1 settlement grid (Day 1 starts on Thursday, matching screenshot's visual rhythm)
const CALENDAR_CELLS: Array<number | null> = [
  null, null, null, 1, 2, 3, 4,
  5, 6, 7, 8, 9, 10, 11,
  12, 13, 14, 15, 16, 17, 18,
  19, 20, 21, 22, 23, 24, 25,
  26, 27, 28, 29, 30, null, null,
];

export const SettlementCalendar: React.FC<SettlementCalendarProps> = ({
  completedIds,
  onToggleTask,
  onOpenFullChecklist,
}) => {
  const [selectedPhase, setSelectedPhase] = useState<PhaseFilter>('first-week');

  const completedCount = completedIds.length;
  const totalCount = CHECKLIST_ITEMS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const visibleTasks: ChecklistItem[] = CHECKLIST_ITEMS.filter(
    (item) => item.phase === selectedPhase
  );

  const handleDayClick = (day: number) => {
    if (day <= 3) {
      setSelectedPhase('before-arrival');
    } else if (day <= 14) {
      setSelectedPhase('first-week');
    } else {
      setSelectedPhase('first-month');
    }
  };

  return (
    <section className="flex flex-col">
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-bold text-[#1E2029] tracking-tight">
          Settlement Milestones
        </h2>
        <div className="relative">
          <select
            aria-label="Select settlement milestone phase"
            value={selectedPhase}
            onChange={(e) => setSelectedPhase(e.target.value as PhaseFilter)}
            className="appearance-none rounded-xl bg-[#F6F7FB] pl-3 pr-7 py-1.5 text-[12px] font-semibold text-[#4D5166] transition-colors hover:bg-[#EEF0FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] cursor-pointer"
          >
            {PHASE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          <CalendarIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A8E9E]" />
        </div>
      </div>

      {/* Calendar surface matching Tourvisto "Available Dates" */}
      <div className="rounded-2xl bg-[#F9FAFD] p-4 border border-[#F0F1F7]">
        <div className="grid grid-cols-7 gap-y-1 text-center mb-2">
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="text-[11px] font-semibold text-[#8A8E9E]"
            >
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1.5 text-center tabular-nums">
          {CALENDAR_CELLS.map((day, idx) => {
            if (day === null) {
              return <span key={`empty-${idx}`} className="h-8" />;
            }

            const isDay1 = day === 1;
            const isDay7 = day === 7;
            const isDay28 = day === 28;
            const isMilestone = isDay1 || isDay7 || isDay28;

            const isActiveMilestone =
              (selectedPhase === 'before-arrival' && isDay1) ||
              (selectedPhase === 'first-week' && isDay7) ||
              (selectedPhase === 'first-month' && isDay28);

            const isInActiveRange =
              (selectedPhase === 'before-arrival' && day >= 1 && day <= 3) ||
              (selectedPhase === 'first-week' && day >= 1 && day <= 7) ||
              (selectedPhase === 'first-month' && day >= 22 && day <= 28);

            return (
              <button
                key={day}
                type="button"
                onClick={() => handleDayClick(day)}
                title={
                  isDay1
                    ? 'Day 1: Arrival Essentials'
                    : isDay7
                    ? 'Day 7: First Week Setup'
                    : isDay28
                    ? 'Day 28: First Month Goals'
                    : `Day ${day} of settlement`
                }
                className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isActiveMilestone
                    ? 'bg-[#5B5CE6] text-white shadow-[0_6px_14px_-4px_rgba(91,92,230,0.75)] scale-105'
                    : isMilestone
                    ? 'bg-[#5B5CE6]/15 text-[#5B5CE6] hover:bg-[#5B5CE6]/25'
                    : isInActiveRange
                    ? 'bg-[#EEF0FF] text-[#4345A8]'
                    : 'text-[#34384C] hover:bg-white'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Milestone legend & progress bar */}
        <div className="mt-3.5 pt-3 border-t border-[#ECEEF6]">
          <div className="flex items-center justify-between text-[12px] mb-1.5">
            <span className="font-semibold text-[#1E2029]">
              First-Month Setup Progress
            </span>
            <span className="font-bold text-[#5B5CE6] tabular-nums">
              {completedCount}/{totalCount} ({progressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E8F6]">
            <div
              className="h-full rounded-full bg-[#5B5CE6] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Interactive quick tasks for the selected calendar phase */}
          <div className="mt-3 space-y-1.5">
            {visibleTasks.map((task) => {
              const checked = completedIds.includes(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="group flex w-full items-start gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6]"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      checked
                        ? 'border-[#5B5CE6] bg-[#5B5CE6] text-white'
                        : 'border-[#CFD3E3] bg-white group-hover:border-[#5B5CE6]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-[12px] leading-snug ${
                      checked
                        ? 'text-[#8A8E9E] line-through'
                        : 'text-[#2D3040] font-medium'
                    }`}
                  >
                    {task.text}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenFullChecklist}
            className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#5B5CE6] hover:text-[#4A4BD4] transition-colors"
          >
            <span>Open full Section 18 checklist</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
