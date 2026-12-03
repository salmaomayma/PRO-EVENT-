import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#101A35] via-[#19284F] to-[#101A35] text-white/80 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Calendar className="w-8 h-8 text-[#D6A84F] mb-2" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="font-display text-lg font-semibold text-white line-clamp-2">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
