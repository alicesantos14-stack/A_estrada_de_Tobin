import React from 'react';
import { WoodcutPortrait } from './WoodcutPortrait';
import { PortraitId } from '../game/types';

interface TarotCardViewProps {
  romanNumeral: string;
  title: string;
  arcanaName: string;
  portrait?: PortraitId;
  accentColor?: string;
  symbol?: string;
  unlocked?: boolean;
  subtitle?: string;
  className?: string;
  specialIllustration?: 'five_swords' | 'eight_cups' | 'sun_child';
}

export const TarotCardView: React.FC<TarotCardViewProps> = ({
  romanNumeral,
  title,
  arcanaName,
  portrait = 'tobin',
  accentColor = '#C49547',
  symbol = '✦',
  unlocked = true,
  subtitle,
  className = 'w-36 h-56',
  specialIllustration,
}) => {
  if (!unlocked) {
    return (
      <div
        className={`${className} relative rounded-sm border-2 border-[#3B2E23] bg-[#241C16] flex flex-col items-center justify-center p-3 text-center shadow-lg`}
      >
        <div className="absolute inset-1.5 border border-[#7A6136]/40 pointer-events-none" />
        <div className="font-display text-xs tracking-widest text-[#9C8254]/70">{romanNumeral}</div>
        <div className="my-3 text-2xl text-[#7A6136]/60">✦</div>
        <div className="font-display text-[10px] tracking-wider text-[#9C8254]/60 uppercase">
          Velada
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${className} relative rounded-sm parchment-surface border-2 border-[#1F1812] shadow-xl flex flex-col items-center justify-between p-2 text-[#1F1812] overflow-hidden`}
    >
      <div
        className="absolute inset-1 border pointer-events-none"
        style={{ borderColor: accentColor }}
      />

      {/* Roman numeral header */}
      <div className="relative z-10 w-full text-center font-display text-[11px] font-bold tracking-[0.2em] text-[#2A1F16] leading-none pt-0.5">
        {romanNumeral}
      </div>

      {/* Center plate */}
      <div className="relative z-10 flex-1 w-full flex items-center justify-center my-1 min-h-0">
        {specialIllustration === 'five_swords' ? (
          <svg viewBox="0 0 100 124" className="w-full h-full max-h-36">
            <rect x="4" y="4" width="92" height="116" fill="#B5BDC2" stroke="#1F1812" strokeWidth="2" />
            {/* Stormy clouds */}
            <path d="M4 34C22 22 36 38 56 26C74 16 84 28 96 24V4H4Z" fill="#5D6B78" />
            {/* Distant river */}
            <path d="M4 84C28 78 68 88 96 80V120H4Z" fill="#465B6B" />
            {/* Ground */}
            <path d="M4 90L96 82V120H4Z" fill="#8C7B58" />
            {/* Three swords held + two on ground */}
            <g stroke="#1F1812" strokeWidth="2" strokeLinecap="round">
              <path d="M36 22V80M30 68H42" stroke="#EAE0C8" strokeWidth="3.5" />
              <path d="M36 22V80M30 68H42" stroke="#1F1812" strokeWidth="1.4" />
              <path d="M50 18V76M44 64H56" stroke="#EAE0C8" strokeWidth="3.5" />
              <path d="M50 18V76M44 64H56" stroke="#1F1812" strokeWidth="1.4" />
              <path d="M64 26V82M58 70H70" stroke="#EAE0C8" strokeWidth="3.5" />
              <path d="M64 26V82M58 70H70" stroke="#1F1812" strokeWidth="1.4" />
              {/* Dropped swords */}
              <path d="M16 108L48 98M22 100L28 112" strokeWidth="2.2" />
              <path d="M54 112L86 100M76 96L82 108" strokeWidth="2.2" />
            </g>
          </svg>
        ) : specialIllustration === 'eight_cups' ? (
          <svg viewBox="0 0 100 124" className="w-full h-full max-h-36">
            <rect x="4" y="4" width="92" height="116" fill="#233245" stroke="#1F1812" strokeWidth="2" />
            {/* Crescent eclipse moon */}
            <circle cx="24" cy="24" r="11" fill="#E6C978" />
            <circle cx="28" cy="22" r="8" fill="#233245" />
            {/* Distant hills */}
            <path d="M4 72L28 54L56 70L82 48L96 62V120H4Z" fill="#3E4C5C" />
            {/* Stack of eight golden chalices */}
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={`b-${i}`} transform={`translate(${14 + i * 11}, 92)`}>
                <path d="M-4 -10H4L2 -2H-2Z" fill="#D6AB54" stroke="#1F1812" strokeWidth="1.2" />
                <path d="M0 -2V3M-3 3H3" stroke="#1F1812" strokeWidth="1.2" />
              </g>
            ))}
            {[0, 1, 2].map((i) => (
              <g key={`t-${i}`} transform={`translate(${24 + i * 12}, 78)`}>
                <path d="M-4 -10H4L2 -2H-2Z" fill="#D6AB54" stroke="#1F1812" strokeWidth="1.2" />
                <path d="M0 -2V3M-3 3H3" stroke="#1F1812" strokeWidth="1.2" />
              </g>
            ))}
            {/* Cloaked traveler walking toward mountain */}
            <path d="M72 86C72 72 79 68 82 68C85 68 88 74 88 86L90 108H70Z" fill="#8C342B" stroke="#1F1812" strokeWidth="1.5" />
            <circle cx="80" cy="64" r="4.5" fill="#E6C9A5" stroke="#1F1812" strokeWidth="1.2" />
            <path d="M68 62L66 108" stroke="#D6AB54" strokeWidth="1.6" />
          </svg>
        ) : specialIllustration === 'sun_child' ? (
          <svg viewBox="0 0 100 124" className="w-full h-full max-h-36">
            <rect x="4" y="4" width="92" height="116" fill="#E8D08A" stroke="#1F1812" strokeWidth="2" />
            {/* Radiant sun */}
            <circle cx="50" cy="30" r="16" fill="#D69E30" stroke="#1F1812" strokeWidth="1.6" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              return (
                <line
                  key={i}
                  x1={50 + Math.cos(a) * 18}
                  y1={30 + Math.sin(a) * 18}
                  x2={50 + Math.cos(a) * 28}
                  y2={30 + Math.sin(a) * 28}
                  stroke="#8C591E"
                  strokeWidth="1.4"
                />
              );
            })}
            {/* Garden wall & sunflowers */}
            <rect x="4" y="66" width="92" height="22" fill="#B5A68C" stroke="#1F1812" strokeWidth="1.4" />
            {[16, 36, 64, 84].map((x) => (
              <g key={x}>
                <circle cx={x} cy="62" r="7" fill="#D49E30" stroke="#1F1812" strokeWidth="1.2" />
                <circle cx={x} cy="62" r="3" fill="#593B1E" />
              </g>
            ))}
            {/* Meadow & joyful child silhouette */}
            <rect x="4" y="88" width="92" height="32" fill="#8E9654" />
            <circle cx="50" cy="78" r="6" fill="#E8CEAC" stroke="#1F1812" strokeWidth="1.4" />
            <path d="M50 84L42 106M50 84L58 106M44 92L56 90" stroke="#8C342B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M58 90C68 74 78 66 86 58" stroke="#8C342B" strokeWidth="2.4" fill="none" />
          </svg>
        ) : (
          <WoodcutPortrait id={portrait} staticMode className="w-[88%] h-full max-h-36" />
        )}
      </div>

      {/* Caption footer */}
      <div className="relative z-10 w-full text-center border-t border-[#3B2E23]/40 pt-1">
        <div className="font-display text-[10px] font-bold tracking-wider text-[#1F1812] leading-tight truncate">
          {arcanaName}
        </div>
        <div className="text-[9px] italic text-[#4D3B2B] truncate leading-tight">
          {subtitle || title}
        </div>
        <span className="sr-only">{symbol}</span>
      </div>
    </div>
  );
};

export const TarotCardBack: React.FC<{ className?: string }> = ({ className = 'w-36 h-56' }) => (
  <div
    className={`${className} relative rounded-sm border-2 border-[#C49547] bg-[#231B15] flex items-center justify-center shadow-2xl overflow-hidden`}
  >
    <div className="absolute inset-1.5 border border-[#C49547]/65" />
    <div
      className="absolute inset-3 opacity-35"
      style={{
        backgroundImage:
          'repeating-linear-gradient(45deg, #C49547 0, #C49547 1px, transparent 1px, transparent 8px), repeating-linear-gradient(-45deg, #C49547 0, #C49547 1px, transparent 1px, transparent 8px)',
      }}
    />
    <svg viewBox="0 0 64 64" className="relative z-10 w-14 h-14 text-[#D6AB54]">
      <circle cx="32" cy="32" r="24" fill="#1F1812" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 2" />
      <path d="M32 13L35 28L50 32L35 36L32 51L29 36L14 32L29 28Z" fill="currentColor" fillOpacity="0.82" />
      <circle cx="32" cy="32" r="3" fill="#1F1812" />
    </svg>
  </div>
);
