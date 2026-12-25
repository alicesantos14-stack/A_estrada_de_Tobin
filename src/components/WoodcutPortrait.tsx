import React, { useEffect, useRef } from 'react';
import { ExpressionId, PortraitId } from '../game/types';
import {
  drawPuppetCharacter,
  PUPPET_SPRITE_IDS,
  PuppetSpriteId,
} from '../game/cutoutAnimator';
import { drawWatercolorMigalhaPortrait } from '../game/migalhaRenderer';

interface WoodcutPortraitProps {
  id: PortraitId;
  className?: string;
  expression?: ExpressionId;
  isSpeaking?: boolean;
  speakFrame?: number;
  staticMode?: boolean;
}

// Soft watercolor parchment backing matching each emotional tone
const MOOD_BG: Record<ExpressionId, string> = {
  neutral: 'radial-gradient(circle at 50% 42%, #F6ECD6 0%, #DFCFA8 100%)',
  happy: 'radial-gradient(circle at 50% 38%, #FBF1D0 0%, #E6CC8C 100%)',
  sad: 'radial-gradient(circle at 50% 45%, #DDE2E3 0%, #AAB6BC 100%)',
  angry: 'radial-gradient(circle at 50% 42%, #F0D3C6 0%, #C99180 100%)',
  surprised: 'radial-gradient(circle at 50% 40%, #FCF4D9 0%, #E4CFA0 100%)',
  mysterious: 'radial-gradient(circle at 50% 42%, #D4CFC2 0%, #9E9788 100%)',
  stern: 'radial-gradient(circle at 50% 42%, #E2DACB 0%, #B8AE9B 100%)',
};

