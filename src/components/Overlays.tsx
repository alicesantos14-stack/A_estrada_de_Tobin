import React, { useEffect, useState } from 'react';
import {
  EndingData,
  PlayerProgress,
  PortraitId,
  SaveSlot,
  SceneNodeId,
} from '../game/types';
import {
  GRIMOIRE_ORDER,
  ITEMS_META,
  MAIN_ROAD_NODES,
  MEMORIES_META,
  SCENES,
  TOTAL_MARKS_TO_GOAL,
} from '../game/storyData';
import {
  ItemIcon,
  KeyMarkIcon,
  ShadowMarkIcon,
  SurpriseMarkIcon,
} from './Icons';
import { TarotCardView } from './TarotCardView';
import { Loader2, RotateCcw, Save, Square, Trash2, Volume2, X } from 'lucide-react';
import { TtsState, tts } from '../game/tts';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-4xl',
}) => (
  <div
    className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#120D09]/78 animate-fade-in"
    onClick={onClose}
  >
    <div
      className={`w-full ${maxWidth} parchment-dark woodcut-border-gold rounded-sm p-4 sm:p-6 text-[#EAE0C8] max-h-[88vh] flex flex-col`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#B58A42]/35 pb-3 mb-4 shrink-0">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#F2E5C6]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[#C7B89B] mt-0.5 italic">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-[#C7B89B] hover:text-[#F5EBD4] cursor-pointer"
          aria-label="Fechar janela"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="overflow-y-auto parchment-scroll pr-1 flex-1">{children}</div>
    </div>
  </div>
);

export const SheetModal: React.FC<{
  progress: PlayerProgress;
  onClose: () => void;
  onOpenSave: () => void;
}> = ({ progress, onClose, onOpenSave }) => {
  const routeLabel =
    progress.route === 'fundavale'
      ? 'Fundavale'
      : progress.route === 'barao'
      ? 'Casa do Barão'
      : 'Estrada Principal';

  return (
    <ModalShell
      title="Ficha do Viajante"
      subtitle={`Caminho atual: ${routeLabel} · ${SCENES[progress.currentNode].numberLabel}`}
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5">
        {/* Marks breakdown */}
        <section>
          <h3 className="font-display text-xs tracking-[0.18em] text-[#D6AB54] mb-2">
            Marcas da Estrada
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="border border-[#6E5634]/60 bg-[#1B1510]/60 p-3 rounded-sm">
              <div className="flex items-center gap-1.5 text-[#E6C36B] font-display text-xs">
                <KeyMarkIcon className="w-4 h-4" />
                <span>Chaves</span>
              </div>
              <div className="font-display text-2xl font-bold tabular-nums mt-1 text-[#F5EBD4]">
                {progress.marks.key}
              </div>
              <div className="text-[11px] text-[#BCAE92]">
                Meta final: {TOTAL_MARKS_TO_GOAL.key}
              </div>
            </div>
            <div className="border border-[#6E5634]/60 bg-[#1B1510]/60 p-3 rounded-sm">
              <div className="flex items-center gap-1.5 text-[#C49088] font-display text-xs">
                <ShadowMarkIcon className="w-4 h-4" />
                <span>Sombras</span>
              </div>
              <div className="font-display text-2xl font-bold tabular-nums mt-1 text-[#F5EBD4]">
                {progress.marks.shadow}
              </div>
              <div className="text-[11px] text-[#BCAE92]">
                Limite: {TOTAL_MARKS_TO_GOAL.shadow}
              </div>
            </div>
            <div className="border border-[#6E5634]/60 bg-[#1B1510]/60 p-3 rounded-sm">
              <div className="flex items-center gap-1.5 text-[#9CB7C9] font-display text-xs">
                <SurpriseMarkIcon className="w-4 h-4" />
                <span>Surpresas</span>
              </div>
              <div className="font-display text-2xl font-bold tabular-nums mt-1 text-[#F5EBD4]">
                {progress.marks.surprise}
              </div>
              <div className="text-[11px] text-[#BCAE92]">
                Meta final: {TOTAL_MARKS_TO_GOAL.surprise}
              </div>
            </div>
          </div>
        </section>

        {/* Inventory */}
        <section>
          <h3 className="font-display text-xs tracking-[0.18em] text-[#D6AB54] mb-2">
            Trouxa de Tobin ({progress.items.length})
          </h3>
          {progress.items.length === 0 ? (
            <p className="text-xs italic text-[#B8A98E] py-3 border-t border-[#6E5634]/30">
              Apenas o pão duro, meia vela e a lembrança da mãe. Novos dons desbloqueiam opções E nos capítulos seguintes.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {progress.items.map((itemId) => {
                const item = ITEMS_META[itemId];
                return (
                  <div
                    key={itemId}
                    className="flex items-start gap-3 p-2.5 border border-[#8A6D3C]/50 bg-[#2C231B] rounded-sm"
                  >
                    <div className="w-10 h-10 shrink-0 rounded-sm border border-[#B58A42]/50 bg-[#1E1712] flex items-center justify-center text-[#E6C36B]">
                      <ItemIcon itemId={itemId} className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-xs font-bold text-[#F5EBD4]">
                        {item.name}
                      </div>
                      <p className="text-[11px] text-[#CFC1A6] leading-snug mt-0.5">
                        {item.shortDesc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Memories */}
        <section>
          <h3 className="font-display text-xs tracking-[0.18em] text-[#D6AB54] mb-2">
            Memórias Guardadas ({progress.memories.length})
          </h3>
          {progress.memories.length === 0 ? (
            <p className="text-xs italic text-[#B8A98E] py-3 border-t border-[#6E5634]/30">
              Nenhuma lembrança marcante registrada ainda.
            </p>
          ) : (
            <div className="divide-y divide-[#6E5634]/35 border-t border-b border-[#6E5634]/35">
              {progress.memories.map((memId) => {
                const mem = MEMORIES_META[memId];
                return (
                  <div key={memId} className="py-2 flex items-baseline justify-between gap-3">
                    <span
                      className={`font-display text-xs font-semibold ${
                        mem.tone === 'light'
                          ? 'text-[#E6C36B]'
                          : mem.tone === 'dark'
                          ? 'text-[#D48D80]'
                          : 'text-[#CFC1A6]'
                      }`}
                    >
                      {mem.label}
                    </span>
                    <span className="text-[11px] text-[#BFB096] italic text-right">
                      {mem.effectHint}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSave();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#3C2F1C] hover:bg-[#4F3D22] border border-[#D6AB54] font-display text-xs font-semibold tracking-wider text-[#F5E7C1] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Gerenciar Salvamentos
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export const MapModal: React.FC<{
  progress: PlayerProgress;
  onClose: () => void;
}> = ({ progress, onClose }) => {
  const visited = new Set(progress.visitedNodes);

  return (
    <ModalShell
      title="Mapa da Estrada"
      subtitle="Prólogo, Capítulos 1 a 21, caminhos secretos e o retorno até a Mesa de Morvan"
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {MAIN_ROAD_NODES.map((nodeId) => {
            const sc = SCENES[nodeId];
            const isCurrent = progress.currentNode === nodeId;
            const isVisited = visited.has(nodeId);
            const isSkipped =
              progress.skipCh15Ch16 && (nodeId === 'ch15' || nodeId === 'ch16');

            return (
              <div
                key={nodeId}
                className={`p-2 rounded-sm border text-left transition-colors ${
                  isCurrent
                    ? 'bg-[#46361D] border-[#E6C36B] text-[#FFF4D4]'
                    : isSkipped
                    ? 'bg-[#1F1814]/50 border-[#4F3E32]/40 text-[#7D6E5D] line-through'
                    : isVisited
                    ? 'bg-[#2B221A] border-[#8A6D3C]/70 text-[#E6D9BE]'
                    : 'bg-[#1B1510]/60 border-[#403227]/60 text-[#8F816B]'
                }`}
              >
                <div className="font-display text-[10px] tracking-wider opacity-85">
                  {sc.romanNumeral}
                </div>
                <div className="text-[11px] font-medium truncate leading-tight mt-0.5">
                  {sc.title}
                </div>
              </div>
            );
          })}
        </div>

        {/* Secret branches summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#B58A42]/30">
          <div className="p-3 rounded-sm border border-[#6E5634]/60 bg-[#201914]">
            <div className="font-display text-xs text-[#D6AB54]">
              Caminho 1 · Ficar em Fundavale
            </div>
            <p className="text-[11px] text-[#BFB096] mt-1">
              Aberto na opção E do Capítulo 6. Estado:{' '}
              {visited.has('branch_fundavale_carta') ? 'Visitado' : 'Não percorrido'}
            </p>
          </div>
          <div className="p-3 rounded-sm border border-[#6E5634]/60 bg-[#201914]">
            <div className="font-display text-xs text-[#D48D80]">
              Caminho 2 · Casa do Barão antes da hora
            </div>
            <p className="text-[11px] text-[#BFB096] mt-1">
              Desvio opcional após a opção A do Capítulo 7. Estado:{' '}
              {visited.has('branch_barao_hospede') ? 'Visitado' : 'Não percorrido'}
            </p>
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

const GRIMOIRE_CARD_PORTRAIT: Partial<Record<SceneNodeId, PortraitId>> = {
  prologue: 'tobin',
  ch1: 'morvan',
  ch2: 'serafina',
  ch3: 'florencia',
  ch4: 'castor',
  ch5: 'benedito',
  ch6: 'rosalina',
  ch7: 'brunilda',
  ch8: 'alba',
  ch9: 'ansel',
  ch10: 'fortuna',
  ch11: 'verena',
  ch12: 'simao',
  ch13: 'ceifeiro',
  ch14: 'celina',
  ch15: 'barao',
  ch16: 'torre',
  ch17: 'estela',
  ch18: 'nevoal',
  ch19: 'solana',
  ch20: 'gabriela',
  ch21: 'dancarina',
};

export const GrimoireModal: React.FC<{
  unlockedCards: string[];
  onClose: () => void;
}> = ({ unlockedCards, onClose }) => {
  const unlockedSet = new Set(unlockedCards);
  const count = GRIMOIRE_ORDER.filter((id) => unlockedSet.has(id)).length;

  return (
    <ModalShell
      title="Grimório de Figuras"
      subtitle={`${count} de ${GRIMOIRE_ORDER.length} arcanos revelados ao longo das suas jornadas`}
      onClose={onClose}
      maxWidth="max-w-5xl"
    >
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 justify-items-center">
        {GRIMOIRE_ORDER.map((id: SceneNodeId) => {
          const sc = SCENES[id];
          const cardPortrait = GRIMOIRE_CARD_PORTRAIT[id] ?? sc.portrait;
          return (
            <TarotCardView
              key={id}
              romanNumeral={sc.romanNumeral}
              title={sc.title}
              arcanaName={sc.arcanaName}
              portrait={cardPortrait}
              accentColor={sc.theme.accent}
              symbol={sc.cardSymbol}
              unlocked={unlockedSet.has(id)}
              className="w-24 h-38 sm:w-28 sm:h-44"
            />
          );
        })}
      </div>
    </ModalShell>
  );
};

export const SavesModal: React.FC<{
  slots: SaveSlot[];
  onSaveSlot: (slotId: 'slot1' | 'slot2' | 'slot3') => void;
  onLoadSlot: (slotId: SaveSlot['slotId']) => void;
  onDeleteSlot: (slotId: SaveSlot['slotId']) => void;
  canSaveCurrent: boolean;
  onClose: () => void;
}> = ({ slots, onSaveSlot, onLoadSlot, onDeleteSlot, canSaveCurrent, onClose }) => (
  <ModalShell
    title="Caminhos Salvos"
    subtitle="Salve em até 3 ramos para explorar Fundavale, o Barão e finais diferentes sem perder o progresso"
    onClose={onClose}
    maxWidth="max-w-2xl"
  >
    <div className="space-y-3">
      {slots.map((slot) => {
        const d = slot.data;
        const sc = d ? SCENES[d.currentNode] : null;
        return (
          <div
            key={slot.slotId}
            className="p-3 rounded-sm border border-[#7A6136]/60 bg-[#251D17] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="font-display text-xs font-bold tracking-wider text-[#E6C36B]">
                {slot.name}
              </div>
              {d && sc ? (
                <div className="text-xs text-[#E3D6BC] mt-0.5 tabular-nums">
                  {sc.numberLabel}: {sc.title} · Chave {d.marks.key} · Sombra {d.marks.shadow} · Surpresa {d.marks.surprise}
                </div>
              ) : (
                <div className="text-xs italic text-[#9C8D74] mt-0.5">
                  Vazio
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canSaveCurrent && slot.slotId !== 'auto' && (
                <button
                  type="button"
                  onClick={() => onSaveSlot(slot.slotId as 'slot1' | 'slot2' | 'slot3')}
                  className="px-3 py-1.5 rounded-sm bg-[#3C2F1C] hover:bg-[#4F3D22] border border-[#D6AB54] text-xs font-display font-semibold text-[#F5E7C1] cursor-pointer"
                >
                  Salvar
                </button>
              )}
              {d && (
                <>
                  <button
                    type="button"
                    onClick={() => onLoadSlot(slot.slotId)}
                    className="px-3 py-1.5 rounded-sm bg-[#D6AB54] hover:bg-[#E2BC6C] text-xs font-display font-bold text-[#1F1812] cursor-pointer"
                  >
                    Carregar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSlot(slot.slotId)}
                    className="p-1.5 text-[#B58A7E] hover:text-[#E69D8C] cursor-pointer"
                    aria-label={`Apagar ${slot.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </ModalShell>
);

export const EndingModal: React.FC<{
  ending: EndingData;
  progress: PlayerProgress;
  onRetryFromCh15: () => void;
  onRestart: () => void;
  onOpenGrimoire: () => void;
}> = ({ ending, progress, onRetryFromCh15, onRestart, onOpenGrimoire }) => {
  const [voiceState, setVoiceState] = useState<TtsState>(() => tts.getState());
  const narrationText = `${ending.title}. ${ending.description} ${ending.epilogue}`;
  const isReading = (voiceState.speaking || voiceState.loading) && voiceState.activeRole === 'narrator';

  useEffect(() => tts.subscribe(setVoiceState), []);

  useEffect(() => {
    void tts.speak(narrationText, 'narrator', 'neutral');
    return () => {
      tts.stop();
    };
  }, [narrationText]);

  const handleToggleNarration = () => {
    if (isReading) {
      tts.stop();
    } else {
      void tts.speak(narrationText, 'narrator', 'neutral', { force: true });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120D09]/88 animate-fade-in">
      <div className="w-full max-w-3xl parchment-dark woodcut-border-gold rounded-sm p-5 sm:p-8 text-[#EAE0C8] max-h-[92vh] overflow-y-auto parchment-scroll flex flex-col sm:flex-row gap-6 items-center">
        {/* Ending Tarot Plate */}
        <TarotCardView
          romanNumeral={ending.romanNumeral}
          title={ending.title}
          arcanaName={ending.arcanaLabel}
          portrait={
            ending.id === 'botas_barao'
              ? 'barao'
              : ending.id === 'rei_tan_tans'
              ? 'migalha'
              : ending.id === 'leitor_caminhos'
              ? 'morvan'
              : ending.id === 'sapateiro_fundavale'
              ? 'florencia'
              : 'tobin'
          }
          accentColor={ending.accentColor}
          className="w-40 h-60 shrink-0"
        />

        <div className="flex-1 text-center sm:text-left space-y-3">
          <div className="font-display text-[11px] tracking-[0.2em] text-[#D6AB54]">
            {ending.isPathEnding ? 'Final de Caminho' : 'Fim da Estrada'} · {ending.subtitle}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5EBD4]">
            {ending.title}
          </h2>
          <p className="text-sm sm:text-base text-[#EFE6D2] font-medium leading-relaxed">
            {ending.description}
          </p>
          <p className="text-xs sm:text-sm italic text-[#D2C3A7] leading-relaxed">
            {ending.epilogue}
          </p>

          {/* Marks summary */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 border-t border-[#B58A42]/30 text-xs tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#E6C36B]">
              <KeyMarkIcon className="w-4 h-4" />
              {progress.marks.key} Chaves
            </span>
            <span className="inline-flex items-center gap-1 text-[#C49088]">
              <ShadowMarkIcon className="w-4 h-4" />
              {progress.marks.shadow} Sombras
            </span>
            <span className="inline-flex items-center gap-1 text-[#9CB7C9]">
              <SurpriseMarkIcon className="w-4 h-4" />
              {progress.marks.surprise} Surpresas
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-3">
            <button
              type="button"
              onClick={handleToggleNarration}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#2D231B] hover:bg-[#3B2E23] border border-[#D6AB54]/70 font-display text-xs font-semibold tracking-wider text-[#E6C36B] cursor-pointer"
            >
              {voiceState.loading && voiceState.activeRole === 'narrator' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isReading ? (
                <Square className="w-3 h-3 fill-current" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              {isReading ? 'Parar narrador' : 'Ouvir epílogo'}
            </button>
            {ending.canRetryFromCh15 && (
              <button
                type="button"
                onClick={onRetryFromCh15}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#8C342B] hover:bg-[#A64035] border border-[#E6B8A2] font-display text-xs font-bold tracking-wider text-[#F5EBD4] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Recomeçar do Capítulo 15
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="px-5 py-2 rounded-sm bg-[#D6AB54] hover:bg-[#E2BC6C] border border-[#1F1812] font-display text-xs font-bold tracking-wider text-[#1F1812] cursor-pointer"
            >
              Nova Jornada
            </button>
            <button
              type="button"
              onClick={onOpenGrimoire}
              className="px-4 py-2 rounded-sm bg-[#2D231B] hover:bg-[#3B2E23] border border-[#B58A42]/70 font-display text-xs font-semibold tracking-wider text-[#EFE6D2] cursor-pointer"
            >
              Grimório
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
