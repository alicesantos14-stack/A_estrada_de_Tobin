import React, { useEffect, useRef } from 'react';
import { ExpressionId, PortraitId, SceneData, SceneProp } from '../game/types';
import {
  drawChapterNPC,
  drawFloatingPrompt,
  drawHillsAndGround,
  drawLandmark,
  drawMigalha,
  drawProp,
  drawSkyAndCelestial,
  drawTobin,
  drawWeatherAndGrain,
  initParticles,
  Particle,
  drawPrologueScene,
} from '../game/sceneRenderer';
import { preloadCorePuppets } from '../game/cutoutAnimator';
import { sound } from '../game/audio';

export type NearbyTarget =
  | { kind: 'npc'; label: string }
  | { kind: 'prop'; prop: SceneProp }
  | null;

interface GameCanvasProps {
  mode: 'TITLE' | 'PROLOGUE' | 'PLAYING' | 'MORVAN_TABLE' | 'ENDING';
  scene: SceneData;
  initialX: number;
  hasLantern: boolean;
  hasRedRibbon: boolean;
  dialogueOpen: boolean;
  prologueAct: number;
  prologueActProgress: number;
  touchMoveRef: React.MutableRefObject<number>; // -1 left, 0 idle, 1 right
  liveSpeakRef?: React.MutableRefObject<{
    portrait: PortraitId;
    expression: ExpressionId;
    isSpeaking: boolean;
    speakFrame: number;
  } | null>;
  onProximityChange: (target: NearbyTarget) => void;
  onInteract: (target: NearbyTarget) => void;
  onPlayerXChange?: (x: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  mode,
  scene,
  initialX,
  hasLantern,
  hasRedRibbon,
  dialogueOpen,
  prologueAct,
  prologueActProgress,
  touchMoveRef,
  liveSpeakRef,
  onProximityChange,
  onInteract,
  onPlayerXChange,
}) => {
  useEffect(() => {
    preloadCorePuppets();
  }, []);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    mode,
    scene,
    hasLantern,
    hasRedRibbon,
    dialogueOpen,
    prologueAct,
    prologueActProgress,
    onProximityChange,
    onInteract,
    onPlayerXChange,
  });

  propsRef.current = {
    mode,
    scene,
    hasLantern,
    hasRedRibbon,
    dialogueOpen,
    prologueAct,
    prologueActProgress,
    onProximityChange,
    onInteract,
    onPlayerXChange,
  };

  // Simulation state stored in refs so RAF loop never causes React re-renders
  const simRef = useRef<{
    playerX: number;
    playerFacing: number;
    dogX: number;
    dogFacing: number;
    cameraX: number;
    walkPhase: number;
    time: number;
    heldLeft: boolean;
    heldRight: boolean;
    particles: Particle[];
    lastNearbyKey: string;
    lastSceneId: string;
    lastReportX: number;
  }>({
    playerX: initialX,
    playerFacing: 1,
    dogX: initialX - 58,
    dogFacing: 1,
    cameraX: 0,
    walkPhase: 0,
    time: 0,
    heldLeft: false,
    heldRight: false,
    particles: initParticles(60),
    lastNearbyKey: '',
    lastSceneId: scene.id,
    lastReportX: initialX,
  });

  // Reset Tobin position when scene changes
  useEffect(() => {
    const sim = simRef.current;
    if (sim.lastSceneId !== scene.id) {
      sim.lastSceneId = scene.id;
      sim.playerX = initialX;
      sim.dogX = Math.max(80, initialX - 62);
      sim.playerFacing = 1;
      sim.dogFacing = 1;
      sim.lastNearbyKey = '';
      onProximityChange(null);
    }
  }, [scene.id, initialX, onProximityChange]);

  // Keyboard bindings (separate continuous held vs edge-triggered interact)
  useEffect(() => {
    const findNearby = (): NearbyTarget => {
      const { scene: sc } = propsRef.current;
      const px = simRef.current.playerX;
      const npcDist = Math.abs(px - sc.npcX);
      if (npcDist < 125) {
        return { kind: 'npc', label: sc.speaker };
      }
      for (const prop of sc.props) {
        if (Math.abs(px - prop.x) < 76) {
          return { kind: 'prop', prop };
        }
      }
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const { mode: m, dialogueOpen: dOpen, onInteract: trigger } = propsRef.current;
      if (m !== 'PLAYING' || dOpen) return;

      const key = e.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') {
        simRef.current.heldLeft = true;
      } else if (key === 'arrowright' || key === 'd') {
        simRef.current.heldRight = true;
      } else if (key === 'e' || key === ' ' || key === 'enter') {
        const target = findNearby();
        if (target) {
          e.preventDefault();
          trigger(target);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') {
        simRef.current.heldLeft = false;
      } else if (key === 'arrowright' || key === 'd') {
        simRef.current.heldRight = false;
      }
    };

    const onBlur = () => {
      simRef.current.heldLeft = false;
      simRef.current.heldRight = false;
      touchMoveRef.current = 0;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [touchMoveRef]);

  // Main 60fps RAF loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onRotate = () => {
      window.setTimeout(resize, 120);
      window.setTimeout(resize, 320);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', onRotate);

    const frame = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(rawDt, 0.05);

      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const groundY = h * 0.78;

      const sim = simRef.current;
      sim.time += dt;

      const cur = propsRef.current;
      const sc = cur.scene;

      ctx.clearRect(0, 0, w, h);

      if (cur.mode === 'PROLOGUE') {
        drawPrologueScene(ctx, w, h, cur.prologueAct, cur.prologueActProgress, sim.time, sim.particles, dt);
      } else if (cur.mode === 'TITLE') {
        // Atmospheric slow live camera pan on Title Screen
        const panCam = Math.sin(sim.time * 0.14) * 65 + 70;
        drawSkyAndCelestial(ctx, w, h, sc.theme, sim.time, panCam);
        drawHillsAndGround(ctx, w, h, sc.theme, panCam, groundY);
        drawLandmark(ctx, 'fundavale_door', w * 0.72 - panCam * 0.25, groundY, sim.time, sc.theme);
        drawMigalha(ctx, w * 0.44 - panCam * 0.2, groundY, 1, 0, false, sim.time);
        drawTobin(ctx, w * 0.52 - panCam * 0.2, groundY, 1, 0, false, sim.time, true, false);
        drawWeatherAndGrain(ctx, w, h, sc.theme, sim.particles, dt, sim.time);
      } else {
        // Active side-scrolling exploration / Morvan table backdrop / Ending backdrop
        const moveInput = cur.dialogueOpen || cur.mode !== 'PLAYING'
          ? 0
          : (sim.heldRight ? 1 : 0) - (sim.heldLeft ? 1 : 0) + touchMoveRef.current;

        const dir = Math.max(-1, Math.min(1, moveInput));
        const moving = dir !== 0;

        if (moving) {
          const speed = 225;
          sim.playerX = Math.max(90, Math.min(sc.worldWidth - 90, sim.playerX + dir * speed * dt));
          sim.playerFacing = dir > 0 ? 1 : -1;
          sim.walkPhase += dt * 9.5;
          const surface = sc.theme.weather === 'snow' ? 'snow' : sc.theme.landmark === 'stone_throne' ? 'stone' : 'dirt';
          sound.playFootstep(surface);
          if (Math.abs(sim.playerX - sim.lastReportX) > 40 && cur.onPlayerXChange) {
            sim.lastReportX = sim.playerX;
            cur.onPlayerXChange(sim.playerX);
          }
        }

        // Migalha spring-follows Tobin smoothly behind his heels
        const targetDogX = sim.playerX - sim.playerFacing * 60;
        const dogDiff = targetDogX - sim.dogX;
        const dogMoving = Math.abs(dogDiff) > 4;
        if (dogMoving) {
          sim.dogX += dogDiff * Math.min(1, dt * 4.5);
          sim.dogFacing = dogDiff > 0 ? 1 : -1;
        } else {
          sim.dogFacing = sim.playerFacing;
        }

        // Smooth camera follow clamped to worldWidth
        const maxCam = Math.max(0, sc.worldWidth - w);
        const lookAhead = sim.playerFacing * 75;
        const targetCam = Math.max(0, Math.min(maxCam, sim.playerX + lookAhead - w * 0.45));
        sim.cameraX += (targetCam - sim.cameraX) * Math.min(1, dt * 5.2);

        // If world is narrower than screen, center it beautifully
        const centerOffset = sc.worldWidth < w ? (w - sc.worldWidth) / 2 : 0;
        const effCam = sim.cameraX - centerOffset;

        // Proximity detection
        let nearby: NearbyTarget = null;
        if (cur.mode === 'PLAYING' && !cur.dialogueOpen) {
          if (Math.abs(sim.playerX - sc.npcX) < 125) {
            nearby = { kind: 'npc', label: sc.speaker };
          } else {
            for (const prop of sc.props) {
              if (Math.abs(sim.playerX - prop.x) < 76) {
                nearby = { kind: 'prop', prop };
                break;
              }
            }
          }
        }

        const nearbyKey = nearby ? (nearby.kind === 'npc' ? 'npc' : `prop:${nearby.prop.id}`) : '';
        if (nearbyKey !== sim.lastNearbyKey) {
          sim.lastNearbyKey = nearbyKey;
          cur.onProximityChange(nearby);
        }

        // Draw layers
        drawSkyAndCelestial(ctx, w, h, sc.theme, sim.time, effCam);
        drawHillsAndGround(ctx, w, h, sc.theme, effCam, groundY);
        drawLandmark(ctx, sc.theme.landmark, sc.npcX - effCam, groundY, sim.time, sc.theme);

        // World props
        for (const prop of sc.props) {
          const isHl = nearby?.kind === 'prop' && nearby.prop.id === prop.id;
          drawProp(ctx, prop, prop.x - effCam, groundY, sim.time, isHl);
        }

        const live = cur.dialogueOpen ? liveSpeakRef?.current : null;
        const npcSpeaking = Boolean(live && live.portrait === sc.portrait);
        const tobinSpeaking = Boolean(live && live.portrait === 'tobin');

        // NPC
        drawChapterNPC(
          ctx,
          sc,
          sc.npcX - effCam,
          groundY,
          sim.time,
          nearby?.kind === 'npc',
          npcSpeaking && live
            ? {
                expression: live.expression,
                isSpeaking: live.isSpeaking,
                speakFrame: live.speakFrame,
              }
            : undefined
        );

        // Migalha & Tobin
        const migalhaSpeaking = Boolean(live && live.portrait === 'migalha');
        drawMigalha(
          ctx,
          sim.dogX - effCam,
          groundY,
          sim.dogFacing,
          sim.time * 12,
          dogMoving,
          sim.time,
          migalhaSpeaking && live ? live.expression : 'neutral',
          migalhaSpeaking && live ? live.isSpeaking : false
        );
        drawTobin(
          ctx,
          sim.playerX - effCam,
          groundY,
          sim.playerFacing,
          sim.walkPhase,
          moving,
          sim.time,
          cur.hasLantern,
          cur.hasRedRibbon,
          tobinSpeaking && live ? live.expression : 'neutral',
          tobinSpeaking && live ? live.isSpeaking : false,
          tobinSpeaking && live ? live.speakFrame : 0
        );

        drawWeatherAndGrain(ctx, w, h, sc.theme, sim.particles, dt, sim.time);

        // Topmost UI pass: floating interaction prompts always sit ABOVE all characters & weather
        if (nearby && cur.mode === 'PLAYING' && !cur.dialogueOpen) {
          const targetX = nearby.kind === 'npc' ? sc.npcX - effCam : nearby.prop.x - effCam;
          const promptLabel = nearby.kind === 'npc' ? nearby.label : nearby.prop.label;
          const bob = Math.sin(sim.time * 4.2) * 2.5;
          // Lift above tallest character height (NPC 124px / Tobin 112px) so text never sits on faces
          const promptY = groundY - (nearby.kind === 'npc' ? 148 : 138) + bob;
          drawFloatingPrompt(ctx, targetX, promptY, promptLabel, w, h);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', onRotate);
    };
  }, [touchMoveRef]);

  // Allow clicking directly on canvas in PLAYING mode to walk toward NPC/prop or interact
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cur = propsRef.current;
    if (cur.mode !== 'PLAYING' || cur.dialogueOpen) return;
    sound.unlock();
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const w = rect.width;
    const centerOffset = cur.scene.worldWidth < w ? (w - cur.scene.worldWidth) / 2 : 0;
    const worldClickX = clickX + simRef.current.cameraX - centerOffset;

    if (Math.abs(worldClickX - cur.scene.npcX) < 90 && Math.abs(simRef.current.playerX - cur.scene.npcX) < 165) {
      cur.onInteract({ kind: 'npc', label: cur.scene.speaker });
      return;
    }
    for (const prop of cur.scene.props) {
      if (Math.abs(worldClickX - prop.x) < 55 && Math.abs(simRef.current.playerX - prop.x) < 120) {
        cur.onInteract({ kind: 'prop', prop });
        return;
      }
    }
    // Gentle nudge step toward clicked side
    const dir = worldClickX > simRef.current.playerX ? 1 : -1;
    simRef.current.playerX = Math.max(90, Math.min(cur.scene.worldWidth - 90, simRef.current.playerX + dir * 70));
    simRef.current.playerFacing = dir;
    sound.playFootstep();
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasClick}
      className="block w-full h-full cursor-pointer touch-none"
      aria-label="Cenário lateral ilustrado de A Estrada de Tobin"
    />
  );
};
