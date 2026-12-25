import type { ExpressionId, PortraitId } from './types';

export type VoiceRole = 'narrator' | PortraitId;

export interface SpeechSegment {
  role: VoiceRole;
  text: string;
  expression?: ExpressionId;
}

export interface TtsState {
  enabled: boolean;
  configured: boolean | null;
  loading: boolean;
  speaking: boolean;
  activeRole: VoiceRole | null;
  activeVoiceName: string | null;
  narratorName: string | null;
  voiceCount: number;
  error: string | null;
}

const STORAGE_KEY = 'tobin_voices_enabled';
const MAX_CLIENT_CACHE = 90;

export const ROLE_LABELS: Record<VoiceRole, string> = {
  narrator: 'Narrador',
  tobin: 'Tobin',
  migalha: 'Migalha',
  guarda: 'Guarda',
  fidalgo: 'Fidalgo',
  morvan: 'Morvan',
  serafina: 'Serafina',
  florencia: 'Dona Florência',
  castor: 'Lorde Castor',
  benedito: 'Frei Benedito',
  rosalina: 'Rosalina',
  brunilda: 'Brunilda',
  alba: 'Alba',
  ansel: 'Ansel',
  fortuna: 'Fortuna',
  verena: 'Verena',
  simao: 'Simão',
  ceifeiro: 'O Ceifeiro',
  celina: 'Celina',
  barao: 'O Barão',
  torre: 'Narrador',
  estela: 'Estela',
  nevoal: 'Nevoal',
  solana: 'Solana',
  gabriela: 'Gabriela',
  dancarina: 'A Dançarina',
};

const OBJECT_SPEAKERS = new Set([
  'placa gasta',
  'sino',
  'trepadeiras',
  'porta',
  'a porta acesa',
  'mesa',
  'placa',
  'marco',
  'carta',
  'bilhete',
  'muro',
  'inscrição',
  'livro',
]);

export function resolveVoiceRole(
  mode: 'prop' | 'npc' | 'inquiry' | 'outcome' | 'return',
  portrait: PortraitId,
  speaker?: string
): VoiceRole {
  if (mode === 'outcome' || mode === 'return') {
    return 'narrator';
  }
  if (mode === 'prop') {
    const cleanSpeaker = (speaker || '').trim().toLowerCase();
    if (!cleanSpeaker || OBJECT_SPEAKERS.has(cleanSpeaker)) {
      return 'narrator';
    }
    if (cleanSpeaker === 'tobin') return 'tobin';
    if (cleanSpeaker === 'migalha') return 'migalha';
    return portrait === 'torre' ? 'narrator' : portrait;
  }
  if (portrait === 'torre') {
    return 'narrator';
  }
  return portrait;
}

const THIRD_PERSON_STAGE_REGEX =
  /^(há um|há uma|depois que|no capítulo|na neve|a ponte|chega um|pela fresta|uma tempestade|a noite está|sem item|na descida|ao pé do|o açougueiro|a foice|o ouro|um lobo|morvan surgiu|o ar ainda|sobre a mesa|o que a memória|passado:|tobin |migalha cheira|migalha latiu|migalha cola|a madeira é|o portão|as trepadeiras|a muda que|a luz dourada)/i;

/**
 * Splits text combining narration and quoted character speech ("..." / “...” / — fala —)
 * into sequential multi-voice segments so the fixed Narrador reads descriptions and each
 * character speaks their own quoted lines.
 */
