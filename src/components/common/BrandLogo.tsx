import React from 'react';
import { Link } from 'react-router-dom';

export const VYOU_LOGO_SRC = '/assets/aistudio/vYou_AI_Freelancing_Brand_Logo_d4349b7b.png';

export const BrandLogo: React.FC<{
  to?: string;
  size?: 'sm' | 'md' | 'lg';
  onDark?: boolean;
  className?: string;
}> = ({ to = '/', size = 'md', onDark = false, className = '' }) => {
  const heightClass =
    size === 'sm' ? 'h-9 sm:h-10' : size === 'lg' ? 'h-14 sm:h-16' : 'h-11 sm:h-12';

  const imgEl = (
    <img
      src={VYOU_LOGO_SRC}
      alt="vYou — Your Skills. Your Identity. Your Digital Presence."
      className={`${heightClass} w-auto object-contain select-none ${
        onDark ? '' : 'mix-blend-multiply'
      }`}
    />
  );

  const inner = onDark ? (
    <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-white shadow-sm">{imgEl}</span>
  ) : (
    imgEl
  );

  if (!to) {
    return <span className={`inline-flex items-center shrink-0 ${className}`}>{inner}</span>;
  }

  return (
    <Link
      to={to}
      aria-label="vYou Home"
      className={`inline-flex items-center shrink-0 transition-transform duration-150 hover:scale-[1.02] ${className}`}
    >
      {inner}
    </Link>
  );
};
