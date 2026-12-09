import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5CE6] rounded-xl"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#5B5CE6] transition-transform duration-150 group-hover:scale-105">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Minimalist compass needle + Swan River coastal wave */}
          <path
            d="M12 2.75L14.9 9.1L21.25 12L14.9 14.9L12 21.25L9.1 14.9L2.75 12L9.1 9.1L12 2.75Z"
            fill="#5B5CE6"
            fillOpacity="0.16"
            stroke="#5B5CE6"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.1" fill="#5B5CE6" />
          <path
            d="M4.5 18.8C6.6 17.5 8.9 17.5 11 18.8C13.1 20.1 15.4 20.1 17.5 18.8C18.5 18.2 19.3 18 20 18"
            stroke="#5B5CE6"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block text-[16px] font-bold tracking-tight text-[#1E2029] leading-tight whitespace-nowrap">
          Everyday Perth
        </span>
        {!compact && (
          <span className="block text-[11px] font-medium text-[#8A8E9E] leading-tight mt-0.5 whitespace-nowrap">
            Fremantle &amp; Metro Guide
          </span>
        )}
      </span>
    </button>
  );
};
