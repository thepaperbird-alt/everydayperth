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
 * Bright, colorful Perth photo thumbnail with editorial light-blue typography
 * and graphic accents anchored cleanly to the bottom so the vibrant image shines.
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
      className="group relative aspect-[4/3.15] w-full overflow-hidden rounded-2xl bg-[#3B82F6] text-left shadow-[0_14px_28px_-14px_rgba(45,48,108,0.34)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] focus-visible:ring-offset-2"
    >
      {/* Bright, vivid, colorful Perth photography */}
      {!imgFailed && (
        <img
          src={card.image}
          alt={`${card.title} — Perth Western Australia`}
          referrerPolicy="no-referrer"
          onError={onImageError}
          className="poster-film-photo absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}

      {/* Focused bottom gradient scrim only — keeps upper & middle photo bright and unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-gradient-to-t from-[#121C3D]/88 via-[#172554]/48 to-transparent"
      />

      {/* Subtle launch icon in top-right corner */}
      <span
        aria-hidden="true"
        className="absolute right-2.5 top-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/60 bg-white/25 text-white backdrop-blur-xs transition-all duration-200 group-hover:border-[#5B5CE6] group-hover:bg-[#5B5CE6] group-hover:text-white"
      >
        <ArrowUpRight className="h-3.5 w-3.5" />
      </span>

      {/* All Typography & Graphic Overlays Anchored Cleanly to the Bottom */}
      <div className="relative z-10 flex h-full flex-col justify-end px-3.5 pb-3 pt-10">
        {/* Compact Elliptical Category Stamp */}
        <div className="mb-1.5 inline-flex w-fit items-center justify-center relative px-3 py-0.5">
          <svg
            viewBox="0 0 180 30"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full text-[#BFD7FF]"
            preserveAspectRatio="none"
          >
            <ellipse
              cx="90"
              cy="15"
              rx="87"
              ry="12.5"
              fill="rgba(16, 25, 56, 0.45)"
              stroke="currentColor"
              strokeWidth="1.25"
            />
          </svg>
          <span className="font-poster-meta relative z-10 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#E6F0FF]">
            {card.metaSecondary}
          </span>
        </div>

        {/* Bold Stacked Poster Title */}
        <h3 className="font-poster text-[17px] sm:text-[15.5px] xl:text-[18px] uppercase leading-[0.94] tracking-[-0.025em] text-[#DCE9FF] drop-shadow-[0_2px_10px_rgba(10,16,38,0.72)] line-clamp-2">
          {card.title}
        </h3>

        {/* Bottom Graphic Metadata Row: subtitle | stripes + wireframe globe | count */}
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[#CFE0FF] drop-shadow-[0_1px_5px_rgba(10,16,38,0.72)]">
          <p className="font-poster-meta flex-1 text-left text-[9.5px] font-semibold uppercase leading-[1.1] tracking-[0.04em] line-clamp-1">
            {card.subtitle}
          </p>

          <svg
            width="34"
            height="14"
            viewBox="0 0 46 18"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-[#BFD7FF]"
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

          <span className="font-poster-meta shrink-0 text-right text-[9.5px] font-bold uppercase leading-[1.08] tracking-[0.05em] tabular-nums">
            {card.metaPrimary}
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
 * Bright, colorful compact photo thumbnail with light-blue label anchored to the bottom.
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
      className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl flex items-end justify-center pb-1 shadow-xs"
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
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#121C3D]/82 via-[#172554]/30 to-transparent"
      />
      <span className="font-poster relative z-10 text-[10.5px] uppercase tracking-[0.02em] text-[#DCE9FF] drop-shadow-[0_1px_4px_rgba(10,16,38,0.85)] leading-none">
        {shortCode}
      </span>
    </div>
  );
};
