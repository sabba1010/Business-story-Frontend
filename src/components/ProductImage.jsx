import { useState } from 'react';
import { Cpu } from 'lucide-react';

export default function ProductImage({ src, alt, className = '', category = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-400 dark:text-slate-500 p-4 ${className}`}
      >
        <Cpu className="w-10 h-10 mb-2 text-[#EF4A23]/70" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-center line-clamp-2">
          {category || alt || 'Business Story BD'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
