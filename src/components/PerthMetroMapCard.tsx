import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Maximize2,
  TrainFront,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';

interface RailLineInfo {
  id: string;
  name: string;
  shortName: string;
  color: string;
  summary: string;
}

const RAIL_LINES: RailLineInfo[] = [
  {
    id: 'fremantle',
    name: 'Fremantle Line',
    shortName: 'Fremantle',
    color: '#2563EB',
    summary: 'Perth ↔ Subiaco ↔ Claremont ↔ Cottesloe ↔ Fremantle',
  },
  {
    id: 'mandurah',
    name: 'Mandurah Line',
    shortName: 'Mandurah',
    color: '#EA580C',
    summary: 'Perth Underground ↔ Murdoch ↔ Cockburn Central ↔ Rockingham ↔ Mandurah',
  },
  {
    id: 'yanchep',
    name: 'Yanchep Line',
    shortName: 'Yanchep',
    color: '#16A34A',
    summary: 'Perth Underground ↔ Stirling ↔ Warwick ↔ Joondalup ↔ Butler ↔ Yanchep',
  },
  {
    id: 'airport',
    name: 'Airport Line',
    shortName: 'Airport',
    color: '#0D9488',
    summary: 'Claremont ↔ Perth ↔ Bayswater ↔ Airport Central ↔ High Wycombe',
  },
  {
    id: 'ellenbrook',
    name: 'Ellenbrook Line',
    shortName: 'Ellenbrook',
    color: '#DC2626',
    summary: 'Perth ↔ Bayswater ↔ Morley ↔ Whiteman Park ↔ Ellenbrook',
  },
  {
    id: 'midland',
    name: 'Midland Line',
    shortName: 'Midland',
    color: '#9F1239',
    summary: 'Perth ↔ Maylands ↔ Bayswater ↔ Guildford ↔ Midland',
  },
  {
    id: 'armadale',
    name: 'Armadale / Thornlie–Cockburn',
    shortName: 'Armadale / Thornlie',
    color: '#CA8A04',
    summary: 'Perth ↔ Optus Stadium ↔ Cannington ↔ Cockburn Central / Armadale',
  },
];

interface MetroSvgProps {
  activeLine: string | null;
}

