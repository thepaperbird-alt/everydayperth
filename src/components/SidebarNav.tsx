import React from 'react';
import {
  Bookmark,
  CheckSquare,
  Compass,
  HeartPulse,
  Home,
  Newspaper,
  PhoneCall,
  ShoppingBag,
  TrainFront,
  Trees,
} from 'lucide-react';
import { NavGroupId } from '../data/perthGuideData';
import { BrandLogo } from './BrandLogo';

interface SidebarNavProps {
  activeNav: NavGroupId;
  onSelectNav: (nav: NavGroupId) => void;
  savedCount: number;
  checklistDone: number;
  checklistTotal: number;
  onOpenHelplines: () => void;
}

const NAV_ITEMS: Array<{
  id: NavGroupId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'essentials-home', label: 'Essentials & Housing', icon: Home },
  { id: 'food-retail', label: 'Food & Retail', icon: ShoppingBag },
  { id: 'parks-recs', label: 'Parks & Recs', icon: Trees },
  { id: 'perth-news', label: 'Perth News', icon: Newspaper },
  { id: 'transport-auto', label: 'Transport & Auto', icon: TrainFront },
  { id: 'health-pets-gov', label: 'Health, Pets & Gov', icon: HeartPulse },
  { id: 'checklist', label: 'MY CHECKLIST', icon: CheckSquare },
  { id: 'saved', label: 'Saved Places', icon: Bookmark },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeNav,
  onSelectNav,
  savedCount,
  checklistDone,
  checklistTotal,
  onOpenHelplines,
}) => {
  return (
    <aside className="hidden lg:flex w-[228px] shrink-0 flex-col justify-between border-r border-[#F0F1F7] bg-white px-5 py-7">
      <div>
        <div className="px-1 mb-8">
          <BrandLogo onClick={() => onSelectNav('overview')} />
        </div>

        <nav aria-label="Primary sections" className="space-y-1.5">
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
                className={`group flex w-full items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isActive
                    ? 'bg-[#5B5CE6] text-white shadow-[0_10px_22px_-8px_rgba(91,92,230,0.65)]'
                    : 'text-[#7C8094] hover:bg-[#F6F7FB] hover:text-[#1E2029]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? 'bg-white/18 text-white'
                        : 'bg-[#F4F5FB] text-[#5B5CE6] group-hover:bg-[#EEF0FF]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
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
      </div>

      {/* Bottom illustrated helplines card matching Tourvisto bottom-left card */}
      <div className="mt-8 rounded-2xl bg-[#F6F7FC] p-4 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center">
          <svg
            width="64"
            height="64"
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

        <p className="text-[12px] font-medium leading-snug text-[#6E7287]">
          Need WA urgent help or{' '}
          <span className="font-bold text-[#5B5CE6]">24h health</span> advice?
        </p>

        <button
          type="button"
          onClick={onOpenHelplines}
          className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5B5CE6] px-3 py-2.5 text-[12px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(91,92,230,0.65)] transition-all duration-150 hover:bg-[#4A4BD4] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2 whitespace-nowrap"
        >
          <PhoneCall className="h-3.5 w-3.5 shrink-0" />
          <span>Emergency &amp; Helplines</span>
        </button>
      </div>
    </aside>
  );
};
