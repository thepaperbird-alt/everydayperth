import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SpotlightCard } from '../data/perthGuideData';

interface PosterSpotlightCardProps {
  card: SpotlightCard;
  imgFailed: boolean;
  onImageError: () => void;
  onClick: () => void;
}

/**
 * Editorial 35mm film-graded poster thumbnail harmonized with Everyday Perth's
 * indigo/periwinkle palette: muted dusk-indigo to warm coastal-ochre photography
 * overlaid with luminous light-blue display typography, elliptical top stamp,
 * and vertical bars + wireframe globe metadata.
 */
export const PosterSpotlightCard: React.FC<PosterSpotlightCardProps> = ({
  card,
  imgFailed,
  onImageError,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative aspect-[4/3.15] w-full overflow-hidden rounded-2xl bg-[#3D4B73] text-left shadow-[0_14px_28px_-14px_rgba(45,48,108,0.42)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
    >
      {/* Film-graded Perth photography */}
      {!imgFailed && (
        <img
          src={card.image}
          alt={`${card.title} — Perth Western Australia`}
          referrerPolicy="no-referrer"
          onError={onImageError}
          className="poster-film-photo absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}

      {/* Dual-tone film wash: deep dusk periwinkle-indigo sky -> warm coastal sand */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#2A355C]/78 via-[#3E4B76]/56 to-[#7D5B3E]/66"
      />
      {/* Soft atmospheric matte scrim for crisp light-blue contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-radial from-[#192038]/32 via-transparent to-[#1B1D30]/44"
      />
      {/* Analog 35mm grain overlay */}
      <div aria-hidden="true" className="poster-film-grain pointer-events-none absolute inset-0" />

      {/* Editorial Poster Typography & Graphic Overlays in Luminous Light Blue */}
      <div className="relative z-10 flex h-full flex-col items-center justify-between px-3.5 py-3 text-center">
        {/* Top Elliptical Oval Frame */}
        <div className="relative flex items-center justify-center px-4 py-1">
          <svg
            viewBox="0 0 180 32"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full text-[#BFD2FF]"
            preserveAspectRatio="none"
          >
            <ellipse
              cx="90"
              cy="16"
              rx="87"
              ry="13.5"
              fill="rgba(26, 34, 62, 0.3)"
              stroke="currentColor"
              strokeWidth="1.25"
            />
          </svg>
          <span className="font-poster-meta relative z-10 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#DCE6FF] drop-shadow-[0_1px_4px_rgba(14,18,34,0.55)]">
            {card.metaSecondary}
          </span>
        </div>

        {/* Center Heavy Stacked Poster Title */}
        <div className="my-auto w-full px-0.5">
          <h3 className="font-poster text-[19px] sm:text-[17px] xl:text-[20px] uppercase leading-[0.9] tracking-[-0.03em] text-[#D2E0FF] drop-shadow-[0_2px_12px_rgba(14,18,38,0.55)] line-clamp-2">
            {card.title}
          </h3>

          {/* Signature 3-Part Graphic Metadata Row: micro-copy | bars + wireframe globe | count */}
          <div className="mt-2.5 flex items-center justify-between gap-1.5 text-[#C8D8FF] drop-shadow-[0_1px_6px_rgba(14,18,38,0.55)]">
            <p className="font-poster-meta flex-1 text-left text-[9.5px] font-semibold uppercase leading-[1.08] tracking-[0.04em] line-clamp-2">
              {card.subtitle}
            </p>

            {/* Vertical Stripes + Wireframe Globe Emblem */}
            <svg
              width="38"
              height="16"
              viewBox="0 0 46 18"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-[#BFD2FF]"
            >
              <rect x="0" y="2" width="1.8" height="14" fill="currentColor" />
              <rect x="3.4" y="2" width="1.8" height="14" fill="currentColor" />
              <rect x="6.8" y="2" width="1.8" height="14" fill="currentColor" />
              <rect x="10.2" y="2" width="1.8" height="14" fill="currentColor" />
              <ellipse cx="30" cy="9" rx="14" ry="7.2" stroke="currentColor" strokeWidth="1.4" />
              <ellipse cx="30" cy="9" rx="6.8" ry="7.2" stroke="currentColor" strokeWidth="1.2" />
              <line x1="16.2" y1="9" x2="43.8" y2="9" stroke="currentColor" strokeWidth="1.2" />
              <line x1="30" y1="1.8" x2="30" y2="16.2" stroke="currentColor" strokeWidth="1.2" />
            </svg>

            <div className="font-poster-meta shrink-0 text-right text-[9.5px] font-bold uppercase leading-[1.08] tracking-[0.05em] tabular-nums">
              <div>{card.metaPrimary}</div>
              <div className="opacity-90">PERTH WA</div>
            </div>
          </div>
        </div>

        {/* Subtle Bottom-Right Hover Launch Indicator */}
        <div className="flex w-full items-center justify-between">
          <span className="font-poster-meta text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#E6EEFF]/85">
            EVERYDAY PERTH
          </span>
          <span className="flex h-5.5 w-5.5 items-center justify-center rounded-full border border-[#BFD2FF]/80 bg-[#1B2340]/45 text-[#DCE6FF] backdrop-blur-xs transition-all duration-200 group-hover:border-[#5B5CE6] group-hover:bg-[#5B5CE6] group-hover:text-white">
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </button>
  );
};

interface MiniPosterThumbProps {
  image?: string;
  shortCode: string;
  alt: string;
  accentColor: string;
  imgFailed: boolean;
  onImageError: () => void;
}

/**
 * Compact 35mm film-graded editorial thumbnail tile in matching light periwinkle-blue.
 */
export const MiniPosterThumb: React.FC<MiniPosterThumbProps> = ({
  image,
  shortCode,
  alt,
  accentColor,
  imgFailed,
  onImageError,
}) => {
  return (
    <div
      className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl flex items-center justify-center shadow-xs"
      style={{ backgroundColor: accentColor }}
    >
      {!imgFailed && image && (
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={onImageError}
          className="poster-film-photo absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#2B3761]/74 via-[#43517E]/52 to-[#7A593D]/64"
      />
      <div aria-hidden="true" className="poster-film-grain pointer-events-none absolute inset-0" />
      <svg
        viewBox="0 0 56 48"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-[#BFD2FF]/85"
      >
        <ellipse
          cx="28"
          cy="24"
          rx="23"
          ry="15"
          fill="rgba(24, 31, 56, 0.28)"
          stroke="currentColor"
          strokeWidth="1.15"
        />
      </svg>
      <span className="font-poster relative z-10 text-[12px] uppercase tracking-[-0.02em] text-[#DCE7FF] drop-shadow-[0_1px_5px_rgba(14,18,36,0.65)]">
        {shortCode}
      </span>
    </div>
  );
};
