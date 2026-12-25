/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Hand,
  Map as MapIcon,
  Mic,
  MicOff,
  RotateCw,
  Save,
  ScrollText,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameCanvas, NearbyTarget } from './components/GameCanvas';
import { ConsequenceSummary, DialogueBox } from './components/DialogueBox';
import {
  KeyMarkIcon,
  ShadowMarkIcon,
  SurpriseMarkIcon,
} from './components/Icons';
import { MorvanTable } from './components/MorvanTable';
import {
  EndingModal,
  GrimoireModal,
  MapModal,
  SavesModal,
  SheetModal,
} from './components/Overlays';
import {
  ENDINGS,
  PROLOGUE_ACTS,
  resolveEnding,
  SCENES,
} from './game/storyData';
import {
  ChoiceOption,
  EndingId,
  ExpressionId,
  InquiryOption,
  ItemId,
  MemoryId,
  PlayerProgress,
  PortraitId,
  SaveSlot,
  SceneNodeId,
  ScreenMode,
} from './game/types';
import {
  createInitialProgress,
  deleteSlot,
  getAllSlots,
  getUnlockedCardsGlobal,
  loadFromSlot,
  mergeUnlockedCards,
  saveToSlot,
} from './game/storage';
import { sound } from './game/audio';
import { ROLE_LABELS, TtsState, tts } from './game/tts';

type ActiveModal = 'none' | 'sheet' | 'map' | 'grimoire' | 'saves';

