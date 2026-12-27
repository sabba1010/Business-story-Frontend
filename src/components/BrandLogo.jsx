import { useState } from 'react';

export default function BrandLogo({
  size = 'md',
  showTagline = true,
  lightText = true,
  className = '',
  compactOnMobile = false,
}) {
  const [imgError, setImgError] = useState(false);
  const iconSize = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-[22px]' : 'text-[19px]';

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <div
        className={`${iconSize} rounded-xl relative flex items-center justify-center shadow-lg shadow-orange-500/20 ring-1 ring-white/15 overflow-hidden bg-[#06101B] group-hover:scale-105 group-hover:shadow-orange-500/40 transition-all duration-200`}
      >
        {!imgError ? (
          <img
            src="/logo-business-story-bd.png"
            alt="Business Story BD Logo"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover scale-110"
          />
        ) : (
          <svg viewBox="0 0 64 64" fill="none" className="w-full h-full" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#06101B" />
            <path
              d="M14 19h14l6 6v4l-3 3 3 3v5l-6 6H14V25l5 3v12h7l2-2v-3l-2-2h-5v-5h5l2-2v-2l-2-2H19l-5-3Z"
              fill="#FFFFFF"
            />
            <path
              d="M36 25l6-6h10l-4 5h-4l-2 2v3l8 5v6l-6 6H34l4-5h4l2-2v-3l-8-5v-6Z"
              fill="#F05A28"
            />
            <rect x="49" y="16" width="5" height="5" transform="rotate(45 51.5 18.5)" fill="#FF9F1C" />
          </svg>
        )}
      </div>

      <div className={`leading-none ${compactOnMobile ? 'hidden sm:block' : ''}`}>
        <div
          className={`font-display font-extrabold ${titleSize} tracking-tight ${
            lightText ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          Business<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9F1C] to-[#F05A28]">Story</span>
          <span
            className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-black align-middle tracking-wider ${
              lightText
                ? 'bg-white/10 text-amber-300 border border-white/15'
                : 'bg-[#06101B] text-amber-400'
            }`}
          >
            BD
          </span>
        </div>
        {showTagline && (
          <div
            className={`text-[9.5px] font-semibold tracking-[0.14em] uppercase mt-0.5 ${
              lightText ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            businessstorybd.com
          </div>
        )}
      </div>
    </div>
  );
}