export const WoodcutPortrait: React.FC<WoodcutPortraitProps> = ({
  id,
  className = 'w-20 h-24',
  expression = 'neutral',
  isSpeaking = false,
  speakFrame = 0,
  staticMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ id, expression, isSpeaking, speakFrame });
  stateRef.current = { id, expression, isSpeaking, speakFrame };

  const hasPuppet = PUPPET_SPRITE_IDS.has(id);
  const hasRealImg = hasPuppet || id === 'migalha';
  const useLiveCanvas = !staticMode && hasRealImg;

  useEffect(() => {
    if (!useLiveCanvas) return;
    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const rect = canvas.getBoundingClientRect();
          const cw = Math.max(64, Math.round(rect.width));
          const ch = Math.max(80, Math.round(rect.height));
          if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
            canvas.width = Math.round(cw * dpr);
            canvas.height = Math.round(ch * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cw, ch);

          const t = (now - start) * 0.001;
          const st = stateRef.current;
          const filter =
            st.expression === 'sad'
              ? 'sepia(0.18) saturate(0.76) brightness(0.95) contrast(1.04)'
              : st.expression === 'mysterious'
              ? 'sepia(0.14) contrast(1.08) brightness(0.92) saturate(0.88)'
              : st.expression === 'angry'
              ? 'sepia(0.08) contrast(1.1) saturate(1.06) brightness(0.98)'
              : 'contrast(1.03) saturate(0.98)';

          if (st.id === 'migalha') {
            drawWatercolorMigalhaPortrait(
              ctx,
              cw,
              ch,
              t,
              st.expression,
              st.isSpeaking,
              st.speakFrame
            );
          } else {
            drawPuppetCharacter(ctx, st.id as PuppetSpriteId, cw * 0.5, ch - 4, {
              height: ch * 0.88,
              facing: 1,
              moving: st.isSpeaking && (st.expression === 'happy' || st.expression === 'surprised'),
              walkPhase: t * 5.2,
              time: t,
              expression: st.expression,
              isSpeaking: st.isSpeaking,
              speakFrame: st.speakFrame,
              filter,
            });
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [useLiveCanvas]);

  return (
    <div
      className={`${className} shrink-0 relative rounded-sm overflow-hidden border-2 border-[#231814] shadow-[0_3px_10px_rgba(12,8,5,0.45)] select-none`}
      style={{ background: MOOD_BG[expression] }}
      role="img"
      aria-label={`Retrato animado de ${id} (${expression})`}
    >
      {/* Inner double woodcut gold hairline */}
      <div className="absolute inset-[3px] border border-[#8E6F3A]/55 pointer-events-none z-20 rounded-[1px]" />

      {/* Subtle inked radial speed-lines when surprised */}
      {expression === 'surprised' && (
        <svg viewBox="0 0 100 120" className="absolute inset-0 w-full h-full pointer-events-none opacity-45">
          <g stroke="#8E5E2A" strokeWidth="1.6" strokeLinecap="round">
            <line x1="50" y1="8" x2="50" y2="20" />
            <line x1="16" y1="18" x2="26" y2="26" />
            <line x1="84" y1="18" x2="74" y2="26" />
            <line x1="8" y1="48" x2="18" y2="50" />
            <line x1="92" y1="48" x2="82" y2="50" />
          </g>
        </svg>
      )}

      {/* Animated real hand-drawn character portrait (or crisp static sprite in Tarot cards) */}
      {staticMode && hasRealImg ? (
        <div className="w-full h-full flex items-end justify-center p-1 pb-0.5 relative z-10">
          <img
            src={`/assets/sprites/${id}.png`}
            alt={id}
            draggable={false}
            className="w-full h-full object-contain object-bottom drop-shadow-[0_2px_2px_rgba(30,20,14,0.28)]"
          />
        </div>
      ) : useLiveCanvas ? (
        <canvas
          ref={canvasRef}
          className="w-full h-full block relative z-10"
        />
      ) : id === 'nevoal' ? (
        <div
          className="w-full h-full flex items-end justify-center p-1 transition-transform duration-200"
          style={{
            transform: isSpeaking ? 'translateY(-3px) rotate(2deg)' : 'translateY(0)',
          }}
        >
          <svg viewBox="0 0 100 108" className="w-full h-full">
            <g stroke="#261B15" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              {/* Pale crescent moon halo behind Nevoal */}
              <circle cx="50" cy="34" r="22" fill="#DCE4E8" opacity="0.55" stroke="none" />
              {/* Antennae */}
              <path d="M42 42Q24 18 14 28" fill="none" stroke="#5A332A" strokeWidth="2" />
              <path d="M58 42Q76 18 86 28" fill="none" stroke="#5A332A" strokeWidth="2" />
              {/* Pincers */}
              <path d="M30 62C12 52 10 34 24 34C28 34 26 44 22 44C26 48 34 50 38 58Z" fill="#9E4B39" />
              <path d="M70 62C88 52 90 34 76 34C72 34 74 44 78 44C74 48 66 50 62 58Z" fill="#9E4B39" />
              {/* Segmented crayfish body */}
              <ellipse cx="50" cy="68" rx="18" ry="26" fill="#A8523E" />
              <path d="M35 58Q50 63 65 58M34 70Q50 75 66 70M36 82Q50 86 64 82" fill="none" stroke="#4D261D" strokeWidth="2" />
              {/* Wise dark eyes */}
              <circle cx="42" cy="48" r="3.8" fill="#1F1612" />
              <circle cx="58" cy="48" r="3.8" fill="#1F1612" />
              <circle cx="41" cy="47" r="1.2" fill="#FAF0D2" stroke="none" />
              <circle cx="57" cy="47" r="1.2" fill="#FAF0D2" stroke="none" />
            </g>
          </svg>
        </div>
      ) : (
        <div className="w-full h-full flex items-end justify-center p-1">
          <svg viewBox="0 0 100 108" className="w-full h-full">
            <g stroke="#261B15" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M26 104V40H74V104Z" fill="#7D786F" />
              <path d="M52 40H74V104H52Z" fill="#5C5851" stroke="none" />
              <path d="M26 104V40H74V104Z" fill="none" />
              <path d="M18 40L50 12L82 40Z" fill="#424852" />
              <path d="M72 8L48 38H62L38 72" fill="none" stroke="#F6CE5E" strokeWidth="5" />
              <rect x="42" y="56" width="16" height="22" rx="2" fill="#E38A30" />
            </g>
          </svg>
        </div>
      )}

      {/* Subtle parchment bottom edge vignette */}
      <div className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-[#231814]/25 to-transparent pointer-events-none" />
    </div>
  );
};