export function parseSpeechSegments(
  rawText: string,
  mode: 'prop' | 'npc' | 'inquiry' | 'outcome' | 'return',
  portrait: PortraitId,
  speaker: string,
  defaultExpression: ExpressionId
): SpeechSegment[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const charRole: VoiceRole = portrait === 'torre' ? 'narrator' : portrait;
  const baseRole = resolveVoiceRole(mode, portrait, speaker);

  // If text has quoted dialogue ("..." or “...” or «...»), split narrator and character voices
  const quoteRegex = /["“«]([^"”»]{2,500})["”»]/g;
  if (quoteRegex.test(cleaned)) {
    quoteRegex.lastIndex = 0;
    const segments: SpeechSegment[] = [];
    let cursor = 0;
    let match: RegExpExecArray | null;
    while ((match = quoteRegex.exec(cleaned)) !== null) {
      const before = cleaned.slice(cursor, match.index).replace(/^[,;:\s—-]+|[,;:\s—-]+$/g, '').trim();
      const quoted = match[1].trim();
      if (before.length > 1) {
        segments.push({
          role: mode === 'prop' && baseRole !== 'narrator' ? baseRole : 'narrator',
          text: before,
          expression: 'neutral',
        });
      }
      if (quoted.length > 1) {
        const quoteRole: VoiceRole =
          mode === 'prop' && baseRole === 'narrator' ? 'narrator' : charRole;
        segments.push({
          role: quoteRole,
          text: quoted,
          expression: defaultExpression,
        });
      }
      cursor = match.index + match[0].length;
    }
    const tail = cleaned.slice(cursor).replace(/^[,;:\s—-]+|[,;:\s—-]+$/g, '').trim();
    if (tail.length > 1) {
      segments.push({
        role: mode === 'prop' && baseRole !== 'narrator' ? baseRole : 'narrator',
        text: tail,
        expression: 'neutral',
      });
    }
    return segments.length > 0 ? segments : [{ role: baseRole, text: cleaned, expression: defaultExpression }];
  }

  // Handle em-dash dialogue ("— Fala aqui — disse ele. Restante...")
  if (cleaned.startsWith('—') || cleaned.includes(' — ')) {
    const parts = cleaned.split(/\s*—\s*/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const segments: SpeechSegment[] = [];
      let isSpeech = cleaned.startsWith('—');
      for (const part of parts) {
        const looksLikeAttribution =
          /^(disse|dizia|perguntou|respondeu|gritou|sussurra|sussurrou|declarou|murmurou|ronrona|riu|falou|pediu|avisou|continuou|acrescentou|sorriu)/i.test(
            part
          );
        const role: VoiceRole = looksLikeAttribution || !isSpeech ? 'narrator' : charRole;
        segments.push({
          role,
          text: part,
          expression: role === 'narrator' ? 'neutral' : defaultExpression,
        });
        isSpeech = !isSpeech;
      }
      return segments.length > 0 ? segments : [{ role: baseRole, text: cleaned, expression: defaultExpression }];
    }
  }

  // For NPC greetings or inquiry lines written as pure stage direction, let the fixed Narrador read them
  if ((mode === 'npc' || mode === 'inquiry') && THIRD_PERSON_STAGE_REGEX.test(cleaned)) {
    return [{ role: 'narrator', text: cleaned, expression: mode === 'npc' ? 'mysterious' : 'neutral' }];
  }

  return [{ role: baseRole, text: cleaned, expression: defaultExpression }];
}

function readStoredEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

interface CachedClip {
  arrayBuffer: ArrayBuffer;
  contentType: string;
  voiceName: string;
}

class CartesiaVoiceEngine {
  private enabled = typeof window !== 'undefined' ? readStoredEnabled() : true;
  private globalMuted = false;
  private configured: boolean | null = null;
  private narratorName: string | null = null;
  private voiceCount = 0;
  private loading = false;
  private speaking = false;
  private activeRole: VoiceRole | null = null;
  private activeVoiceName: string | null = null;
  private error: string | null = null;

