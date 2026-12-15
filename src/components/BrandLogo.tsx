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
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E8F5] bg-white p-0.5 shadow-xs transition-transform duration-150 group-hover:scale-105">
        <img
          src="/assets/aistudio/f7165811-7e48-4235-86b9-a0bb1f952e5a_3735e08a.webp"
          alt="Everyday Perth"
          className="h-full w-full object-contain"
        />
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
