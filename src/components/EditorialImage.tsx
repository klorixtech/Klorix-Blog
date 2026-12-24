import { useState } from 'react';
import { Newspaper } from 'lucide-react';
import { isSafeMediaUrl } from '../lib/seo';

interface EditorialImageProps {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
  aspectClass?: string;
}

export function EditorialImage({
  src,
  alt,
  category,
  className = '',
  aspectClass = 'aspect-[16/9]',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);
  const valid = src && isSafeMediaUrl(src) && !failed;

  if (!valid) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#0F2942] via-[#1B3A57] to-[#274B6E] flex flex-col items-center justify-center p-6 text-center text-white/90 ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Newspaper className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.5} />
        {category && (
          <span className="text-xs font-medium tracking-wider uppercase opacity-75">
            {category}
          </span>
        )}
        <p className="mt-1.5 font-serif text-sm line-clamp-2 max-w-xs opacity-90">{alt}</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-200 dark:bg-slate-800 ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}
