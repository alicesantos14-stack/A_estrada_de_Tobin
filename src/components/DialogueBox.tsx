import React, { useEffect, useState } from 'react';
import {
  ChoiceOption,
  ExpressionId,
  InquiryOption,
  ItemId,
  MemoryId,
  PortraitId,
} from '../game/types';
import { ITEMS_META, MEMORIES_META } from '../game/storyData';
import { detectExpressionFromText, EXPRESSION_LABEL } from '../game/expressions';
import { WoodcutPortrait } from './WoodcutPortrait';
import { KeyMarkIcon, ShadowMarkIcon, SurpriseMarkIcon } from './Icons';
import { ArrowRight, Loader2, Lock, MessageSquare, Sparkles, Square, Volume2, X } from 'lucide-react';
import { sound } from '../game/audio';
import { parseSpeechSegments, ROLE_LABELS, TtsState, tts } from '../game/tts';

export interface ConsequenceSummary {
  text: string;
  mark?: 'key' | 'shadow' | 'surprise';
  markCount?: number;
  gainedItem?: ItemId;
  lostItem?: ItemId;
  gainedMemory?: MemoryId;
  offerBaronBranch?: boolean;
  dynamicNote?: string;
}

interface DialogueBoxProps {
  speaker: string;
  portrait: PortraitId;
  text: string;
  mode: 'prop' | 'npc' | 'inquiry' | 'outcome' | 'return';
  inquiries?: InquiryOption[];
  choices?: ChoiceOption[];
  playerItems: ItemId[];
  consequence?: ConsequenceSummary | null;
  onSelectInquiry?: (inq: InquiryOption) => void;
  onSelectChoice?: (choice: ChoiceOption) => void;
  onContinueAfterOutcome?: (takeBaronDetour?: boolean) => void;
  onClose?: () => void;
  onLiveExpression?: (state: {
    portrait: PortraitId;
    expression: ExpressionId;
    isSpeaking: boolean;
    speakFrame: number;
  }) => void;
  customReturnActions?: { label: string; sub?: string; onClick: () => void; accent?: 'gold' | 'crimson' }[];
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  speaker,
  portrait,
  text,
  mode,
  inquiries = [],
  choices = [],
  playerItems,
  consequence,
  onSelectInquiry,
  onSelectChoice,
  onContinueAfterOutcome,
  onClose,
  onLiveExpression,
  customReturnActions,
}) => {
  const fullText = mode === 'outcome' && consequence ? consequence.text : text;
  const targetExpression = detectExpressionFromText(
    fullText,
    fullText,
    mode,
    mode === 'outcome' ? consequence?.mark : undefined
  );
  const [displayedLen, setDisplayedLen] = useState(0);
  const [voiceState, setVoiceState] = useState<TtsState>(() => tts.getState());
  const [voiceTick, setVoiceTick] = useState(0);

  useEffect(() => tts.subscribe(setVoiceState), []);

  // Stop speech cleanly when dialogue closes/unmounts
  useEffect(() => {
    return () => {
      tts.stop();
    };
  }, []);

  // Split line into multi-voice segments (fixed Narrador for descriptions + character voice for quoted falas!)
  const segments = React.useMemo(
    () => parseSpeechSegments(fullText, mode, portrait, speaker, targetExpression),
    [fullText, mode, portrait, speaker, targetExpression]
  );

  // Speak line automatically when text or role changes
  useEffect(() => {
    if (segments.length === 0) return;
    void tts.speakSegments(segments);
  }, [segments]);

  useEffect(() => {
    setDisplayedLen(0);
    if (!fullText) return;
    let i = 0;
    const stepMs = fullText.length > 260 ? 10 : 14;
    const timer = window.setInterval(() => {
      i += 2;
      if (i >= fullText.length) {
        setDisplayedLen(fullText.length);
        window.clearInterval(timer);
      } else {
        setDisplayedLen(i);
        if (i % 6 === 0) sound.playTypeTick();
      }
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [fullText]);

  const isTyping = displayedLen < fullText.length;
  const isVoiceSpeaking = voiceState.speaking;
  const isVoiceLoading = voiceState.loading;
  const isCharacterVoiceSpeaking =
    isVoiceSpeaking && voiceState.activeRole !== null && voiceState.activeRole !== 'narrator';
  const hasAnyCharSegment = segments.some((s) => s.role !== 'narrator');

  // Keep mouth/gesture animation running while Cartesia audio plays even after text prints
  useEffect(() => {
    if (!isCharacterVoiceSpeaking) return;
    const id = window.setInterval(() => setVoiceTick((t) => (t + 1) % 3), 130);
    return () => window.clearInterval(id);
  }, [isCharacterVoiceSpeaking]);

  const visibleSlice = fullText.slice(0, displayedLen);
  const currentExpression = detectExpressionFromText(
    visibleSlice,
    fullText,
    mode,
    mode === 'outcome' ? consequence?.mark : undefined
  );
  // Move character mouth while character voice speaks, or during typing when no audio voice is active
  const isAnimatingSpeech = isCharacterVoiceSpeaking || (isTyping && !isVoiceSpeaking && hasAnyCharSegment);
  const speakFrame = isCharacterVoiceSpeaking
    ? voiceTick
    : isAnimatingSpeech
    ? Math.floor(displayedLen / 3) % 3
    : 0;

  useEffect(() => {
    onLiveExpression?.({
      portrait,
      expression: currentExpression,
      isSpeaking: isAnimatingSpeech,
      speakFrame,
    });
  }, [portrait, currentExpression, isAnimatingSpeech, speakFrame, onLiveExpression]);

  const finishTyping = () => {
    if (isTyping) setDisplayedLen(fullText.length);
  };

  const handleToggleVoice = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isVoiceSpeaking || isVoiceLoading) {
      tts.stop();
    } else {
      void tts.speakSegments(segments, { force: true });
    }
  };

  const activeRoleLabel = voiceState.activeRole ? ROLE_LABELS[voiceState.activeRole] : null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 p-2 sm:p-4 flex justify-center pointer-events-none animate-fade-up"
      role="dialog"
      aria-label={`Diálogo com ${speaker}`}
    >
      <div
        className="short-dialogue-panel pointer-events-auto relative w-full max-w-5xl parchment-dark woodcut-border-gold rounded-sm text-[#EAE0C8] p-3 sm:p-4 max-h-[60vh] flex flex-col gap-3 overflow-y-auto parchment-scroll"
        onClick={finishTyping}
      >
        {/* Top row: Portrait + Speaker + Text */}
        <div className="flex gap-3 sm:gap-4 items-start">
          <WoodcutPortrait
            id={portrait}
            expression={currentExpression}
            isSpeaking={isAnimatingSpeech}
            speakFrame={speakFrame}
            className="w-16 h-20 sm:w-28 sm:h-33 block shadow-md"
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 border-b border-[#B58A42]/35 pb-1.5 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-display text-sm sm:text-base font-bold tracking-wider text-[#E6C36B] truncate">
                  {speaker}
                </h3>
                <span className="text-[11px] italic text-[#C9BDA6]/85 whitespace-nowrap">
                  · {EXPRESSION_LABEL[currentExpression]}
                </span>
                {(isVoiceSpeaking || isVoiceLoading) && activeRoleLabel ? (
                  <span className="hidden sm:inline text-[11px] text-[#E6C36B] whitespace-nowrap">
                    · {activeRoleLabel}
                    {voiceState.activeVoiceName ? ` (${voiceState.activeVoiceName})` : ''}
                  </span>
                ) : !hasAnyCharSegment ? (
                  <span className="hidden sm:inline text-[11px] text-[#D6AB54]/85 whitespace-nowrap">
                    · Narrador
                  </span>
                ) : null}
                {mode === 'prop' && (
                  <span className="text-[11px] text-[#C9BDA6]/70 whitespace-nowrap">· inspeção</span>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className="p-1 text-[#D6AB54] hover:text-[#F5E7C1] transition-colors cursor-pointer"
                  aria-label={isVoiceSpeaking ? 'Parar leitura' : 'Ouvir fala'}
                  title={
                    voiceState.activeVoiceName && (isVoiceSpeaking || isVoiceLoading)
                      ? `Voz Cartesia: ${voiceState.activeVoiceName}`
                      : hasAnyCharSegment
                      ? 'Ouvir narrador e falas dos personagens'
                      : 'Ouvir com o Narrador fixo'
                  }
                >
                  {isVoiceLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isVoiceSpeaking ? (
                    <Square className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                {(mode === 'prop' || mode === 'npc' || mode === 'inquiry') && onClose && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      tts.stop();
                      onClose();
                    }}
                    className="p-1 text-[#C9BDA6] hover:text-[#EAE0C8] transition-colors cursor-pointer"
                    aria-label="Fechar diálogo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-[15.5px] leading-relaxed text-[#EFE6D2] whitespace-pre-line">
              {fullText.slice(0, displayedLen)}
              {isTyping && <span className="inline-block w-2 h-4 bg-[#D6AB54]/80 ml-0.5 align-middle" />}
            </p>

            {/* Consequence gains summary */}
            {mode === 'outcome' && consequence && !isTyping && (
              <div className="mt-3 pt-2.5 border-t border-[#B58A42]/30 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                {consequence.mark && (
                  <span
                    className={`inline-flex items-center gap-1.5 font-display font-semibold tracking-wide ${
                      consequence.mark === 'key'
                        ? 'text-[#E6C36B]'
                        : consequence.mark === 'shadow'
                        ? 'text-[#C49088]'
                        : 'text-[#9CB7C9]'
                    }`}
                  >
                    {consequence.mark === 'key' && <KeyMarkIcon className="w-4 h-4" />}
                    {consequence.mark === 'shadow' && <ShadowMarkIcon className="w-4 h-4" />}
                    {consequence.mark === 'surprise' && <SurpriseMarkIcon className="w-4 h-4" />}
                    +{consequence.markCount || 1}{' '}
                    {consequence.mark === 'key'
                      ? (consequence.markCount || 1) > 1 ? 'Chaves' : 'Chave'
                      : consequence.mark === 'shadow'
                      ? 'Sombra'
                      : 'Surpresa'}
                  </span>
                )}
                {consequence.gainedItem && (
                  <span className="text-[#B8D49E] font-medium">
                    Item: {ITEMS_META[consequence.gainedItem].name}
                  </span>
                )}
                {consequence.lostItem && (
                  <span className="text-[#D49B8C] font-medium">
                    Entregou: {ITEMS_META[consequence.lostItem].name}
                  </span>
                )}
                {consequence.gainedMemory && (
                  <span className="text-[#D6C5A3] italic">
                    Memória: {MEMORIES_META[consequence.gainedMemory].label}
                  </span>
                )}
              </div>
            )}

            {mode === 'outcome' && consequence?.dynamicNote && !isTyping && (
              <p className="mt-2 text-xs italic text-[#D9BE80]">
                {consequence.dynamicNote}
              </p>
            )}
          </div>
        </div>

        {/* Optional investigation inquiries */}
        {!isTyping && (mode === 'npc' || mode === 'inquiry') && inquiries.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1 border-t border-[#B58A42]/20">
            {inquiries.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sound.playCardFlip();
                  onSelectInquiry?.(inq);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#D6C5A3] hover:text-[#F0E2BE] bg-[#30261D] hover:bg-[#3C2F24] border border-[#8A6D3C]/50 px-3 py-1.5 rounded-sm transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#D6AB54]" />
                {inq.label}
              </button>
            ))}
          </div>
        )}

        {/* Choice buttons A / B / C / D / E */}
        {!isTyping && (mode === 'npc' || mode === 'inquiry') && choices.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {choices.map((ch) => {
              const locked = Boolean(ch.requiresItem && !playerItems.includes(ch.requiresItem));
              const isSpecialE = ch.letter === 'E';
              const isUnlockedItem = Boolean(ch.requiresItem && playerItems.includes(ch.requiresItem));

              return (
                <button
                  key={ch.letter}
                  type="button"
                  disabled={locked}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!locked) {
                      onSelectChoice?.(ch);
                    }
                  }}
                  className={`text-left px-3 py-2.5 rounded-sm border transition-all duration-150 flex items-start gap-2.5 min-h-[44px] ${
                    locked
                      ? 'bg-[#1D1611]/70 border-[#4A3B2E]/50 text-[#8F806E] cursor-not-allowed'
                      : isUnlockedItem
                      ? 'bg-[#3A2E1A] hover:bg-[#493920] border-[#D6AB54] text-[#F5E7C1] cursor-pointer shadow-md'
                      : isSpecialE
                      ? 'bg-[#2B3038] hover:bg-[#363D47] border-[#7892A6] text-[#E6EDF2] cursor-pointer'
                      : 'bg-[#2B221A] hover:bg-[#382C21] border-[#6E5634]/70 hover:border-[#D6AB54] text-[#EFE6D2] cursor-pointer'
                  }`}
                >
                  <span
                    className={`font-display text-xs font-bold w-6 h-6 shrink-0 flex items-center justify-center rounded-sm border ${
                      locked
                        ? 'border-[#594736] text-[#7D6E5C]'
                        : isUnlockedItem
                        ? 'border-[#D6AB54] bg-[#D6AB54] text-[#1F1812]'
                        : 'border-[#B58A42]/70 text-[#E6C36B]'
                    }`}
                  >
                    {ch.letter}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-[13.5px] leading-snug">{ch.label}</div>
                    {ch.requiresItem && (
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] opacity-85">
                        {locked ? (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>Requer: {ITEMS_META[ch.requiresItem].name}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3 text-[#E6C36B]" />
                            <span className="text-[#E6C36B]">
                              Usa {ITEMS_META[ch.requiresItem].name}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Custom return path actions */}
        {!isTyping && mode === 'return' && customReturnActions && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#B58A42]/30">
            {customReturnActions.map((act, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  act.onClick();
                }}
                className={`px-4 py-2 rounded-sm font-display text-xs font-semibold tracking-wider border transition-colors cursor-pointer min-h-[42px] ${
                  act.accent === 'crimson'
                    ? 'bg-[#5E2822] hover:bg-[#73322B] border-[#B8574A] text-[#F5E7C1]'
                    : 'bg-[#3C2F1C] hover:bg-[#4F3D22] border-[#D6AB54] text-[#F5E7C1]'
                }`}
              >
                {act.label}
                {act.sub && <span className="block font-serif font-normal text-[11px] opacity-85">{act.sub}</span>}
              </button>
            ))}
          </div>
        )}

        {/* Continue button after prop inspection or choice outcome */}
        {!isTyping && mode === 'prop' && onClose && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="px-4 py-2 rounded-sm bg-[#3C2F1C] hover:bg-[#4E3D23] border border-[#D6AB54] font-display text-xs font-semibold tracking-wider text-[#F5E7C1] cursor-pointer whitespace-nowrap"
            >
              Continuar explorando
            </button>
          </div>
        )}

        {!isTyping && mode === 'outcome' && onContinueAfterOutcome && (
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            {consequence?.offerBaronBranch && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onContinueAfterOutcome(true);
                }}
                className="px-4 py-2 rounded-sm bg-[#5E2822] hover:bg-[#73322B] border border-[#C96B59] font-display text-xs font-semibold tracking-wider text-[#F5E7C1] cursor-pointer whitespace-nowrap"
              >
                Desvio: Casa do Barão
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onContinueAfterOutcome(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#D6AB54] hover:bg-[#E2BC6C] border border-[#1F1812] font-display text-xs font-bold tracking-wider text-[#1F1812] cursor-pointer whitespace-nowrap"
            >
              <span>{consequence?.offerBaronBranch ? 'Seguir pela estrada' : 'Avançar'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
