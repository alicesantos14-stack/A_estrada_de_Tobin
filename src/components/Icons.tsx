import React from 'react';
import { ItemId } from '../game/types';

export const KeyMarkIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <img
    src="/assets/ui/mark_key.png"
    alt="Chave"
    draggable={false}
    className={`${className} object-contain inline-block select-none`}
  />
);

export const ShadowMarkIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <img
    src="/assets/ui/mark_shadow.png"
    alt="Sombra"
    draggable={false}
    className={`${className} object-contain inline-block select-none`}
  />
);

export const SurpriseMarkIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <img
    src="/assets/ui/mark_surprise.png"
    alt="Surpresa"
    draggable={false}
    className={`${className} object-contain inline-block select-none`}
  />
);

const REAL_ITEM_ICON: Partial<Record<ItemId, string>> = {
  broto_bran: '/assets/items/broto_bran.png',
  pagina_livro: '/assets/items/pagina_livro.png',
  pao_florencia: '/assets/items/pao_florencia.png',
  fivela_brunilda: '/assets/items/fivela_brunilda.png',
  lanterna_ansel: '/assets/items/lanterna_ansel.png',
  frasco_estela: '/assets/items/frasco_estela.png',
};

/**
 * Hand-illustrated item sprites extracted from the game's watercolor sheets,
 * with a matching inked iron-buckle emblem for Fivela de Brunilda.
 */
export const ItemIcon: React.FC<{ itemId: ItemId; className?: string }> = ({
  itemId,
  className = 'w-7 h-7',
}) => {
  const realSrc = REAL_ITEM_ICON[itemId];
  if (realSrc) {
    return (
      <img
        src={realSrc}
        alt={itemId}
        draggable={false}
        className={`${className} object-contain select-none drop-shadow-[0_1px_2px_rgba(20,14,10,0.35)]`}
      />
    );
  }

  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="#1E1712" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="7.5" width="20" height="17" rx="2.5" fill="#9AA2A6" />
      <rect x="11" y="11.5" width="10" height="9" rx="1" fill="#1E1712" fillOpacity="0.22" />
      <path d="M6 16H17.5" stroke="#D6AB54" strokeWidth="2.2" />
      <circle cx="9" cy="10.5" r="1" fill="#EFE5CC" stroke="none" />
    </svg>
  );
};

export const TobinEmblem: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
    {/* Heraldic shield & castle turret crest inspired by attached medieval icons sheet */}
    <circle cx="48" cy="48" r="44" stroke="#D6AB54" strokeWidth="1.6" strokeOpacity="0.82" />
    <circle cx="48" cy="48" r="39" stroke="#D6AB54" strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.55" />
    {/* Sketched turret keep */}
    <path d="M34 62V40H62V62Z" fill="#2A2018" stroke="#EAE0C8" strokeWidth="1.8" />
    <path d="M31 40V33H37V36H42V33H54V36H59V33H65V40Z" fill="#D6AB54" stroke="#1E1712" strokeWidth="1.4" />
    {/* Glowing arched door */}
    <path d="M42 62V50C42 45 54 45 54 50V62Z" fill="#F2BE5C" />
    {/* Banner flag */}
    <path d="M48 33V16" stroke="#EAE0C8" strokeWidth="2" />
    <path d="M48 16L64 21L48 26Z" fill="#A6382C" stroke="#EAE0C8" strokeWidth="1.2" />
    {/* Crossed key & sword beneath */}
    <path d="M26 74L70 74" stroke="#D6AB54" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="34" cy="74" r="3.2" fill="#1F1812" stroke="#D6AB54" strokeWidth="1.6" />
    <path d="M62 74V78M66 74V77" stroke="#D6AB54" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
