import React, { useEffect, useState } from 'react';
import { ChoiceOption } from '../game/types';
import { TarotCardBack, TarotCardView } from './TarotCardView';
import { SCENES } from '../game/storyData';
import { sound } from '../game/audio';
import { tts } from '../game/tts';
import { Volume2 } from 'lucide-react';

interface MorvanTableProps {
  onResolve: (choice: ChoiceOption) => void;
}

const SPREAD = [
  {
    id: 'past',
    position: 'Passado',
    title: 'Cinco de Espadas',
    arcanaName: 'Cinco de Espadas',
    romanNumeral: 'V',
    special: 'five_swords' as const,
    reading:
      'O que ficou na praça de Valmora: a moeda na lama, as brigas pequenas e o orgulho de quem nunca olhava nos olhos.',
  },
  {
    id: 'present',
    position: 'Presente',
    title: 'Oito de Taças',
    arcanaName: 'Oito de Taças',
    romanNumeral: 'VIII',
    special: 'eight_cups' as const,
    reading:
      'O viajante que vira as costas às taças já cheias para subir a montanha em busca daquilo que realmente falta.',
  },
  {
    id: 'future',
    position: 'Futuro',
    title: 'Criança sob o Sol',
    arcanaName: 'O Sol',
    romanNumeral: 'XIX',
    special: 'sun_child' as const,
    reading:
      'O recomeço inteiro à luz aberta — sem botas para esconder o rosto e sem medo de dizer o próprio nome.',
  },
];

export const MorvanTable: React.FC<MorvanTableProps> = ({ onResolve }) => {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const allFlipped = SPREAD.every((c) => flipped[c.id]);
  const tableChoices = SCENES.morvan_table.choices;

  useEffect(() => {
    void tts.speakSegments([
      { role: 'morvan', text: 'Tobin deve voltar a Valmora?', expression: 'mysterious' },
      { role: 'narrator', text: 'Vire as três figuras sobre o pano para ler o caminho de volta.', expression: 'neutral' },
    ]);
    return () => {
      tts.stop();
    };
  }, []);

  const toggleCard = (id: string) => {
    if (flipped[id]) return;
    sound.playCardFlip();
    setFlipped((prev) => ({ ...prev, [id]: true }));
    const card = SPREAD.find((c) => c.id === id);
    if (card) {
      void tts.speak(`${card.position}: ${card.title}. ${card.reading}`, 'narrator', 'mysterious');
    }
  };

  const revealAll = () => {
    sound.playCardFlip();
    setFlipped({ past: true, present: true, future: true });
    void tts.speakSegments(
      SPREAD.map((c) => ({
        role: 'narrator' as const,
        text: `${c.position}: ${c.title}. ${c.reading}`,
        expression: 'mysterious' as const,
      }))
    );
  };

  const replayIntro = () => {
    void tts.speakSegments(
      allFlipped
        ? SPREAD.map((c) => ({
            role: 'narrator' as const,
            text: `${c.position}: ${c.title}. ${c.reading}`,
            expression: 'mysterious' as const,
          }))
        : [
            { role: 'morvan', text: 'Tobin deve voltar a Valmora?', expression: 'mysterious' },
            { role: 'narrator', text: 'Vire as três figuras sobre o pano para ler o caminho de volta.', expression: 'neutral' },
          ],
      { force: true }
    );
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-6 bg-[#140F0B]/80 animate-fade-in">
      <div className="w-full max-w-4xl parchment-dark woodcut-border-gold rounded-sm p-4 sm:p-6 text-[#EAE0C8] max-h-[92vh] overflow-y-auto parchment-scroll flex flex-col items-center gap-4">
        <div className="text-center max-w-xl">
          <div className="font-display text-[11px] tracking-[0.22em] text-[#D6AB54]">
            A Mesa de Morvan · 78 Figuras
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F5EBD4] mt-1">
            "Tobin deve voltar a Valmora?"
          </h2>
          <p className="text-xs sm:text-sm text-[#CFC1A6] mt-1 italic">
            {allFlipped
              ? 'As três cartas estão abertas. Faça sua última leitura.'
              : 'Vire as três figuras sobre o pano para ler o caminho de volta.'}
          </p>
          <button
            type="button"
            onClick={replayIntro}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#2D231B] hover:bg-[#3B2E23] border border-[#D6AB54]/60 text-[11px] font-display tracking-wider text-[#E6C36B] cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Ouvir leitura
          </button>
        </div>

        {/* 3-card interactive tarot spread */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 items-start w-full max-w-2xl">
          {SPREAD.map((card) => {
            const isOpen = Boolean(flipped[card.id]);
            return (
              <div key={card.id} className="flex flex-col items-center gap-2">
                <div className="font-display text-[10px] sm:text-xs tracking-[0.18em] text-[#D6AB54]">
                  {card.position}
                </div>
                <button
                  type="button"
                  onClick={() => toggleCard(card.id)}
                  className="tarot-perspective w-24 h-36 sm:w-36 sm:h-54 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AB54]"
                  aria-label={`Virar carta de ${card.position}: ${card.title}`}
                >
                  <div className={`tarot-card-inner relative w-full h-full ${isOpen ? 'is-flipped' : ''}`}>
                    <div className="tarot-face absolute inset-0">
                      <TarotCardBack className="w-full h-full" />
                    </div>
                    <div className="tarot-face tarot-face-front absolute inset-0">
                      <TarotCardView
                        romanNumeral={card.romanNumeral}
                        title={card.title}
                        arcanaName={card.arcanaName}
                        specialIllustration={card.special}
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                </button>
                <p
                  className={`text-[11px] sm:text-xs text-center leading-snug text-[#D6C7AA] min-h-[3.2em] transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {card.reading}
                </p>
              </div>
            );
          })}
        </div>

        {!allFlipped ? (
          <button
            type="button"
            onClick={revealAll}
            className="px-5 py-2 rounded-sm bg-[#3C2F1C] hover:bg-[#4F3D22] border border-[#D6AB54] font-display text-xs font-semibold tracking-wider text-[#F5E7C1] cursor-pointer"
          >
            Virar todas as cartas
          </button>
        ) : (
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#B58A42]/30 animate-fade-up">
            {tableChoices.map((choice) => (
              <button
                key={choice.letter}
                type="button"
                onClick={() => onResolve(choice)}
                className="text-left px-3.5 py-2.5 rounded-sm bg-[#2B221A] hover:bg-[#3D2F20] border border-[#8A6D3C]/70 hover:border-[#D6AB54] text-[#F5EBD4] flex items-start gap-2.5 transition-colors cursor-pointer min-h-[46px]"
              >
                <span className="font-display text-xs font-bold w-6 h-6 shrink-0 flex items-center justify-center rounded-sm border border-[#D6AB54] text-[#E6C36B]">
                  {choice.letter}
                </span>
                <span className="text-xs sm:text-sm leading-snug">{choice.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