export default function App() {
  const [screen, setScreen] = useState<ScreenMode>('TITLE');
  const [progress, setProgress] = useState<PlayerProgress>(() => createInitialProgress());
  const [globalCards, setGlobalCards] = useState<string[]>(() => getUnlockedCardsGlobal());
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [voiceState, setVoiceState] = useState<TtsState>(() => tts.getState());
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [slots, setSlots] = useState<SaveSlot[]>(() => getAllSlots());
  const [hasAutoSave, setHasAutoSave] = useState<boolean>(() => Boolean(loadFromSlot('auto')));
  const [toast, setToast] = useState<string | null>(null);

  // Portrait orientation gate for mobile devices
  const [isPortrait, setIsPortrait] = useState(false);
  const [dismissPortraitWarn, setDismissPortraitWarn] = useState(false);

  // Prologue playback state
  const [prologueAct, setPrologueAct] = useState(0);
  const [prologueActProgress, setPrologueActProgress] = useState(0);

  // Scene transition curtain
  const [sceneFlash, setSceneFlash] = useState(false);

  // Exploration & dialogue state
  const [nearby, setNearby] = useState<NearbyTarget>(null);
  const [dialogueState, setDialogueState] = useState<{
    open: boolean;
    mode: 'prop' | 'npc' | 'inquiry' | 'outcome' | 'return';
    speaker: string;
    portrait: PlayerProgress['currentNode'] extends never ? never : typeof SCENES['prologue']['portrait'];
    text: string;
    consequence: ConsequenceSummary | null;
    pendingNextNode?: SceneNodeId;
    pendingEnding?: EndingId;
  }>({
    open: false,
    mode: 'npc',
    speaker: '',
    portrait: 'tobin',
    text: '',
    consequence: null,
  });

  // Track if Tobin earned Solana's red ribbon on his walking stick
  const hasRedRibbon = Boolean(progress.choicesMade['ch19'] === 'B');
  const hasLantern = progress.items.includes('lanterna_ansel');

  // Touch movement ref
  const touchMoveRef = useRef<number>(0);

  // Live dialogue expression ref for zero-rerender world puppet animation
  const liveSpeakRef = useRef<{
    portrait: PortraitId;
    expression: ExpressionId;
    isSpeaking: boolean;
    speakFrame: number;
  } | null>(null);

  const handleLiveExpression = useCallback(
    (state: {
      portrait: PortraitId;
      expression: ExpressionId;
      isSpeaking: boolean;
      speakFrame: number;
    }) => {
      liveSpeakRef.current = state;
    },
    []
  );

  // Toast helper
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  // Subscribe to Cartesia voice engine, unlock on user gesture, & sync mute state
  useEffect(() => {
    const unsub = tts.subscribe(setVoiceState);
    tts.setUnconfiguredHandler(() => {
      showToast('Configure CARTESIA_API_KEY em Secrets para ativar as vozes.');
    });
    tts.setErrorHandler((msg) => {
      showToast(msg);
    });
    const unlockGesture = () => {
      tts.unlock();
      sound.unlock();
    };
    window.addEventListener('pointerdown', unlockGesture, { passive: true });
    window.addEventListener('keydown', unlockGesture);
    void tts.checkStatus();
    return () => {
      window.removeEventListener('pointerdown', unlockGesture);
      window.removeEventListener('keydown', unlockGesture);
      unsub();
      tts.setUnconfiguredHandler(null);
      tts.setErrorHandler(null);
      tts.stop();
    };
  }, [showToast]);

  useEffect(() => {
    tts.syncGlobalMute(muted);
  }, [muted]);

  const toggleVoices = useCallback(() => {
    const next = tts.toggleEnabled();
    if (next && tts.getState().configured !== false) {
      showToast('Vozes Cartesia ativadas.');
    } else if (!next) {
      showToast('Vozes desativadas.');
    }
  }, [showToast]);

  // Detect portrait orientation on small screens
  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 760;
      setIsPortrait(portrait);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Animate 3-act Prologue sequence automatically
  useEffect(() => {
    if (screen !== 'PROLOGUE') return;
    let rafId = 0;
    let actStart = performance.now();
    let curAct = prologueAct;

    const tick = (now: number) => {
      const act = PROLOGUE_ACTS[curAct];
      if (!act) {
        setScreen('PLAYING');
        setProgress((prev) => {
          const updated = { ...prev, sawPrologue: true, currentNode: 'prologue' as SceneNodeId };
          saveToSlot('auto', updated);
          setHasAutoSave(true);
          return updated;
        });
        return;
      }
      const elapsed = (now - actStart) / 1000;
      const p = Math.min(1, elapsed / act.durationSec);
      setPrologueActProgress(p);

      // Wait politely for active Cartesia voice line to finish (up to +10s safety cap)
      const voiceDone = !tts.isBusy() || elapsed >= act.durationSec + 10;
      if (p >= 1 && voiceDone) {
        if (curAct < PROLOGUE_ACTS.length - 1) {
          curAct += 1;
          actStart = now;
          setPrologueAct(curAct);
          setPrologueActProgress(0);
          sound.playCardFlip();
        } else {
          sound.playDoorCreak();
          setScreen('PLAYING');
          setProgress((prev) => {
            const updated = { ...prev, sawPrologue: true, currentNode: 'prologue' as SceneNodeId };
            saveToSlot('auto', updated);
            setHasAutoSave(true);
            return updated;
          });
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [screen, prologueAct]);

  // Escape key closes modals or active prop/npc dialogue
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeModal !== 'none') {
          setActiveModal('none');
        } else if (
          dialogueState.open &&
          (dialogueState.mode === 'prop' ||
            dialogueState.mode === 'npc' ||
            dialogueState.mode === 'inquiry')
        ) {
          setDialogueState((d) => ({ ...d, open: false }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, dialogueState.open, dialogueState.mode]);

  const currentScene = useMemo(() => {
    const base = SCENES[progress.currentNode] || SCENES.prologue;
    // Dynamic Chapter 17 tweak when the Baron already fell
    if (base.id === 'ch17' && progress.memories.includes('barao_caiu')) {
      return {
        ...base,
        introText:
          'À beira de um lago calmo, uma serva libertada da torre do Barão lava o ombro machucado de Tobin.',
        speaker: 'Serva Libertada & Estela',
      };
    }
    return base;
  }, [progress.currentNode, progress.memories]);

  // Multi-voice Prologue reading: Narrador fixo + Guarda + Tobin
  useEffect(() => {
    if (screen !== 'PROLOGUE') return;
    const act = PROLOGUE_ACTS[prologueAct];
    if (!act) return;
    if (act.voiceLines && act.voiceLines.length > 0) {
      void tts.speakSegments(act.voiceLines);
    } else {
      void tts.speak(`${act.caption} ${act.subCaption}`, 'narrator', 'neutral');
    }
  }, [screen, prologueAct]);

  // Ensure no voice plays automatically on entering a gameplay scene; voices only start after Interagir
  useEffect(() => {
    if (screen === 'PLAYING' && !dialogueState.open) {
      tts.stop();
    }
  }, [screen, currentScene.id]);

  // Smooth transition to next scene
  const transitionToNode = useCallback(
    (nextId: SceneNodeId, overrides?: Partial<PlayerProgress>) => {
      tts.stop();
      setSceneFlash(true);
      sound.playCardFlip();
      window.setTimeout(() => {
        setDialogueState((d) => ({ ...d, open: false, consequence: null }));
        setProgress((prev) => {
          const base = { ...prev, ...overrides };
          let targetNode = nextId;
          // Skip Chapters 15 and 16 if the Baron's tower already fell in Branch 2
          if (base.skipCh15Ch16 && (targetNode === 'ch15' || targetNode === 'ch16')) {
            targetNode = 'ch17';
          }
          const nextScene = SCENES[targetNode];
          const visited = base.visitedNodes.includes(targetNode)
            ? base.visitedNodes
            : [...base.visitedNodes, targetNode];
          const unlocked = base.unlockedCards.includes(targetNode)
            ? base.unlockedCards
            : [...base.unlockedCards, targetNode];
          const nextProgress: PlayerProgress = {
            ...base,
            currentNode: targetNode,
            visitedNodes: visited,
            unlockedCards: unlocked,
            playerX: nextScene.startX,
            updatedAt: Date.now(),
          };
          saveToSlot('auto', nextProgress);
          setHasAutoSave(true);
          setGlobalCards(mergeUnlockedCards(unlocked));
          return nextProgress;
        });

        if (nextId === 'morvan_table') {
          setScreen('MORVAN_TABLE');
        } else {
          setScreen('PLAYING');
        }

        window.setTimeout(() => setSceneFlash(false), 180);
      }, 220);
    },
    []
  );

  // Trigger a new game with animated prologue
  const startNewGame = useCallback(() => {
    sound.unlock();
    sound.playBell(392, 0.08, 0.9);
    tts.stop();
    const fresh = createInitialProgress();
    setProgress(fresh);
    setDialogueState((d) => ({ ...d, open: false, consequence: null }));
    setPrologueAct(0);
    setPrologueActProgress(0);
    setActiveModal('none');
    setScreen('PROLOGUE');
  }, []);

  const continueAutoSave = useCallback(() => {
    sound.unlock();
    const saved = loadFromSlot('auto');
    if (!saved) {
      startNewGame();
      return;
    }
    sound.playCardFlip();
    tts.stop();
    setProgress(saved);
    setDialogueState((d) => ({ ...d, open: false, consequence: null }));
    setActiveModal('none');
    if (saved.endingReached) {
      setScreen('ENDING');
    } else if (saved.currentNode === 'morvan_table') {
      setScreen('MORVAN_TABLE');
    } else {
      setScreen('PLAYING');
    }
  }, [startNewGame]);

  const skipPrologueToDoor = useCallback(() => {
    sound.unlock();
    sound.playDoorCreak();
    tts.stop();
    setScreen('PLAYING');
    setProgress((prev) => {
      const updated = { ...prev, sawPrologue: true, currentNode: 'prologue' as SceneNodeId };
      saveToSlot('auto', updated);
      setHasAutoSave(true);
      return updated;
    });
  }, []);

  const advancePrologueAct = useCallback(() => {
    sound.unlock();
    sound.playCardFlip();
    if (prologueAct < PROLOGUE_ACTS.length - 1) {
      setPrologueAct((prev) => prev + 1);
      setPrologueActProgress(0);
    } else {
      skipPrologueToDoor();
    }
  }, [prologueAct, skipPrologueToDoor]);

  // Open NPC or prop dialogue
  const handleInteract = useCallback(
    (target: NearbyTarget) => {
      if (!target || screen !== 'PLAYING' || dialogueState.open) return;
      sound.unlock();

      if (target.kind === 'prop') {
        const prop = target.prop;
        if (prop.sound === 'bell') sound.playBell(520, 0.08, 0.8);
        else if (prop.sound === 'knock') sound.playKnock();
        else if (prop.sound === 'coin') sound.playCoin();
        else if (prop.sound === 'creak') sound.playDoorCreak();
        else sound.playCardFlip();

        setDialogueState({
          open: true,
          mode: 'prop',
          speaker: prop.dialogueSpeaker || prop.label,
          portrait: prop.dialoguePortrait || 'tobin',
          text: prop.text,
          consequence: null,
        });
        return;
      }

      // Return path dynamic encounters!
      if (currentScene.isReturn) {
        sound.playBell(415, 0.06, 0.7);
        setDialogueState({
          open: true,
          mode: 'return',
          speaker: currentScene.speaker,
          portrait: currentScene.portrait,
          text: getReturnText(currentScene.id, progress.memories),
          consequence: null,
        });
        return;
      }

      // Normal chapter NPC encounter
      sound.playBell(440, 0.06, 0.5);
      setDialogueState({
        open: true,
        mode: 'npc',
        speaker: currentScene.speaker,
        portrait: currentScene.portrait,
        text: `${currentScene.introText}\n\n${currentScene.npcGreeting}`,
        consequence: null,
      });
    },
    [currentScene, dialogueState.open, progress.memories, screen]
  );

  const handleSelectInquiry = useCallback((inq: InquiryOption) => {
    setDialogueState((prev) => ({
      ...prev,
      mode: 'inquiry',
      speaker: inq.speaker,
      portrait: inq.portrait,
      text: inq.response,
    }));
  }, []);

  // Process choice selection with exact cross-chapter modifiers from the attached script
  const handleSelectChoice = useCallback(
    (choice: ChoiceOption) => {
      sound.unlock();
      let mark = choice.mark;
      let markCount = choice.markCount || 1;
      let outcomeText = choice.outcomeText;
      let dynamicNote: string | undefined;
      let skip15_16 = progress.skipCh15Ch16;

      // Apply exact cross-chapter narrative rules
      if (choice.modifierKey === 'cap14_no_broto') {
        if (!progress.items.includes('broto_bran')) {
          mark = 'shadow';
          outcomeText =
            'Sem o Broto de Bran para dar vida ao tempero, a sopa sai fria diante dos quatro reis. Celina apenas suspira.';
          dynamicNote = 'Consequência cruzada: sem o Broto de Bran (Cap. 1), esta escolha vale Sombra.';
        }
      } else if (choice.modifierKey === 'cap15_fuga_sozinho') {
        if (progress.memories.includes('fuga_sozinho_barao')) {
          mark = 'shadow';
          outcomeText =
            'Os servos lembram de quando Tobin fugiu sozinho no Caminho 2 e não confiam em suas palavras.';
          dynamicNote = 'Consequência cruzada: fugiu sozinho da Casa do Barão.';
        }
      } else if (choice.modifierKey === 'cap16_ivo_grato') {
        if (progress.memories.includes('ivo_grato')) {
          mark = undefined;
          outcomeText =
            'Tobin volta pelo tesouro, mas Ivo o puxa pela gola a tempo antes do teto cair — sem perder o fôlego nem ganhar Sombra.';
          dynamicNote = 'Consequência cruzada: memória "Ivo grato" anulou a Sombra.';
        }
      } else if (choice.modifierKey === 'cap18_marga_calada') {
        if (progress.memories.includes('marga_calada')) {
          outcomeText =
            'Antes que a névoa cedesse, Tobin precisou parar e pedir perdão a Marga em voz alta. Só então cada passo voltou a firmar.';
          dynamicNote = 'Consequência cruzada: memória "Marga calada" foi redimida.';
        }
      } else if (choice.modifierKey === 'cap21_sabe_deixou') {
        if (progress.memories.includes('sabe_o_que_deixou')) {
          mark = 'key';
          markCount = 2;
          dynamicNote = 'Consequência cruzada: "Sabe o que deixou" dobrou esta recompensa para 2 Chaves!';
        }
      } else if (choice.modifierKey === 'barao_torre_skip') {
        skip15_16 = true;
      }

      if (mark) sound.playMark(mark);
      else sound.playBell(480, 0.06, 0.5);

      const newMarks = { ...progress.marks };
      if (mark) newMarks[mark] += markCount;

      let newItems = [...progress.items];
      if (choice.loseItem) newItems = newItems.filter((i) => i !== choice.loseItem);
      if (choice.gainItem && !newItems.includes(choice.gainItem)) {
        newItems.push(choice.gainItem);
      }

      const newMemories = [...progress.memories];
      if (choice.gainMemory && !newMemories.includes(choice.gainMemory)) {
        newMemories.push(choice.gainMemory);
      }

      const nextProgress: PlayerProgress = {
        ...progress,
        marks: newMarks,
        items: newItems,
        memories: newMemories,
        route: choice.setRoute || progress.route,
        choicesMade: { ...progress.choicesMade, [currentScene.id]: choice.letter },
        skipCh15Ch16: skip15_16,
        updatedAt: Date.now(),
      };
      setProgress(nextProgress);
      saveToSlot('auto', nextProgress);
      setHasAutoSave(true);

      setDialogueState({
        open: true,
        mode: 'outcome',
        speaker: currentScene.speaker,
        portrait: currentScene.portrait,
        text: outcomeText,
        consequence: {
          text: outcomeText,
          mark,
          markCount,
          gainedItem: choice.gainItem,
          lostItem: choice.loseItem,
          gainedMemory: choice.gainMemory,
          offerBaronBranch: choice.isConditionalBranchTrigger === 'barao_desvio',
          dynamicNote,
        },
        pendingNextNode: choice.nextNode || currentScene.defaultNext,
        pendingEnding: choice.ending,
      });
    },
    [currentScene, progress]
  );

  const handleContinueAfterOutcome = useCallback(
    (takeBaronDetour?: boolean) => {
      if (takeBaronDetour) {
        transitionToNode('branch_barao_hospede', { route: 'barao' });
        return;
      }
      if (dialogueState.pendingEnding) {
        sound.playEndingChord();
        setProgress((prev) => {
          const updated = { ...prev, endingReached: dialogueState.pendingEnding };
          saveToSlot('auto', updated);
          return updated;
        });
        setDialogueState((d) => ({ ...d, open: false }));
        setScreen('ENDING');
        return;
      }
      if (dialogueState.pendingNextNode) {
        transitionToNode(dialogueState.pendingNextNode);
      } else {
        setDialogueState((d) => ({ ...d, open: false }));
      }
    },
    [dialogueState.pendingEnding, dialogueState.pendingNextNode, transitionToNode]
  );

  // Return path custom actions
  const buildReturnActions = () => {
    const mems = progress.memories;
    if (progress.currentNode === 'return_castor') {
      if (mems.includes('castor_ofendido')) {
        return [
          {
            label: 'A · Pedir desculpas e ouvir a história',
            sub: 'O portão abre sem marca',
            onClick: () => {
              sound.playBell(420, 0.06, 0.6);
              transitionToNode('return_pomar');
            },
          },
          {
            label: 'B · Pular o muro',
            sub: '+1 Sombra',
            accent: 'crimson' as const,
            onClick: () => {
              sound.playMark('shadow');
              transitionToNode('return_pomar', {
                marks: { ...progress.marks, shadow: progress.marks.shadow + 1 },
              });
            },
          },
        ];
      }
      if (mems.includes('castor_aliado')) {
        return [
          {
            label: 'Aceitar o cavalo e o lume aceso',
            sub: '+1 Chave',
            onClick: () => {
              sound.playMark('key');
              transitionToNode('return_pomar', {
                marks: { ...progress.marks, key: progress.marks.key + 1 },
              });
            },
          },
        ];
      }
      return [
        {
          label: 'Seguir rumo ao pomar',
          onClick: () => transitionToNode('return_pomar'),
        },
      ];
    }

    if (progress.currentNode === 'return_pomar') {
      if (mems.includes('florencia_magoada')) {
        return [
          {
            label: 'Despedir-se de Florência como devia',
            sub: 'As trepadeiras cedem passagem',
            onClick: () => {
              sound.playBell(494, 0.07, 0.7);
              transitionToNode('return_morvan');
            },
          },
        ];
      }
      return [
        {
          label: 'Levar o pão da viagem e seguir até Morvan',
          onClick: () => {
            sound.playBell(523, 0.06, 0.6);
            transitionToNode('return_morvan');
          },
        },
      ];
    }

    if (progress.currentNode === 'return_morvan') {
      if (mems.includes('morvan_ferido')) {
        return [
          {
            label: 'A · Pedir perdão a Morvan',
            sub: 'As 78 figuras aparecem',
            onClick: () => {
              sound.playCardFlip();
              transitionToNode('morvan_table');
            },
          },
          {
            label: 'B · Ir embora',
            sub: 'Final: A Pergunta sem Resposta',
            accent: 'crimson' as const,
            onClick: () => {
              sound.playEndingChord();
              setDialogueState((d) => ({ ...d, open: false }));
              setProgress((prev) => {
                const updated = {
                  ...prev,
                  endingReached: 'pergunta_sem_resposta' as EndingId,
                };
                saveToSlot('auto', updated);
                return updated;
              });
              setScreen('ENDING');
            },
          },
        ];
      }
      return [
        {
          label: 'Entrar e sentar-se à Mesa de Morvan',
          sub: 'Tiragem das 3 figuras',
          onClick: () => {
            sound.playDoorCreak();
            transitionToNode('morvan_table');
          },
        },
      ];
    }

    return [];
  };

  // Resolve Morvan Table choice and calculate final ending!
  const handleMorvanChoice = useCallback(
    (choice: ChoiceOption) => {
      const nextMarks = { ...progress.marks };
      if (choice.mark) {
        nextMarks[choice.mark] += 1;
        sound.playMark(choice.mark);
      }
      const endingId = resolveEnding(nextMarks);
      const updated: PlayerProgress = {
        ...progress,
        marks: nextMarks,
        endingReached: endingId,
        choicesMade: { ...progress.choicesMade, morvan_table: choice.letter },
        updatedAt: Date.now(),
      };
      setProgress(updated);
      saveToSlot('auto', updated);
      sound.playEndingChord();
      setScreen('ENDING');
    },
    [progress]
  );

  // Special rule from attached script: "As Botas do Barão" lets player restart from Chapter 15!
  const handleRetryFromCh15 = useCallback(() => {
    sound.playDoorCreak();
    const resetMarks = {
      ...progress.marks,
      shadow: Math.max(0, progress.marks.shadow - 3),
    };
    transitionToNode('ch15', {
      marks: resetMarks,
      skipCh15Ch16: false,
      endingReached: undefined,
    });
  }, [progress.marks, transitionToNode]);

  // Save/load slot handlers
  const handleOpenSaves = () => {
    setSlots(getAllSlots());
    setActiveModal('saves');
  };

  const handleSaveSlot = (slotId: 'slot1' | 'slot2' | 'slot3') => {
    saveToSlot(slotId, progress);
    setSlots(getAllSlots());
    sound.playBell(520, 0.06, 0.5);
    showToast(`Jornada gravada em ${slotId === 'slot1' ? 'Ramo I' : slotId === 'slot2' ? 'Ramo II' : 'Ramo III'}.`);
  };

  const handleLoadSlot = (slotId: SaveSlot['slotId']) => {
    const loaded = loadFromSlot(slotId);
    if (!loaded) return;
    sound.playCardFlip();
    setProgress(loaded);
    setActiveModal('none');
    setDialogueState((d) => ({ ...d, open: false, consequence: null }));
    if (loaded.endingReached) setScreen('ENDING');
    else if (loaded.currentNode === 'morvan_table') setScreen('MORVAN_TABLE');
    else setScreen('PLAYING');
    showToast('Ramo carregado.');
  };

  const handleDeleteSlot = (slotId: SaveSlot['slotId']) => {
    deleteSlot(slotId);
    setSlots(getAllSlots());
    if (slotId === 'auto') setHasAutoSave(false);
  };

  const activeEnding = progress.endingReached
    ? ENDINGS[progress.endingReached]
    : ENDINGS[resolveEnding(progress.marks)];

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#1C1611] text-[#EAE0C8]">
      {/* Live 60fps Woodcut Canvas */}
      <GameCanvas
        mode={screen}
        scene={currentScene}
        initialX={progress.playerX || currentScene.startX}
        hasLantern={hasLantern}
        hasRedRibbon={hasRedRibbon}
        dialogueOpen={dialogueState.open || activeModal !== 'none'}
        prologueAct={prologueAct}
        prologueActProgress={prologueActProgress}
        touchMoveRef={touchMoveRef}
        liveSpeakRef={liveSpeakRef}
        onProximityChange={setNearby}
        onInteract={handleInteract}
      />

      {/* Theatrical scene transition curtain */}
      <div
        className={`fixed inset-0 z-50 bg-[#140F0B] pointer-events-none transition-opacity duration-200 ${
          sceneFlash ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Toast confirmation */}
      {toast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-sm parchment-dark woodcut-border-gold font-display text-xs tracking-wider text-[#F5E7C1] animate-fade-up pointer-events-none">
          {toast}
        </div>
      )}

      {/* Portrait mode recommendation overlay for mobile */}
      {isPortrait && !dismissPortraitWarn && (
        <div className="fixed inset-0 z-[60] bg-[#16110D]/95 flex flex-col items-center justify-center p-6 text-center gap-4 overflow-y-auto">
          <RotateCw className="w-10 h-10 text-[#D6AB54]" />
          <h2 className="font-display text-xl font-bold text-[#F5EBD4]">
            Gire o aparelho para a horizontal
          </h2>
          <p className="text-sm text-[#CFC1A6] max-w-xs leading-relaxed">
            A Estrada de Tobin foi ilustrada para tela widescreen (16:9), permitindo explorar os cenários lado a lado com Tobin e Migalha.
          </p>
          <button
            type="button"
            onClick={() => setDismissPortraitWarn(true)}
            className="mt-2 px-4 py-2 rounded-sm border border-[#B58A42]/70 text-xs font-display tracking-wider text-[#E6C36B] hover:bg-[#2C221A] cursor-pointer"
          >
            Continuar mesmo assim
          </button>
        </div>
      )}

      {/* TITLE SCREEN */}
      {screen === 'TITLE' && (
        <div className="fixed inset-0 z-20 flex flex-col justify-end overflow-y-auto pointer-events-auto">
          {/* Readability gradient scrim keeping Tobin & the cottage visible on the right */}
          <div className="fixed inset-0 bg-gradient-to-r from-[#140F0B]/88 via-[#140F0B]/48 to-transparent pointer-events-none" />
          <div className="fixed inset-0 bg-gradient-to-t from-[#120D09]/82 via-transparent to-transparent pointer-events-none" />

          {/* Floating audio & voice buttons so they never consume vertical layout space */}
          <div className="fixed top-3 right-3 z-30 flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleVoices}
              className={`p-2 rounded-sm bg-[#1F1812]/80 hover:bg-[#2E241C] border text-[#E6C36B] cursor-pointer touch-manipulation ${
                voiceState.enabled ? 'border-[#D6AB54]/80' : 'border-[#6E5634]/50 opacity-70'
              }`}
              title={
                voiceState.enabled
                  ? voiceState.narratorName
                    ? `Vozes Cartesia ligadas · Narrador: ${voiceState.narratorName}`
                    : 'Vozes Cartesia ligadas'
                  : 'Vozes Cartesia desligadas'
              }
              aria-label={voiceState.enabled ? 'Desativar vozes' : 'Ativar vozes'}
            >
              {voiceState.enabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMuted(sound.toggleMute())}
              className="p-2 rounded-sm bg-[#1F1812]/80 hover:bg-[#2E241C] border border-[#B58A42]/60 text-[#E6C36B] cursor-pointer touch-manipulation"
              aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative z-10 w-full max-w-2xl p-5 sm:p-10 short-title-wrap flex flex-col gap-4">
            <div className="flex flex-col items-start gap-1">
              <img
                src="/assets/ui/logo_tobin.png"
                alt="A Estrada de Tobin"
                draggable={false}
                className="h-24 sm:h-36 md:h-40 short-title-logo w-auto object-contain object-left drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)] select-none"
              />
              <div className="font-display text-[10px] sm:text-xs tracking-[0.24em] text-[#E6C36B] pl-1 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                Crônica em XXII Portas
              </div>
            </div>

            <p className="ultra-short-hide text-xs sm:text-base text-[#EFE6D2]/92 max-w-md drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] leading-relaxed">
              Um engraxate, um vira-lata chamado Migalha e uma estrada onde cada escolha vira uma carta pintada.
            </p>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-0.5">
              {hasAutoSave ? (
                <button
                  type="button"
                  onClick={continueAutoSave}
                  className="short-title-btn px-5 py-2.5 sm:px-6 sm:py-3 rounded-sm bg-[#D6AB54] hover:bg-[#E2BC6C] active:bg-[#C69842] border-2 border-[#1F1812] font-display text-xs sm:text-sm font-bold tracking-wider text-[#1F1812] shadow-xl cursor-pointer transition-colors touch-manipulation"
                >
                  Continuar Jornada
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startNewGame}
                  className="short-title-btn px-5 py-2.5 sm:px-6 sm:py-3 rounded-sm bg-[#D6AB54] hover:bg-[#E2BC6C] active:bg-[#C69842] border-2 border-[#1F1812] font-display text-xs sm:text-sm font-bold tracking-wider text-[#1F1812] shadow-xl cursor-pointer transition-colors touch-manipulation"
                >
                  Iniciar Prólogo
                </button>
              )}

              {hasAutoSave && (
                <button
                  type="button"
                  onClick={startNewGame}
                  className="short-title-btn px-4 py-2.5 sm:py-3 rounded-sm bg-[#241C16]/90 hover:bg-[#362A20] border border-[#B58A42]/75 font-display text-xs font-semibold tracking-wider text-[#F5EBD4] cursor-pointer touch-manipulation"
                >
                  Nova Jornada
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenSaves}
                className="short-title-btn px-4 py-2.5 sm:py-3 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border border-[#8A6D3C]/65 font-display text-xs font-semibold tracking-wider text-[#E6D9BE] cursor-pointer touch-manipulation"
              >
                Carregar
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('grimoire')}
                className="short-title-btn px-4 py-2.5 sm:py-3 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border border-[#8A6D3C]/65 font-display text-xs font-semibold tracking-wider text-[#E6D9BE] cursor-pointer touch-manipulation"
              >
                Grimório
              </button>
            </div>

            <div className="short-hide text-[11px] text-[#CFC1A6]/85 tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
              A/D ou Setas Mover · E/Espaço Interagir · Esc Fechar
            </div>
          </div>
        </div>
      )}

      {/* ANIMATED PROLOGUE ("O SALTO") */}
      {screen === 'PROLOGUE' && (
        <div className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none">
          {/* Top cinematic bar */}
          <div className="short-prologue-top flex items-center justify-between px-4 sm:px-8 py-3 bg-gradient-to-b from-[#140F0B]/90 to-transparent pointer-events-auto">
            <div>
              <div className="font-display text-[10px] tracking-[0.22em] text-[#D6AB54]">
                Prólogo · O Salto
              </div>
              <div className="font-display text-sm sm:text-base font-bold text-[#F5EBD4]">
                {PROLOGUE_ACTS[prologueAct].title}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVoices}
                className="p-1.5 rounded-sm bg-[#1A1410]/85 hover:bg-[#2B221A] border border-[#8A6D3C]/70 text-[#E6C36B] cursor-pointer"
                title={voiceState.enabled ? 'Desativar vozes' : 'Ativar vozes'}
                aria-label={voiceState.enabled ? 'Desativar vozes' : 'Ativar vozes'}
              >
                {voiceState.enabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={advancePrologueAct}
                className="px-3 py-1.5 rounded-sm bg-[#2B221A]/90 hover:bg-[#3C2F23] border border-[#B58A42]/70 font-display text-[11px] tracking-wider text-[#F5EBD4] cursor-pointer"
              >
                {prologueAct < PROLOGUE_ACTS.length - 1 ? 'Avançar' : 'Assumir controle'}
              </button>
              <button
                type="button"
                onClick={skipPrologueToDoor}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#1A1410]/85 hover:bg-[#2B221A] border border-[#6E5634]/70 font-display text-[11px] tracking-wider text-[#CFC1A6] cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                Pular
              </button>
            </div>
          </div>

          {/* Bottom cinematic caption bar */}
          <div className="short-prologue-bottom px-4 sm:px-10 pb-5 pt-10 bg-gradient-to-t from-[#120D09]/95 via-[#120D09]/72 to-transparent">
            <div className="max-w-3xl mx-auto text-center space-y-1.5">
              {(voiceState.speaking || voiceState.loading) && voiceState.activeRole && (
                <div className="font-display text-[10px] tracking-[0.2em] text-[#E6C36B]">
                  {ROLE_LABELS[voiceState.activeRole]}
                  {voiceState.activeVoiceName ? ` · ${voiceState.activeVoiceName}` : ''}
                </div>
              )}
              <p className="text-xs sm:text-base text-[#F5EBD4] leading-snug sm:leading-relaxed">
                {PROLOGUE_ACTS[prologueAct].caption}
              </p>
              <p className="ultra-short-hide text-[11px] sm:text-sm italic text-[#DECBA6] leading-relaxed">
                {PROLOGUE_ACTS[prologueAct].subCaption}
              </p>
              {/* Act progress indicators */}
              <div className="flex items-center justify-center gap-2 pt-2">
                {PROLOGUE_ACTS.map((act, idx) => (
                  <div
                    key={act.id}
                    className="h-1 w-14 rounded-full bg-[#4A3B2E] overflow-hidden"
                  >
                    <div
                      className="h-full bg-[#D6AB54]"
                      style={{
                        width:
                          idx < prologueAct
                            ? '100%'
                            : idx === prologueAct
                            ? `${Math.round(prologueActProgress * 100)}%`
                            : '0%',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY HUD */}
      {screen === 'PLAYING' && (
        <>
          <header className="fixed top-0 inset-x-0 z-20 flex items-center justify-between gap-2 px-3 sm:px-5 py-2 bg-gradient-to-b from-[#16100C]/92 via-[#16100C]/62 to-transparent pointer-events-none">
            {/* Scene title */}
            <div className="min-w-0">
              <div className="font-display text-[10px] tracking-[0.18em] text-[#D6AB54] truncate">
                {currentScene.numberLabel} · {currentScene.arcanaName}
              </div>
              <div className="font-display text-xs sm:text-sm font-bold text-[#F5EBD4] truncate">
                {currentScene.title}
              </div>
            </div>

            {/* Marks + Controls */}
            <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto shrink-0">
              {/* Quiet unboxed Mark counters */}
              <div className="hidden sm:flex items-center gap-3 pr-2 border-r border-[#B58A42]/35 text-xs tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#E6C36B]" title="Chaves">
                  <KeyMarkIcon className="w-3.5 h-3.5" />
                  {progress.marks.key}
                </span>
                <span className="inline-flex items-center gap-1 text-[#C49088]" title="Sombras">
                  <ShadowMarkIcon className="w-3.5 h-3.5" />
                  {progress.marks.shadow}
                </span>
                <span className="inline-flex items-center gap-1 text-[#9CB7C9]" title="Surpresas">
                  <SurpriseMarkIcon className="w-3.5 h-3.5" />
                  {progress.marks.surprise}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveModal('sheet')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border border-[#8A6D3C]/65 text-[11px] font-display tracking-wider text-[#F5EBD4] cursor-pointer"
                title="Ficha, Inventário e Memórias"
              >
                <ScrollText className="w-3.5 h-3.5 text-[#D6AB54]" />
                <span className="hidden md:inline">Ficha</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('map')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border border-[#8A6D3C]/65 text-[11px] font-display tracking-wider text-[#F5EBD4] cursor-pointer"
                title="Mapa da rota"
              >
                <MapIcon className="w-3.5 h-3.5 text-[#D6AB54]" />
                <span className="hidden md:inline">Mapa</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('grimoire')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border border-[#8A6D3C]/65 text-[11px] font-display tracking-wider text-[#F5EBD4] cursor-pointer"
                title="Grimório de cartas"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D6AB54]" />
                <span className="hidden md:inline">Grimório</span>
              </button>

              <button
                type="button"
                onClick={handleOpenSaves}
                className="p-1.5 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border border-[#8A6D3C]/65 text-[#D6AB54] cursor-pointer"
                title="Salvar / Carregar"
                aria-label="Salvar ou carregar"
              >
                <Save className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={toggleVoices}
                className={`p-1.5 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border text-[#D6AB54] cursor-pointer ${
                  voiceState.enabled ? 'border-[#D6AB54]/80' : 'border-[#6E5634]/50 opacity-70'
                }`}
                title={
                  voiceState.enabled
                    ? voiceState.narratorName
                      ? `Vozes Cartesia ligadas · Narrador: ${voiceState.narratorName}`
                      : 'Vozes Cartesia ligadas'
                    : 'Vozes Cartesia desligadas'
                }
                aria-label={voiceState.enabled ? 'Desativar vozes' : 'Ativar vozes'}
              >
                {voiceState.enabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setMuted(sound.toggleMute())}
                className="p-1.5 rounded-sm bg-[#241C16]/88 hover:bg-[#362A20] border border-[#8A6D3C]/65 text-[#D6AB54] cursor-pointer"
                aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </header>

          {/* Subtle goal cue when dialogue is closed */}
          {!dialogueState.open && activeModal === 'none' && (
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none hidden sm:flex items-center gap-2 px-3 py-1 rounded-sm bg-[#1A1410]/72 border border-[#8A6D3C]/40 text-[11px] text-[#DECBA6]">
              <Compass className="w-3.5 h-3.5 text-[#D6AB54]" />
              <span>
                {nearby
                  ? `Pressione E ou clique em "${nearby.kind === 'npc' ? nearby.label : nearby.prop.label}"`
                  : `Caminhe até ${currentScene.speaker} à direita`}
              </span>
            </div>
          )}

          {/* Landscape Touch Controls (shown cleanly at bottom corners when dialogue closed) */}
          {!dialogueState.open && activeModal === 'none' && (
            <div className="short-touch-bar fixed bottom-4 inset-x-4 z-30 flex items-end justify-between pointer-events-none sm:opacity-85">
              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onPointerDown={() => {
                    sound.unlock();
                    touchMoveRef.current = -1;
                  }}
                  onPointerUp={() => { touchMoveRef.current = 0; }}
                  onPointerLeave={() => { touchMoveRef.current = 0; }}
                  onPointerCancel={() => { touchMoveRef.current = 0; }}
                  className="w-12 h-12 rounded-sm bg-[#1F1812]/82 active:bg-[#3A2D21] border border-[#B58A42]/75 flex items-center justify-center text-[#F5EBD4] touch-none cursor-pointer"
                  aria-label="Andar para a esquerda"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    sound.unlock();
                    touchMoveRef.current = 1;
                  }}
                  onPointerUp={() => { touchMoveRef.current = 0; }}
                  onPointerLeave={() => { touchMoveRef.current = 0; }}
                  onPointerCancel={() => { touchMoveRef.current = 0; }}
                  className="w-12 h-12 rounded-sm bg-[#1F1812]/82 active:bg-[#3A2D21] border border-[#B58A42]/75 flex items-center justify-center text-[#F5EBD4] touch-none cursor-pointer"
                  aria-label="Andar para a direita"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              <button
                type="button"
                disabled={!nearby}
                onClick={() => handleInteract(nearby)}
                className={`pointer-events-auto inline-flex items-center gap-1.5 h-12 px-4 rounded-sm border font-display text-xs font-bold tracking-wider transition-colors cursor-pointer ${
                  nearby
                    ? 'bg-[#D6AB54] text-[#1F1812] border-[#1F1812] shadow-lg'
                    : 'bg-[#1F1812]/55 text-[#9C8D74] border-[#594736]/50 cursor-default'
                }`}
                aria-label="Interagir"
              >
                <Hand className="w-4 h-4" />
                Interagir
              </button>
            </div>
          )}

          {/* Active Dialogue Box */}
          {dialogueState.open && (
            <DialogueBox
              speaker={dialogueState.speaker}
              portrait={dialogueState.portrait}
              text={dialogueState.text}
              mode={dialogueState.mode}
              inquiries={currentScene.inquiries}
              choices={currentScene.choices}
              playerItems={progress.items}
              consequence={dialogueState.consequence}
              onSelectInquiry={handleSelectInquiry}
              onSelectChoice={handleSelectChoice}
              onContinueAfterOutcome={handleContinueAfterOutcome}
              onClose={() => {
                liveSpeakRef.current = null;
                setDialogueState((d) => ({ ...d, open: false }));
              }}
              onLiveExpression={handleLiveExpression}
              customReturnActions={
                dialogueState.mode === 'return' ? buildReturnActions() : undefined
              }
            />
          )}
        </>
      )}

      {/* MORVAN'S TAROT TABLE */}
      {screen === 'MORVAN_TABLE' && (
        <MorvanTable onResolve={handleMorvanChoice} />
      )}

      {/* ENDING SCREEN */}
      {screen === 'ENDING' && (
        <EndingModal
          ending={activeEnding}
          progress={progress}
          onRetryFromCh15={handleRetryFromCh15}
          onRestart={startNewGame}
          onOpenGrimoire={() => setActiveModal('grimoire')}
        />
      )}

      {/* MODALS */}
      {activeModal === 'sheet' && (
        <SheetModal
          progress={progress}
          onClose={() => setActiveModal('none')}
          onOpenSave={handleOpenSaves}
        />
      )}
      {activeModal === 'map' && (
        <MapModal progress={progress} onClose={() => setActiveModal('none')} />
      )}
      {activeModal === 'grimoire' && (
        <GrimoireModal
          unlockedCards={globalCards}
          onClose={() => setActiveModal('none')}
        />
      )}
      {activeModal === 'saves' && (
        <SavesModal
          slots={slots}
          canSaveCurrent={screen === 'PLAYING'}
          onSaveSlot={handleSaveSlot}
          onLoadSlot={handleLoadSlot}
          onDeleteSlot={handleDeleteSlot}
          onClose={() => setActiveModal('none')}
        />
      )}
    </div>
  );
}

function getReturnText(nodeId: SceneNodeId, memories: MemoryId[]): string {
  if (nodeId === 'return_castor') {
    if (memories.includes('castor_ofendido')) {
      return 'O portão de pedra está fechado e os guardas não olham para os pés de Tobin. Lorde Castor ainda guarda a ofensa daquela sexta-feira.';
    }
    if (memories.includes('castor_aliado')) {
      return 'Há lume aceso nos dois lados do portão, exatamente como na regra escrita por Tobin. Castor surge com um cavalo selado e um sorriso curto.';
    }
    return 'O portão de pedra abre em silêncio ao ver Tobin e Migalha voltando pela estrada.';
  }
  if (nodeId === 'return_pomar') {
    if (memories.includes('florencia_magoada')) {
      return 'As trepadeiras cobrem a estrada inteira. Dona Florência observa da soleira com os olhos cheios de saudade até Tobin enfim se despedir como devia.';
    }
    return 'A muda que Tobin plantou virou uma árvore frondosa. Florência já o espera na soleira com pão quente para o último trecho.';
  }
  if (nodeId === 'return_morvan') {
    const blanket = memories.includes('irmaos_frio_gratos')
      ? 'Os Irmãos Frio surgem na nevasca e acompanham Tobin até a porta com um cobertor grosso nos ombros.\n\n'
      : '';
    if (memories.includes('morvan_ferido')) {
      return `${blanket}A porta acesa está entreaberta, mas Morvan não vira o rosto. A humilhação na trombeta de Gabriela ainda pesa entre vocês.`;
    }
    return `${blanket}A luz dourada escapa pela fresta exatamente como naquela primeira noite em Fundavale. Morvan afasta as colheres da mesa para abrir as 78 figuras.`;
  }
  return '';
}