  private audioCtx: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private fallbackAudio: HTMLAudioElement | null = null;
  private currentAbort: AbortController | null = null;
  private statusPromise: Promise<boolean> | null = null;
  private requestSeq = 0;
  private clipCache = new Map<string, CachedClip>();
  private listeners = new Set<(state: TtsState) => void>();
  private onUnconfiguredCallback: (() => void) | null = null;
  private onErrorCallback: ((msg: string) => void) | null = null;
  private warnedUnconfigured = false;
  private lastErrorToastAt = 0;

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
    }
    return this.audioCtx;
  }

  /**
   * Synchronously unlocks Web Audio API inside a user gesture so async Cartesia
   * playback after fetch() never gets blocked by iframe/mobile autoplay rules
   * and never pauses active speech.
   */
  unlock(): void {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  getState(): TtsState {
    return {
      enabled: this.enabled,
      configured: this.configured,
      loading: this.loading,
      speaking: this.speaking,
      activeRole: this.activeRole,
      activeVoiceName: this.activeVoiceName,
      narratorName: this.narratorName,
      voiceCount: this.voiceCount,
      error: this.error,
    };
  }

  subscribe(listener: (state: TtsState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  setUnconfiguredHandler(cb: (() => void) | null): void {
    this.onUnconfiguredCallback = cb;
  }

  setErrorHandler(cb: ((msg: string) => void) | null): void {
    this.onErrorCallback = cb;
  }

  private notifyError(msg: string): void {
    const now = Date.now();
    if (now - this.lastErrorToastAt < 4000) return;
    this.lastErrorToastAt = now;
    this.onErrorCallback?.(msg);
  }

  private emit(): void {
    const snap = this.getState();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  async checkStatus(force = false): Promise<boolean> {
    if (!force && this.configured !== null) return this.configured;
    if (this.statusPromise && !force) return this.statusPromise;

    this.statusPromise = (async () => {
      try {
        const res = await fetch('/api/tts/status', { method: 'GET' });
        if (!res.ok) {
          this.configured = false;
          this.emit();
          return false;
        }
        const data = (await res.json()) as {
          configured?: boolean;
          narratorName?: string | null;
          voiceCount?: number;
          error?: string;
        };
        this.configured = Boolean(data.configured);
        this.narratorName = data.narratorName || null;
        this.voiceCount = typeof data.voiceCount === 'number' ? data.voiceCount : 0;
        this.error = data.error || null;
        this.emit();
        return this.configured;
      } catch {
        this.configured = false;
        this.emit();
        return false;
      } finally {
        this.statusPromise = null;
      }
    })();

    return this.statusPromise;
  }

  setEnabled(next: boolean): boolean {
    this.enabled = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    if (!next) {
      this.stop();
    } else {
      this.unlock();
      if (this.configured === false) {
        this.onUnconfiguredCallback?.();
      } else {
        void this.checkStatus(true);
      }
    }
    this.emit();
    return this.enabled;
  }

  toggleEnabled(): boolean {
    return this.setEnabled(!this.enabled);
  }

  syncGlobalMute(muted: boolean): void {
    this.globalMuted = muted;
    if (muted) {
      this.stop();
    }
  }

  isBusy(): boolean {
    return this.loading || this.speaking;
  }

  stop(): void {
    this.requestSeq += 1;
    if (this.currentAbort) {
      this.currentAbort.abort();
      this.currentAbort = null;
    }
    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.currentSource = null;
    }
    if (this.fallbackAudio) {
      try {
        this.fallbackAudio.pause();
        this.fallbackAudio.currentTime = 0;
      } catch {
        // Ignore
      }
      this.fallbackAudio = null;
    }
    if (this.loading || this.speaking || this.activeRole !== null) {
      this.loading = false;
      this.speaking = false;
      this.activeRole = null;
      this.activeVoiceName = null;
      this.emit();
    }
  }

  private rememberClip(key: string, clip: CachedClip): void {
    if (this.clipCache.has(key)) {
      this.clipCache.delete(key);
    }
    while (this.clipCache.size >= MAX_CLIENT_CACHE) {
      const oldestKey = this.clipCache.keys().next().value;
      if (!oldestKey) break;
      this.clipCache.delete(oldestKey);
    }
    this.clipCache.set(key, clip);
  }

  private async fetchSegmentAudio(
    text: string,
    role: VoiceRole,
    expression: ExpressionId,
    seq: number,
    force: boolean
  ): Promise<CachedClip | null> {
    const clippedText = text.slice(0, 1200);
    const cacheKey = `${role}|${expression}|${clippedText}`;
    const cached = this.clipCache.get(cacheKey);
    if (cached) return cached;

    const controller = new AbortController();
    this.currentAbort = controller;

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clippedText,
          role,
          expression,
        }),
        signal: controller.signal,
      });

      if (seq !== this.requestSeq) return null;

      if (!res.ok) {
        if (res.status === 503) {
          this.configured = false;
          this.error = 'CARTESIA_NOT_CONFIGURED';
          if (force || !this.warnedUnconfigured) {
            this.warnedUnconfigured = true;
            this.onUnconfiguredCallback?.();
          }
        } else if (res.status === 401) {
          this.error = 'INVALID_API_KEY';
          this.notifyError('Chave Cartesia inválida. Verifique CARTESIA_API_KEY em Secrets.');
        } else if (res.status === 429) {
          this.error = 'RATE_LIMITED';
          this.notifyError('Muitas falas seguidas. Aguarde um instante para ouvir.');
        } else {
          this.error = `HTTP_${res.status}`;
          this.notifyError('Não foi possível reproduzir a voz agora. Tente clicar em ouvir novamente.');
        }
        return null;
      }

      const contentType = res.headers.get('Content-Type') || 'audio/mpeg';
      const rawHeaderName = res.headers.get('X-Voice-Name');
      const voiceName = rawHeaderName ? decodeURIComponent(rawHeaderName) : ROLE_LABELS[role];
      const arrayBuffer = await res.arrayBuffer();
      if (seq !== this.requestSeq) return null;
      if (arrayBuffer.byteLength === 0) return null;

      const clip: CachedClip = { arrayBuffer, contentType, voiceName };
      this.rememberClip(cacheKey, clip);
      return clip;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return null;
      this.error = 'NETWORK_ERROR';
      if (force) {
        this.notifyError('Falha de rede ao carregar a voz.');
      }
      return null;
    } finally {
      if (this.currentAbort === controller) {
        this.currentAbort = null;
      }
    }
  }

  private async playWithWebAudio(
    clip: CachedClip,
    role: VoiceRole,
    seq: number
  ): Promise<'completed' | 'aborted' | 'fallback'> {
    const ctx = this.ensureAudioContext();
    if (!ctx) return 'fallback';

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return 'fallback';
      }
    }
    if (ctx.state !== 'running') {
      return 'fallback';
    }
    if (seq !== this.requestSeq) return 'aborted';

    let audioBuffer: AudioBuffer;
    try {
      // Clone buffer because decodeAudioData detaches its input ArrayBuffer
      audioBuffer = await ctx.decodeAudioData(clip.arrayBuffer.slice(0));
    } catch {
      return 'fallback';
    }
    if (seq !== this.requestSeq) return 'aborted';

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    this.currentSource = source;

    this.loading = false;
    this.speaking = true;
    this.activeRole = role;
    this.activeVoiceName = clip.voiceName;
    this.emit();

    return new Promise((resolve) => {
      source.onended = () => {
        if (this.currentSource === source) {
          this.currentSource = null;
        }
        resolve(seq === this.requestSeq ? 'completed' : 'aborted');
      };
      try {
        source.start(0);
      } catch {
        if (this.currentSource === source) {
          this.currentSource = null;
        }
        resolve('fallback');
      }
    });
  }

  private playWithHtmlAudio(
    clip: CachedClip,
    role: VoiceRole,
    seq: number
  ): Promise<boolean> {
    if (seq !== this.requestSeq) return Promise.resolve(false);

    const blob = new Blob([clip.arrayBuffer.slice(0)], { type: clip.contentType });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.volume = 1;
    this.fallbackAudio = audio;

    this.loading = false;
    this.speaking = true;
    this.activeRole = role;
    this.activeVoiceName = clip.voiceName;
    this.emit();

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (completed: boolean) => {
        if (settled) return;
        settled = true;
        audio.removeEventListener('ended', onEnded);
        audio.removeEventListener('error', onError);
        if (this.fallbackAudio === audio) {
          this.fallbackAudio = null;
        }
        URL.revokeObjectURL(url);
        resolve(completed);
      };
      const onEnded = () => done(true);
      const onError = () => done(false);
      audio.addEventListener('ended', onEnded, { once: true });
      audio.addEventListener('error', onError, { once: true });
      audio.play().catch(() => {
        done(false);
      });
    });
  }

  async speakSegments(
    rawSegments: SpeechSegment[],
    options?: { force?: boolean }
  ): Promise<void> {
    const segments = rawSegments
      .map((s) => ({
        role: s.role,
        text: s.text.replace(/\s+/g, ' ').trim(),
        expression: s.expression || 'neutral',
      }))
      .filter((s) => s.text.length > 0);
    if (segments.length === 0) return;

    const force = Boolean(options?.force);
    if (force) this.unlock();
    if (!force && (!this.enabled || this.globalMuted)) return;

    if (this.configured === null) {
      const ok = await this.checkStatus();
      if (!ok) {
        if (force || !this.warnedUnconfigured) {
          this.warnedUnconfigured = true;
          this.onUnconfiguredCallback?.();
        }
        return;
      }
    } else if (!this.configured) {
      if (force) {
        const ok = await this.checkStatus(true);
        if (!ok) {
          this.onUnconfiguredCallback?.();
          return;
        }
      } else {
        return;
      }
    }

    this.stop();
    const mySeq = ++this.requestSeq;
    this.error = null;

    let nextPrefetch: Promise<CachedClip | null> | null = null;

    for (let i = 0; i < segments.length; i++) {
      if (mySeq !== this.requestSeq) return;
      const seg = segments[i];

      this.loading = true;
      this.speaking = false;
      this.activeRole = seg.role;
      this.emit();

      const clip = await (nextPrefetch ??
        this.fetchSegmentAudio(seg.text, seg.role, seg.expression, mySeq, force));
      nextPrefetch = null;

      if (mySeq !== this.requestSeq) return;
      if (!clip) {
        this.loading = false;
        this.speaking = false;
        this.activeRole = null;
        this.activeVoiceName = null;
        this.emit();
        return;
      }

      if (i + 1 < segments.length) {
        const upcoming = segments[i + 1];
        nextPrefetch = this.fetchSegmentAudio(
          upcoming.text,
          upcoming.role,
          upcoming.expression,
          mySeq,
          force
        );
      }

      const webResult = await this.playWithWebAudio(clip, seg.role, mySeq);
      if (mySeq !== this.requestSeq || webResult === 'aborted') return;
      if (webResult === 'fallback') {
        const ok = await this.playWithHtmlAudio(clip, seg.role, mySeq);
        if (mySeq !== this.requestSeq) return;
        if (!ok) break;
      }
    }

    if (mySeq === this.requestSeq) {
      this.loading = false;
      this.speaking = false;
      this.activeRole = null;
      this.activeVoiceName = null;
      this.emit();
    }
  }

  async speak(
    rawText: string,
    role: VoiceRole,
    expression: ExpressionId = 'neutral',
    options?: { force?: boolean }
  ): Promise<void> {
    await this.speakSegments([{ role, text: rawText, expression }], options);
  }
}

export const tts = new CartesiaVoiceEngine();