const PerthTrainMapSvg: React.FC<MetroSvgProps> = ({ activeLine }) => {
  const lineOpacity = (id: string) => {
    if (!activeLine) return 1;
    return activeLine === id ? 1 : 0.16;
  };

  return (
    <svg
      viewBox="0 0 860 660"
      role="img"
      aria-label="Perth Transperth Metro Train Network Map"
      className="w-full h-auto select-none"
    >
      {/* Crisp map canvas */}
      <rect x="0" y="0" width="860" height="660" rx="20" fill="#FAFBFF" />

      {/* Subtle Zone Rings around Perth CBD */}
      <g aria-hidden="true">
        <circle
          cx="340"
          cy="325"
          r="98"
          fill="#EEF2FF"
          fillOpacity="0.48"
          stroke="#DCE3FA"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle
          cx="340"
          cy="325"
          r="185"
          fill="none"
          stroke="#E4E8F7"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <text x="340" y="239" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontWeight="700">
          ZONE 1
        </text>
        <text x="340" y="152" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontWeight="700">
          ZONE 2
        </text>
      </g>

      {/* Stylized Indian Ocean Coastline & Swan River Reference */}
      <g aria-hidden="true" opacity="0.55">
        <path
          d="M 0 0 L 145 0 L 160 155 L 152 345 L 118 445 L 155 660 L 0 660 Z"
          fill="#E5F1FF"
        />
        <path
          d="M 118 445 C 190 422, 240 385, 315 362 C 375 344, 455 316, 560 250"
          fill="none"
          stroke="#BFDDFD"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <text
          x="32"
          y="210"
          fill="#6E94C4"
          fontSize="11"
          fontWeight="700"
          letterSpacing="2.4"
          transform="rotate(-90 32 210)"
        >
          INDIAN OCEAN
        </text>
      </g>

      {/* Title badge inside SVG */}
      <g transform="translate(552, 26)">
        <rect
          x="0"
          y="0"
          width="282"
          height="58"
          rx="14"
          fill="#FFFFFF"
          stroke="#E2E6F5"
          strokeWidth="1.2"
        />
        <text x="16" y="24" fill="#1E2029" fontSize="14" fontWeight="800">
          Perth Rail Network
        </text>
        <text x="16" y="42" fill="#64748B" fontSize="10.5" fontWeight="600">
          Transperth Metro Lines · Reference Map
        </text>
      </g>

      {/* ===================== TRAIN LINES ===================== */}

      {/* 1. YANCHEP LINE (Green) - North from Perth Underground */}
      <g opacity={lineOpacity('yanchep')} style={{ transition: 'opacity 180ms ease' }}>
        <path
          d="M 332 325 L 332 245 L 275 188 L 275 42"
          fill="none"
          stroke="#16A34A"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          { y: 42, x: 275, name: 'Yanchep', terminal: true },
          { y: 74, x: 275, name: 'Butler' },
          { y: 106, x: 275, name: 'Clarkson' },
          { y: 138, x: 275, name: 'Joondalup', major: true },
          { y: 170, x: 275, name: 'Whitfords' },
          { y: 205, x: 292, name: 'Warwick' },
          { y: 232, x: 318, name: 'Stirling' },
          { y: 266, x: 332, name: 'Glendalough' },
          { y: 294, x: 332, name: 'Leederville' },
        ].map((st) => (
          <g key={st.name}>
            <circle
              cx={st.x}
              cy={st.y}
              r={st.terminal ? 6.5 : st.major ? 5.5 : 4.2}
              fill="#FFFFFF"
              stroke="#16A34A"
              strokeWidth={st.terminal ? 3.2 : 2.5}
            />
            <text
              x={st.x - 11}
              y={st.y + 4}
              textAnchor="end"
              fill="#1E2029"
              fontSize={st.terminal || st.major ? '11.5' : '10.5'}
              fontWeight={st.terminal || st.major ? '800' : '600'}
            >
              {st.name}
            </text>
          </g>
        ))}
      </g>

      {/* 2. MANDURAH LINE (Orange) - South from Perth Underground */}
      <g opacity={lineOpacity('mandurah')} style={{ transition: 'opacity 180ms ease' }}>
        <path
          d="M 332 325 L 332 510 L 306 544 L 306 624"
          fill="none"
          stroke="#EA580C"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          { x: 332, y: 364, name: 'Elizabeth Quay', major: true, side: 'left' },
          { x: 332, y: 396, name: 'Canning Bridge', side: 'left' },
          { x: 332, y: 424, name: 'Bull Creek', side: 'left' },
          { x: 332, y: 454, name: 'Murdoch (Fiona Stanley)', major: true, side: 'left' },
          { x: 332, y: 492, name: 'Cockburn Central', major: true, side: 'left' },
          { x: 318, y: 528, name: 'Aubin Grove', side: 'left' },
          { x: 306, y: 558, name: 'Kwinana', side: 'left' },
          { x: 306, y: 588, name: 'Rockingham', major: true, side: 'left' },
          { x: 306, y: 624, name: 'Mandurah', terminal: true, side: 'left' },
        ].map((st) => (
          <g key={st.name}>
            <circle
              cx={st.x}
              cy={st.y}
              r={st.terminal ? 6.5 : st.major ? 5.5 : 4.2}
              fill="#FFFFFF"
              stroke="#EA580C"
              strokeWidth={st.terminal ? 3.2 : 2.5}
            />
            <text
              x={st.x - 11}
              y={st.y + 4}
              textAnchor="end"
              fill="#1E2029"
              fontSize={st.terminal || st.major ? '11.5' : '10.5'}
              fontWeight={st.terminal || st.major ? '800' : '600'}
            >
              {st.name}
            </text>
          </g>
        ))}
      </g>

      {/* 3. FREMANTLE LINE (Blue) - West/Southwest from Perth */}
      <g opacity={lineOpacity('fremantle')} style={{ transition: 'opacity 180ms ease' }}>
        <path
          d="M 346 325 L 208 325 L 152 382 L 122 434"
          fill="none"
          stroke="#2563EB"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          { x: 266, y: 325, name: 'Subiaco', dy: -11 },
          { x: 222, y: 325, name: 'Claremont', major: true, dy: -11 },
          { x: 184, y: 350, name: 'Cottesloe', major: true, dx: -10, dy: -2, anchor: 'end' },
          { x: 158, y: 376, name: 'Mosman Park', dx: -10, dy: 2, anchor: 'end' },
          { x: 138, y: 406, name: 'N. Fremantle', dx: -10, dy: 3, anchor: 'end' },
          { x: 122, y: 434, name: 'Fremantle', terminal: true, dx: -12, dy: 5, anchor: 'end' },
        ].map((st) => (
          <g key={st.name}>
            <circle
              cx={st.x}
              cy={st.y}
              r={st.terminal ? 7 : st.major ? 5.5 : 4.2}
              fill="#FFFFFF"
              stroke="#2563EB"
              strokeWidth={st.terminal ? 3.5 : 2.5}
            />
            <text
              x={st.x + (st.dx ?? 0)}
              y={st.y + (st.dy ?? 0)}
              textAnchor={(st.anchor as 'start' | 'middle' | 'end') || 'middle'}
              fill={st.terminal ? '#1D4ED8' : '#1E2029'}
              fontSize={st.terminal ? '12.5' : st.major ? '11.5' : '10.5'}
              fontWeight={st.terminal || st.major ? '800' : '600'}
            >
              {st.name}
            </text>
          </g>
        ))}
      </g>

      {/* 4. ELLENBROOK LINE (Red) - Northeast from Bayswater */}
      <g opacity={lineOpacity('ellenbrook')} style={{ transition: 'opacity 180ms ease' }}>
        <path
          d="M 356 318 L 486 244 L 542 188 L 542 104"
          fill="none"
          stroke="#DC2626"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          { x: 526, y: 204, name: 'Morley' },
          { x: 542, y: 170, name: 'Noranda' },
          { x: 542, y: 138, name: 'Whiteman Park', major: true },
          { x: 542, y: 104, name: 'Ellenbrook', terminal: true },
        ].map((st) => (
          <g key={st.name}>
            <circle
              cx={st.x}
              cy={st.y}
              r={st.terminal ? 6.5 : st.major ? 5.5 : 4.2}
              fill="#FFFFFF"
              stroke="#DC2626"
              strokeWidth={st.terminal ? 3.2 : 2.5}
            />
            <text
              x={st.x + 11}
              y={st.y + 4}
              textAnchor="start"
              fill="#1E2029"
              fontSize={st.terminal || st.major ? '11.5' : '10.5'}
              fontWeight={st.terminal || st.major ? '800' : '600'}
            >
              {st.name}
            </text>
          </g>
        ))}
      </g>

      {/* 5. MIDLAND LINE (Maroon) - East-Northeast from Perth via Bayswater */}
      <g opacity={lineOpacity('midland')} style={{ transition: 'opacity 180ms ease' }}>
        <path
          d="M 356 325 L 492 250 L 732 250"
          fill="none"
          stroke="#9F1239"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          { x: 422, y: 288, name: 'Maylands', dy: -10 },
          { x: 562, y: 250, name: 'Bassendean', dy: -11 },
          { x: 648, y: 250, name: 'Guildford', major: true, dy: -11 },
          { x: 732, y: 250, name: 'Midland', terminal: true, dy: -12 },
        ].map((st) => (
          <g key={st.name}>
            <circle
              cx={st.x}
              cy={st.y}
              r={st.terminal ? 6.5 : st.major ? 5.2 : 4.2}
              fill="#FFFFFF"
              stroke="#9F1239"
              strokeWidth={st.terminal ? 3.2 : 2.5}
            />
            <text
              x={st.x}
              y={st.y + st.dy}
              textAnchor="middle"
              fill="#1E2029"
              fontSize={st.terminal || st.major ? '11.5' : '10.5'}
              fontWeight={st.terminal || st.major ? '800' : '600'}
            >
              {st.name}
            </text>
          </g>
        ))}
      </g>

      {/* 6. AIRPORT LINE (Teal) - East from Bayswater to Airport Central & High Wycombe */}
      <g opacity={lineOpacity('airport')} style={{ transition: 'opacity 180ms ease' }}>
        <path
          d="M 222 331 L 356 331 L 494 256 L 568 320 L 728 320"
          fill="none"
          stroke="#0D9488"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          { x: 568, y: 320, name: 'Redcliffe', dy: 18 },
          { x: 646, y: 320, name: 'Airport Central ✈', major: true, dy: -12 },
          { x: 728, y: 320, name: 'High Wycombe', terminal: true, dy: 18 },
        ].map((st) => (
          <g key={st.name}>
            <circle
              cx={st.x}
              cy={st.y}
              r={st.terminal ? 6.5 : st.major ? 5.8 : 4.2}
              fill="#FFFFFF"
              stroke="#0D9488"
              strokeWidth={st.terminal || st.major ? 3.2 : 2.5}
            />
            <text
              x={st.x}
              y={st.y + st.dy}
              textAnchor="middle"
              fill={st.major ? '#0F766E' : '#1E2029'}
              fontSize={st.terminal || st.major ? '11.5' : '10.5'}
              fontWeight={st.terminal || st.major ? '800' : '600'}
            >
              {st.name}
            </text>
          </g>
        ))}
      </g>

      {/* 7. ARMADALE & THORNLIE–COCKBURN LINE (Amber/Yellow) */}
      <g opacity={lineOpacity('armadale')} style={{ transition: 'opacity 180ms ease' }}>
        {/* Main Armadale spine */}
        <path
          d="M 356 334 L 460 398 L 626 492 L 732 598"
          fill="none"
          stroke="#CA8A04"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Thornlie–Cockburn Cross-Link to Cockburn Central */}
        <path
          d="M 564 456 L 516 492 L 336 492"
          fill="none"
          stroke="#EAB308"
          strokeWidth="5"
          strokeDasharray="8 4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[
          { x: 422, y: 375, name: 'Optus Stadium', major: true, dx: 10, dy: -6, anchor: 'start' },
          { x: 468, y: 403, name: 'Victoria Park', dx: 10, dy: -4, anchor: 'start' },
          { x: 522, y: 433, name: 'Cannington (Carousel)', major: true, dx: 11, dy: -4, anchor: 'start' },
          { x: 454, y: 492, name: 'Thornlie–Cockburn Link', dx: 0, dy: 16, anchor: 'middle' },
          { x: 616, y: 486, name: 'Gosnells', dx: 11, dy: -2, anchor: 'start' },
          { x: 676, y: 542, name: 'Kelmscott', dx: 11, dy: 0, anchor: 'start' },
          { x: 732, y: 598, name: 'Armadale / Byford', terminal: true, dx: 0, dy: 20, anchor: 'middle' },
        ].map((st) => (
          <g key={st.name}>
            <circle
              cx={st.x}
              cy={st.y}
              r={st.terminal ? 6.5 : st.major ? 5.5 : 4}
              fill="#FFFFFF"
              stroke="#CA8A04"
              strokeWidth={st.terminal ? 3.2 : 2.5}
            />
            <text
              x={st.x + st.dx}
              y={st.y + st.dy}
              textAnchor={st.anchor as 'start' | 'middle' | 'end'}
              fill="#1E2029"
              fontSize={st.terminal || st.major ? '11.5' : '10'}
              fontWeight={st.terminal || st.major ? '800' : '600'}
            >
              {st.name}
            </text>
          </g>
        ))}
      </g>

      {/* ===================== MAJOR INTERCHANGE HUBS ===================== */}

      {/* Bayswater Interchange */}
      <g>
        <circle cx="490" cy="250" r="8" fill="#FFFFFF" stroke="#1E2029" strokeWidth="3" />
        <text
          x="490"
          y="233"
          textAnchor="middle"
          fill="#1E2029"
          fontSize="11"
          fontWeight="800"
        >
          Bayswater
        </text>
      </g>

      {/* Perth / Perth Underground Central Interchange */}
      <g>
        <rect
          x="320"
          y="314"
          width="42"
          height="24"
          rx="12"
          fill="#1E2029"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <text
          x="341"
          y="330"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10"
          fontWeight="800"
        >
          PERTH
        </text>
      </g>
    </svg>
  );
};

