import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  lightTextColor?: string; // e.g. text-white or text-navy
}

export const Logo: React.FC<LogoProps> = ({ className = 'h-8', showText = true }) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Isometric stack icon */}
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-10 w-10 shrink-0"
      >
        {/* Top layer (Coral/Pink outline) */}
        <path
          d="M40 15L64 26L40 37L16 26L40 15Z"
          stroke="#EF4444"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 26V31.5L40 42.5L64 31.5V26"
          stroke="#EF4444"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Middle layer (White/Navy outline) */}
        <path
          d="M16 38.5V44L40 55L64 44V38.5"
          className="stroke-foreground"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: 'currentColor' }}
        />

        {/* Bottom layer (White/Navy outline) */}
        <path
          d="M16 51V56.5L40 67.5L64 56.5V51"
          className="stroke-foreground"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: 'currentColor' }}
        />
      </svg>

      {showText && (
        <div className="flex flex-col items-start leading-none">
          <span className="font-display text-2xl font-bold tracking-tight text-foreground">
            peerstack
          </span>
          <span className="font-sans text-[10px] uppercase tracking-[0.25em] font-medium opacity-80 text-foreground">
            academy
          </span>
        </div>
      )}
    </div>
  );
};
export default Logo;
