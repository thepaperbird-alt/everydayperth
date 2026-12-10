import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  MapPin,
  ShoppingBag,
  Trees,
  Utensils,
  X,
} from 'lucide-react';
import { PERTH_MAP_AREAS, PerthMapArea } from '../data/perthMapperData';

function buildMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const PerthMapperView: React.FC = () => {
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [hoveredAreaId, setHoveredAreaId] = useState<string | null>(null);

  const selectedIndex = selectedAreaId
    ? PERTH_MAP_AREAS.findIndex((a) => a.id === selectedAreaId)
    : -1;
  const selectedArea: PerthMapArea | null =
    selectedIndex >= 0 ? PERTH_MAP_AREAS[selectedIndex] : null;

  useEffect(() => {
    if (!selectedArea) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAreaId(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedArea]);

  const goToAdjacentArea = (direction: -1 | 1) => {
    if (selectedIndex < 0) return;
    const nextIdx =
      (selectedIndex + direction + PERTH_MAP_AREAS.length) % PERTH_MAP_AREAS.length;
    setSelectedAreaId(PERTH_MAP_AREAS[nextIdx].id);
  };

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-[16px] sm:text-[17px] font-bold tracking-tight text-[#1E2029]">
            Perth Mapper
          </h2>
          <p className="text-[11.5px] text-[#8A8E9E] leading-snug">
            Click any area on the Perth outline to pop up top parks, famous stores, restaurants &amp; landmarks.
          </p>
        </div>
        <span className="text-[11.5px] font-semibold text-[#5B5CE6] tabular-nums">
          {PERTH_MAP_AREAS.length} key areas
        </span>
      </div>

      {/* Interactive Simplified Perth Map Outline Card */}
      <div className="relative overflow-hidden rounded-3xl border border-[#E6E8F6] bg-gradient-to-br from-[#F3F6FF] via-[#F7F9FF] to-[#EEF3FF] p-3 sm:p-4 shadow-[0_12px_30px_-18px_rgba(91,92,230,0.35)]">
        {/* Map SVG */}
        <svg
          viewBox="0 0 680 556"
          role="img"
          aria-label="Simplified interactive map outline of key Perth areas"
          className="w-full h-auto max-h-[520px] select-none"
        >
          <defs>
            <linearGradient id="indianOceanGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DCEBFF" />
              <stop offset="100%" stopColor="#EAF3FF" />
            </linearGradient>
            <filter id="areaShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#5B5CE6" floodOpacity="0.24" />
            </filter>
          </defs>

          {/* Indian Ocean background */}
          <rect x="0" y="0" width="680" height="556" rx="22" fill="url(#indianOceanGrad)" />

          {/* Subtle Ocean Label & Compass Rose */}
          <text
            x="56"
            y="148"
            fill="#7B9BC9"
            fontSize="11"
            fontWeight="700"
            letterSpacing="2.4"
            transform="rotate(-90 56 148)"
          >
            INDIAN OCEAN
          </text>

          {/* Subtle Compass Indicator (top-left) */}
          <g transform="translate(46, 46)" aria-hidden="true">
            <circle cx="0" cy="0" r="18" fill="#FFFFFF" fillOpacity="0.82" stroke="#CBD8F0" strokeWidth="1" />
            <path d="M 0 -11 L 4 2 L 0 -1 L -4 2 Z" fill="#5B5CE6" />
            <text x="0" y="13" textAnchor="middle" fill="#64748B" fontSize="8" fontWeight="700">
              N
            </text>
          </g>

          {/* Dashed Ferry Route: Fremantle -> Rottnest Island */}
          <path
            d="M 174 322 Q 146 312 120 308"
            fill="none"
            stroke="#5B5CE6"
            strokeWidth="1.8"
            strokeDasharray="4 4"
            opacity="0.65"
          />
          <text
            x="146"
            y="334"
            textAnchor="middle"
            fill="#5B5CE6"
            fontSize="8.5"
            fontWeight="700"
            opacity="0.8"
          >
            25m ferry
          </text>

          {/* Clickable Regional Polygons */}
          {PERTH_MAP_AREAS.map((area) => {
            const isSelected = selectedAreaId === area.id;
            const isHovered = hoveredAreaId === area.id;
            const isActive = isSelected || isHovered;

            return (
              <g
                key={area.id}
                role="button"
                tabIndex={0}
                aria-label={`Explore ${area.name}`}
                onClick={() => setSelectedAreaId(area.id)}
                onMouseEnter={() => setHoveredAreaId(area.id)}
                onMouseLeave={() => setHoveredAreaId((prev) => (prev === area.id ? null : prev))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedAreaId(area.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
                style={{
                  filter: isSelected ? 'url(#areaShadow)' : undefined,
                  transition: 'all 180ms ease',
                }}
              >
                <path
                  d={area.path}
                  fill={isSelected ? area.activeFill : area.baseFill}
                  stroke={isActive ? area.activeFill : '#FFFFFF'}
                  strokeWidth={isSelected ? 3 : isHovered ? 2.5 : 2.5}
                  strokeLinejoin="round"
                  opacity={isHovered && !isSelected ? 0.92 : 1}
                />

                {/* Pin dot + Area Label */}
                <circle
                  cx={area.labelX}
                  cy={area.labelY - 12}
                  r={isActive ? 4.5 : 3.5}
                  fill={isSelected ? '#FFFFFF' : area.activeFill}
                />
                <text
                  x={area.labelX}
                  y={area.labelY + 4}
                  textAnchor="middle"
                  fill={isSelected ? '#FFFFFF' : '#1E2029'}
                  fontSize={area.id === 'rottnest' ? '10' : '11.5'}
                  fontWeight="700"
                  className="pointer-events-none"
                >
                  {area.shortName}
                </text>
              </g>
            );
          })}

          {/* Swan River & Canning River Overlay Ribbon (stylized waterway) */}
          <g className="pointer-events-none" aria-hidden="true">
            {/* Swan River from Swan Valley -> Perth CBD -> Fremantle */}
            <path
              d="M 596 92 C 520 120, 476 172, 434 236 C 396 276, 332 264, 290 282 C 254 298, 224 304, 170 315"
              fill="none"
              stroke="#7DB4F8"
              strokeWidth="7"
              strokeLinecap="round"
              opacity="0.88"
            />
            <path
              d="M 596 92 C 520 120, 476 172, 434 236 C 396 276, 332 264, 290 282 C 254 298, 224 304, 170 315"
              fill="none"
              stroke="#BCE0FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.9"
            />
            {/* Canning River branch */}
            <path
              d="M 326 276 C 350 314, 372 344, 466 350"
              fill="none"
              stroke="#7DB4F8"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.82"
            />
            {/* River Tag */}
            <text
              x="294"
              y="286"
              fill="#1D4ED8"
              fontSize="8.5"
              fontWeight="700"
              opacity="0.85"
            >
              Swan River
            </text>
          </g>
        </svg>

        {/* Quick-Tap Area Pills directly below the map outline */}
        <div className="mt-3 pt-3 border-t border-[#DCE3F8] flex flex-wrap gap-1.5">
          {PERTH_MAP_AREAS.map((area) => {
            const isSelected = selectedAreaId === area.id;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => setSelectedAreaId(area.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] ${
                  isSelected
                    ? 'bg-[#5B5CE6] text-white shadow-xs'
                    : 'bg-white text-[#4A4E65] border border-[#E2E6F5] hover:border-[#5B5CE6]/40 hover:text-[#5B5CE6]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? '#FFFFFF' : area.activeFill }}
                />
                <span>{area.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Area Details Popup Modal */}
      {selectedArea && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedArea.name} area highlights`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2029]/45 p-3 sm:p-5 backdrop-blur-xs"
          onClick={() => setSelectedAreaId(null)}
        >
          <div
            className="flex w-full max-w-xl max-h-[86vh] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl border border-[#ECEEF6]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Popup Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#F0F1F7] bg-[#F8F9FE] px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: selectedArea.activeFill }}
                  />
                  <h3 className="text-[17px] font-bold tracking-tight text-[#1E2029]">
                    {selectedArea.name}
                  </h3>
                </div>
                <p className="mt-0.5 text-[12px] text-[#5C6073]">{selectedArea.tagline}</p>
                <p className="mt-1 text-[11px] font-medium text-[#8A8E9E]">
                  {selectedArea.suburbs}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={buildMapsUrl(selectedArea.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#EEF0FF] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#5B5CE6] hover:bg-[#5B5CE6] hover:text-white transition-colors whitespace-nowrap"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Maps</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedAreaId(null)}
                  aria-label="Close area popup"
                  className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-white border border-[#E6E8F2] text-[#5C6073] hover:text-[#1E2029] transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Popup Body — Key Things in that Area */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 thin-scrollbar">
              {/* Parks & Nature */}
              <AreaHighlightGroup
                title="Parks & Beaches"
                icon={<Trees className="h-3.5 w-3.5" />}
                iconBg="bg-emerald-50 text-emerald-600"
                items={selectedArea.parks}
              />

              {/* Famous Stores & Shopping */}
              <AreaHighlightGroup
                title="Famous Stores & Shopping"
                icon={<ShoppingBag className="h-3.5 w-3.5" />}
                iconBg="bg-indigo-50 text-[#5B5CE6]"
                items={selectedArea.stores}
              />

              {/* Restaurants & Cafes */}
              <AreaHighlightGroup
                title="Restaurants & Eats"
                icon={<Utensils className="h-3.5 w-3.5" />}
                iconBg="bg-amber-50 text-amber-600"
                items={selectedArea.restaurants}
              />

              {/* Key Landmarks */}
              {selectedArea.landmarks.length > 0 && (
                <AreaHighlightGroup
                  title="Key Landmarks"
                  icon={<Landmark className="h-3.5 w-3.5" />}
                  iconBg="bg-sky-50 text-sky-600"
                  items={selectedArea.landmarks}
                />
              )}
            </div>

            {/* Popup Footer — Quick Prev / Next Area Navigation */}
            <div className="flex items-center justify-between border-t border-[#F0F1F7] bg-[#FAFBFF] px-5 py-3">
              <button
                type="button"
                onClick={() => goToAdjacentArea(-1)}
                className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#E6E8F2] px-3 py-1.5 text-[12px] font-semibold text-[#4D5166] hover:border-[#5B5CE6]/40 hover:text-[#5B5CE6] transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous area</span>
              </button>

              <span className="text-[11px] font-semibold text-[#8A8E9E] tabular-nums">
                {selectedIndex + 1} / {PERTH_MAP_AREAS.length}
              </span>

              <button
                type="button"
                onClick={() => goToAdjacentArea(1)}
                className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#E6E8F2] px-3 py-1.5 text-[12px] font-semibold text-[#4D5166] hover:border-[#5B5CE6]/40 hover:text-[#5B5CE6] transition-colors"
              >
                <span>Next area</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface AreaHighlightGroupProps {
  title: string;
  icon: React.ReactNode;
  iconBg: string;
  items: PerthMapArea['parks'];
}

const AreaHighlightGroup: React.FC<AreaHighlightGroupProps> = ({
  title,
  icon,
  iconBg,
  items,
}) => {
  if (items.length === 0) return null;

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${iconBg}`}>
          {icon}
        </span>
        <h4 className="text-[12.5px] font-bold text-[#1E2029]">{title}</h4>
      </div>

      <div className="space-y-1.5">
        {items.map((item) => (
          <div
            key={item.name}
            className="flex items-start justify-between gap-2.5 rounded-2xl bg-[#F9FAFD] border border-[#EFF1F8] px-3 py-2.5"
          >
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[#1E2029] leading-snug">
                {item.name}
              </div>
              <p className="mt-0.5 text-[11.5px] leading-snug text-[#5C6073]">{item.note}</p>
            </div>

            <a
              href={buildMapsUrl(item.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              title={`Open ${item.name} in Google Maps`}
              aria-label={`Open ${item.name} in Google Maps`}
              className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#EEF0FF] px-2 py-1 text-[10.5px] font-semibold text-[#5B5CE6] hover:bg-[#5B5CE6] hover:text-white transition-colors whitespace-nowrap"
            >
              <MapPin className="h-3 w-3 shrink-0" />
              <span>Maps</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