export const PerthMetroMapCard: React.FC = () => {
  const [activeLine, setActiveLine] = useState<string | null>(null);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenOpen]);

  const activeLineInfo = activeLine
    ? RAIL_LINES.find((l) => l.id === activeLine) ?? null
    : null;

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-[#E4E7F5] bg-white shadow-[0_10px_28px_-16px_rgba(91,92,230,0.28)]">
        {/* Compact Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F1F7] bg-[#F8F9FE] px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#5B5CE6] text-white">
              <TrainFront className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[12.5px] font-bold text-[#1E2029]">
                Perth Transperth Train Network Map
              </div>
              <div className="truncate text-[10.5px] text-[#8A8E9E]">
                Tap a line below to highlight or expand full screen
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href="https://www.transperth.wa.gov.au/Timetables/Network-Maps"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#E2E6F5] px-2.5 py-1.5 text-[11px] font-semibold text-[#5B5CE6] hover:bg-[#EEF0FF] transition-colors whitespace-nowrap"
            >
              <span>Official PDF</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setFullscreenOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#5B5CE6] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4A4BD4] transition-colors whitespace-nowrap"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Expand</span>
            </button>
          </div>
        </div>

        {/* Clickable Line Legend Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#F2F3F9] px-3.5 py-2 bg-white">
          <button
            type="button"
            onClick={() => setActiveLine(null)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              activeLine === null
                ? 'bg-[#1E2029] text-white'
                : 'bg-[#F6F7FB] text-[#5C6073] hover:bg-[#EEF0FF]'
            }`}
          >
            All Lines
          </button>
          {RAIL_LINES.map((line) => {
            const isSelected = activeLine === line.id;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() =>
                  setActiveLine((prev) => (prev === line.id ? null : line.id))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  isSelected
                    ? 'text-white shadow-xs'
                    : 'bg-[#F6F7FB] text-[#3F4357] hover:bg-[#EEF0FF]'
                }`}
                style={isSelected ? { backgroundColor: line.color } : undefined}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? '#FFFFFF' : line.color }}
                />
                <span>{line.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Line Quick Summary */}
        {activeLineInfo && (
          <div className="flex items-center justify-between gap-2 bg-[#F8F9FE] border-b border-[#ECEEF6] px-3.5 py-1.5 text-[11.5px]">
            <div>
              <span className="font-bold text-[#1E2029]">{activeLineInfo.name}: </span>
              <span className="text-[#5C6073]">{activeLineInfo.summary}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveLine(null)}
              className="text-[11px] font-semibold text-[#5B5CE6] hover:underline shrink-0"
            >
              Show all
            </button>
          </div>
        )}

        {/* Train Map Image Canvas (clickable to expand) */}
        <div
          onClick={() => {
            setZoom(1);
            setFullscreenOpen(true);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setZoom(1);
              setFullscreenOpen(true);
            }
          }}
          aria-label="Click to view full screen Perth train map"
          className="cursor-zoom-in p-2 sm:p-3 bg-[#FAFBFF] transition-opacity hover:opacity-95"
        >
          <PerthTrainMapSvg activeLine={activeLine} />
        </div>
      </div>

      {/* Fullscreen Zoomable Lightbox Modal */}
      {fullscreenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen Perth Metro Train Map"
          className="fixed inset-0 z-50 flex flex-col bg-[#1E2029]/75 p-3 sm:p-5 backdrop-blur-xs"
          onClick={() => setFullscreenOpen(false)}
        >
          <div
            className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F1F7] bg-[#F8F9FE] px-4 py-3">
              <div className="flex items-center gap-2">
                <TrainFront className="h-4 w-4 text-[#5B5CE6]" />
                <span className="text-[14px] font-bold text-[#1E2029]">
                  Perth Metro Train Network Map
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom out"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#E2E6F5] text-[#4D5166] hover:text-[#1E2029]"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-[44px] text-center text-[11.5px] font-bold text-[#5C6073] tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom in"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#E2E6F5] text-[#4D5166] hover:text-[#1E2029]"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#E2E6F5] text-[#4D5166] hover:text-[#1E2029]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(false)}
                  aria-label="Close full screen train map"
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-xl bg-[#5B5CE6] text-white hover:bg-[#4A4BD4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#FAFBFF] p-4 thin-scrollbar">
              <div
                style={{
                  width: `${zoom * 100}%`,
                  minWidth: '640px',
                  transition: 'width 150ms ease',
                }}
                className="mx-auto"
              >
                <PerthTrainMapSvg activeLine={activeLine} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
