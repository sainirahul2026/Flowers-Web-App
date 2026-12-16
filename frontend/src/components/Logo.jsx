import React from 'react';
import { Link } from 'react-router-dom';

const Logo = ({ light = false, size = 'md' }) => {
  const textSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl' : 'text-2xl';
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center border transition-transform duration-300 group-hover:scale-105 ${
          light
            ? 'border-cream-100/40 bg-cream-100/10 text-cream-100'
            : 'border-rosegold-300/60 bg-blush-50 text-rosegold-600'
        }`}
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M16 27V13" strokeLinecap="round" />
          <path d="M16 14C12 14 9 10.5 9 7C12.5 7 15.5 9.5 16 14Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M16 14C20 14 23 10.5 23 7C19.5 7 16.5 9.5 16 14Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M16 12C16 8 14 5 16 3C18 5 16 8 16 12Z" fill="currentColor" fillOpacity="0.28" />
          <path d="M16 21C13 21 11 19 11 17C13.5 17 15.5 18.5 16 21Z" />
          <path d="M16 23C19 23 21 21 21 19C18.5 19 16.5 20.5 16 23Z" />
        </svg>
      </div>
      <div className="leading-none">
        <span
          className={`font-serif ${textSize} tracking-wide font-semibold block ${
            light ? 'text-cream-100' : 'text-espresso-900'
          }`}
        >
          Bloom <span className="text-rosegold-500 italic font-normal">&amp;</span> Bliss
        </span>
        <span
          className={`text-[9px] tracking-[0.26em] uppercase block mt-0.5 ${
            light ? 'text-cream-100/70' : 'text-espresso-600'
          }`}
        >
          Floral Atelier
        </span>
      </div>
    </Link>
  );
};

export default Logo;
