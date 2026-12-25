import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CARTESIA_BASE_URL = 'https://api.cartesia.ai';
const CARTESIA_VERSION = '2026-08-14';
const MAX_TEXT_LENGTH = 1200;
const VOICE_CACHE_TTL_MS = 15 * 60 * 1000;
const AUDIO_CACHE_MAX_ENTRIES = 80;
const AUDIO_CACHE_MAX_BYTES = 40 * 1024 * 1024;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 50;
const RATE_LIMIT_MAX_IPS = 500;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_ROLES = new Set([
  'narrator',
  'tobin',
  'migalha',
  'guarda',
  'fidalgo',
  'morvan',
  'serafina',
  'florencia',
  'castor',
  'benedito',
  'rosalina',
  'brunilda',
  'alba',
  'ansel',
  'fortuna',
  'verena',
  'simao',
  'ceifeiro',
  'celina',
  'barao',
  'torre',
  'estela',
  'nevoal',
  'solana',
  'gabriela',
  'dancarina',
]);

const ALLOWED_EXPRESSIONS = new Set([
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
  'mysterious',
  'stern',
]);

const FEMALE_ROLES = [
  'serafina',
  'florencia',
  'rosalina',
  'brunilda',
  'alba',
  'fortuna',
  'verena',
  'celina',
  'estela',
  'solana',
  'gabriela',
  'dancarina',
];

const ELDER_MALE_ROLES = [
  'morvan',
  'castor',
  'barao',
  'ansel',
  'ceifeiro',
  'benedito',
  'nevoal',
];

const YOUNG_MALE_ROLES = [
  'tobin',
  'fidalgo',
  'guarda',
  'simao',
  'migalha',
];

const FEMALE_SET = new Set(FEMALE_ROLES);
const ELDER_MALE_SET = new Set(ELDER_MALE_ROLES);

type RawCartesiaVoice = {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  language?: unknown;
  gender?: unknown;
  is_public?: unknown;
};

type VoiceEntry = {
  id: string;
  name: string;
  description: string;
  language: string;
  gender: 'feminine' | 'masculine' | 'unknown';
};

type CachedAudio = {
  buffer: Buffer;
  contentType: string;
  voiceName: string;
  bytes: number;
};

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

// Simple in-memory rate limiting for /api/tts
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > RATE_LIMIT_MAX_IPS) {
    for (const [key, times] of rateBuckets) {
      const fresh = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }
  const existing = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(ip, existing);
    return false;
  }
  existing.push(now);
  rateBuckets.set(ip, existing);
  return true;
}

// Reject unexpected cross-origin API requests (no wildcard CORS)
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  const secFetchSite = req.headers['sec-fetch-site'];
  if (secFetchSite === 'same-origin') {
    next();
    return;
  }

  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }

  const allowedHosts = new Set<string>();
  const addHost = (raw: string | string[] | undefined) => {
    if (!raw) return;
    const str = Array.isArray(raw) ? raw[0] : raw;
    for (const part of str.split(',')) {
      const trimmed = part.trim().toLowerCase();
      if (trimmed) allowedHosts.add(trimmed);
    }
  };

  addHost(req.headers.host);
  addHost(req.headers['x-forwarded-host']);
  if (req.hostname) allowedHosts.add(req.hostname.toLowerCase());

  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && appUrl !== 'MY_APP_URL') {
    try {
      const parsedApp = new URL(appUrl);
      allowedHosts.add(parsedApp.host.toLowerCase());
      allowedHosts.add(parsedApp.hostname.toLowerCase());
    } catch {
      // Ignore malformed APP_URL
    }
  }

  try {
    const parsedOrigin = new URL(origin);
    const originHost = parsedOrigin.host.toLowerCase();
    const originHostname = parsedOrigin.hostname.toLowerCase();
    const isLocalhost =
      originHostname === 'localhost' || originHostname === '127.0.0.1';

    if (
      allowedHosts.has(originHost) ||
      allowedHosts.has(originHostname) ||
      (isLocalhost && (allowedHosts.has('localhost:3000') || allowedHosts.has('127.0.0.1:3000')))
    ) {
      next();
      return;
    }
  } catch {
    // Fall through to 403
  }

  res.status(403).json({ error: 'ORIGIN_NOT_ALLOWED' });
});

// Bounded LRU cache for synthesized audio
const audioCache = new Map<string, CachedAudio>();
let audioCacheBytes = 0;

function getCachedAudio(key: string): CachedAudio | undefined {
  const entry = audioCache.get(key);
  if (!entry) return undefined;
  audioCache.delete(key);
  audioCache.set(key, entry);
  return entry;
}

function setCachedAudio(key: string, value: CachedAudio): void {
  if (value.bytes > 2 * 1024 * 1024) return;
  const prev = audioCache.get(key);
  if (prev) {
    audioCacheBytes -= prev.bytes;
    audioCache.delete(key);
  }
  while (
    audioCache.size >= AUDIO_CACHE_MAX_ENTRIES ||
    audioCacheBytes + value.bytes > AUDIO_CACHE_MAX_BYTES
  ) {
    const oldestKey = audioCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = audioCache.get(oldestKey);
    if (oldest) audioCacheBytes -= oldest.bytes;
    audioCache.delete(oldestKey);
  }
  audioCache.set(key, value);
  audioCacheBytes += value.bytes;
}

// Voice library cache & deterministic role casting
type VoiceRegistry = {
  fetchedAt: number;
  voices: VoiceEntry[];
  cast: Record<string, VoiceEntry>;
  narrator: VoiceEntry | null;
};
let voiceCache: VoiceRegistry | null = null;
let inflightVoicesPromise: Promise<VoiceRegistry> | null = null;

function getApiKey(): string | null {
  const raw = process.env.CARTESIA_API_KEY?.trim();
  if (!raw || raw === 'MY_CARTESIA_API_KEY') return null;
  return raw;
}

function inferGender(rawGender: unknown, name: string, desc: string): 'feminine' | 'masculine' | 'unknown' {
  const g = typeof rawGender === 'string' ? rawGender.toLowerCase().trim() : '';
  if (g === 'feminine' || g === 'female' || g === 'woman' || g === 'f') return 'feminine';
  if (g === 'masculine' || g === 'male' || g === 'man' || g === 'm') return 'masculine';

  const text = `${name} ${desc}`.toLowerCase();
  if (/\b(woman|female|lady|girl|feminine|mulher|feminina|senhora|moça|queen|witch|mother)\b/.test(text)) {
    return 'feminine';
  }
  if (/\b(man|male|gentleman|boy|masculine|homem|masculino|senhor|rapaz|king|wizard|elder|father|baritone)\b/.test(text)) {
    return 'masculine';
  }
  return 'unknown';
}

function scorePortuguese(v: VoiceEntry): number {
  const lang = v.language.toLowerCase();
  if (lang === 'pt-br' || lang === 'pt_br') return 3;
  if (lang.startsWith('pt')) return 2;
  return 0;
}

function scoreNarrator(v: VoiceEntry): number {
  const text = `${v.name} ${v.description}`.toLowerCase();
  let score = scorePortuguese(v) * 10;
  if (/\b(narrator|narrador|storyteller|story|contador|calm|calmo|deep|grave|warm|quente|soothing|documentary|audiobook|baritone|mature|wise)\b/.test(text)) {
    score += 18;
  }
  if (v.gender === 'masculine') score += 6;
  if (/\b(excited|hyper|child|kid|criança|fast|shouting|comic|cartoon)\b/.test(text)) {
    score -= 10;
  }
  return score;
}

function scoreElder(v: VoiceEntry): number {
  const text = `${v.name} ${v.description}`.toLowerCase();
  let score = scorePortuguese(v) * 8;
  if (/\b(deep|grave|old|older|elder|mature|wise|authoritative|rough|gravelly|low|stern|boss|king|villain|baritone)\b/.test(text)) {
    score += 14;
  }
  return score;
}

function scoreYoung(v: VoiceEntry): number {
  const text = `${v.name} ${v.description}`.toLowerCase();
  let score = scorePortuguese(v) * 8;
  if (/\b(young|youth|boy|friendly|bright|warm|casual|conversational|curious|expressive|energetic)\b/.test(text)) {
    score += 12;
  }
  return score;
}

function normalizeVoices(items: RawCartesiaVoice[]): VoiceEntry[] {
  const seen = new Set<string>();
  const result: VoiceEntry[] = [];
  for (const item of items) {
    if (!item || typeof item.id !== 'string' || !UUID_REGEX.test(item.id)) continue;
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 80) : 'Voz Cartesia';
    const description = typeof item.description === 'string' ? item.description.trim().slice(0, 240) : '';
    const language = typeof item.language === 'string' ? item.language.trim().toLowerCase().slice(0, 16) : '';
    result.push({
      id: item.id,
      name,
      description,
      language,
      gender: inferGender(item.gender, name, description),
    });
  }
  return result;
}

function buildVoiceCast(allVoices: VoiceEntry[]): {
  cast: Record<string, VoiceEntry>;
  narrator: VoiceEntry | null;
} {
  if (allVoices.length === 0) return { cast: {}, narrator: null };

  // Prefer Portuguese voices first, then multilingual others so every character gets a distinct voice
  const sorted = [...allVoices].sort((a, b) => {
    const diff = scorePortuguese(b) - scorePortuguese(a);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });

  // 1. Choose ONE fixed narrator voice
  const narratorCandidates = [...sorted].sort((a, b) => scoreNarrator(b) - scoreNarrator(a));
  const narrator = narratorCandidates[0];
  const usedIds = new Set<string>([narrator.id]);

  const cast: Record<string, VoiceEntry> = {
    narrator,
    torre: narrator,
  };

  const femalePool = sorted.filter((v) => v.gender === 'feminine' && v.id !== narrator.id);
  const malePool = sorted.filter((v) => v.gender === 'masculine' && v.id !== narrator.id);
  const neutralPool = sorted.filter((v) => v.gender === 'unknown' && v.id !== narrator.id);

  const pickNext = (preferred: VoiceEntry[], fallback: VoiceEntry[]): VoiceEntry => {
    const ptPreferred = preferred.filter((v) => scorePortuguese(v) > 0);
    const ptFallback = fallback.filter((v) => scorePortuguese(v) > 0);

    const unusedPtPreferred = ptPreferred.find((v) => !usedIds.has(v.id));
    if (unusedPtPreferred) {
      usedIds.add(unusedPtPreferred.id);
      return unusedPtPreferred;
    }
    // Keep matching gender & authentic Portuguese accent before trying other genders
    if (ptPreferred.length > 0) {
      return ptPreferred[Object.keys(cast).length % ptPreferred.length];
    }
    const unusedPtFallback = ptFallback.find((v) => !usedIds.has(v.id));
    if (unusedPtFallback) {
      usedIds.add(unusedPtFallback.id);
      return unusedPtFallback;
    }
    if (ptFallback.length > 0) {
      return ptFallback[Object.keys(cast).length % ptFallback.length];
    }

    const unusedPreferred = preferred.find((v) => !usedIds.has(v.id));
    if (unusedPreferred) {
      usedIds.add(unusedPreferred.id);
      return unusedPreferred;
    }
    const unusedFallback = fallback.find((v) => !usedIds.has(v.id));
    if (unusedFallback) {
      usedIds.add(unusedFallback.id);
      return unusedFallback;
    }
    const pool = preferred.length > 0 ? preferred : fallback.length > 0 ? fallback : sorted;
    return pool[Object.keys(cast).length % pool.length];
  };

  // 2. Female characters
  for (const role of FEMALE_ROLES) {
    cast[role] = pickNext(femalePool, [...neutralPool, ...sorted.filter((v) => v.id !== narrator.id)]);
  }

  // 3. Elder / deep male characters
  const elderSorted = [...malePool].sort((a, b) => scoreElder(b) - scoreElder(a));
  for (const role of ELDER_MALE_ROLES) {
    cast[role] = pickNext(elderSorted, [...neutralPool, ...sorted.filter((v) => v.id !== narrator.id)]);
  }

  // 4. Young / standard male characters
  const youngSorted = [...malePool].sort((a, b) => scoreYoung(b) - scoreYoung(a));
  for (const role of YOUNG_MALE_ROLES) {
    cast[role] = pickNext(youngSorted, [...neutralPool, ...sorted.filter((v) => v.id !== narrator.id)]);
  }

  // Ensure any remaining allowlisted roles map safely
  for (const role of ALLOWED_ROLES) {
    if (!cast[role]) {
      cast[role] = FEMALE_SET.has(role)
        ? pickNext(femalePool, sorted)
        : ELDER_MALE_SET.has(role)
        ? pickNext(elderSorted, sorted)
        : narrator;
    }
  }

  return { cast, narrator };
}

async function fetchCartesiaVoicesPage(apiKey: string, query: string): Promise<RawCartesiaVoice[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${CARTESIA_BASE_URL}/voices${query}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Cartesia-Version': CARTESIA_VERSION,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`CARTESIA_VOICES_HTTP_${res.status}`);
    }
    const payload = (await res.json()) as { data?: unknown } | RawCartesiaVoice[];
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.data)) return payload.data as RawCartesiaVoice[];
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function getVoiceRegistry(apiKey: string): Promise<VoiceRegistry> {
  if (voiceCache && Date.now() - voiceCache.fetchedAt < VOICE_CACHE_TTL_MS) {
    return voiceCache;
  }
  if (inflightVoicesPromise) {
    return inflightVoicesPromise;
  }

  inflightVoicesPromise = (async () => {
    const collected: RawCartesiaVoice[] = [];
    // Fetch Portuguese voices first
    try {
      const ptVoices = await fetchCartesiaVoicesPage(apiKey, '?language=pt&limit=100');
      collected.push(...ptVoices);
    } catch {
      // Fall through to unfiltered fetch if language query isn't supported
    }

    // Supplement with general voices so we have enough distinct voices for the whole cast
    if (collected.length < 24) {
      const allVoices = await fetchCartesiaVoicesPage(apiKey, '?limit=100');
      collected.push(...allVoices);
    }

    const voices = normalizeVoices(collected);
    if (voices.length === 0) {
      throw new Error('CARTESIA_NO_VOICES');
    }
    const { cast, narrator } = buildVoiceCast(voices);
    const nextCache = { fetchedAt: Date.now(), voices, cast, narrator };
    voiceCache = nextCache;
    return nextCache;
  })();

  try {
    return await inflightVoicesPromise;
  } finally {
    inflightVoicesPromise = null;
  }
}

function mapExpressionConfig(role: string, expression: string): { emotion: string; speed: number } {
  if (role === 'narrator' || role === 'torre') {
    if (expression === 'sad' || expression === 'mysterious') return { emotion: expression === 'sad' ? 'sadness' : 'neutral', speed: 0.90 };
    if (expression === 'surprised') return { emotion: 'surprise', speed: 0.98 };
    if (expression === 'angry') return { emotion: 'anger', speed: 0.99 };
    return { emotion: 'neutral', speed: 0.94 };
  }

  const elderShift = ELDER_MALE_SET.has(role) ? -0.05 : role === 'migalha' ? 0.08 : 0;
  switch (expression) {
    case 'happy':
      return { emotion: 'joy', speed: clampSpeed(1.04 + elderShift) };
    case 'sad':
      return { emotion: 'sadness', speed: clampSpeed(0.90 + elderShift) };
    case 'angry':
      return { emotion: 'anger', speed: clampSpeed(1.07 + elderShift) };
    case 'surprised':
      return { emotion: 'surprise', speed: clampSpeed(1.05 + elderShift) };
    case 'mysterious':
      return { emotion: 'neutral', speed: clampSpeed(0.90 + elderShift) };
    case 'stern':
      return { emotion: 'neutral', speed: clampSpeed(0.94 + elderShift) };
    default:
      return { emotion: 'neutral', speed: clampSpeed(0.98 + elderShift) };
  }
}

function clampSpeed(value: number): number {
  return Number(Math.max(0.75, Math.min(1.25, value)).toFixed(2));
}

type SynthAttempt = {
  modelId: string;
  includeGenConfig: boolean;
  includeEmotion: boolean;
  outputFormat: { container: 'mp3'; encoding: 'mp3'; sample_rate: 44100 } | { container: 'wav'; encoding: 'pcm_s16le'; sample_rate: 44100 };
  contentType: string;
};

const SYNTH_ATTEMPTS: SynthAttempt[] = [
  {
    modelId: 'sonic-3.6',
    includeGenConfig: true,
    includeEmotion: true,
    outputFormat: { container: 'mp3', encoding: 'mp3', sample_rate: 44100 },
    contentType: 'audio/mpeg',
  },
  {
    modelId: 'sonic-3',
    includeGenConfig: true,
    includeEmotion: true,
    outputFormat: { container: 'mp3', encoding: 'mp3', sample_rate: 44100 },
    contentType: 'audio/mpeg',
  },
  {
    modelId: 'sonic-3',
    includeGenConfig: true,
    includeEmotion: false,
    outputFormat: { container: 'mp3', encoding: 'mp3', sample_rate: 44100 },
    contentType: 'audio/mpeg',
  },
  {
    modelId: 'sonic-2',
    includeGenConfig: false,
    includeEmotion: false,
    outputFormat: { container: 'wav', encoding: 'pcm_s16le', sample_rate: 44100 },
    contentType: 'audio/wav',
  },
];

async function synthesizeWithCartesia(
  apiKey: string,
  voiceId: string,
  transcript: string,
  speed: number,
  emotion: string
): Promise<{ buffer: Buffer; contentType: string }> {
  let lastStatus = 502;
  let lastReason = 'UPSTREAM_ERROR';

  for (const attempt of SYNTH_ATTEMPTS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const body: Record<string, unknown> = {
      model_id: attempt.modelId,
      transcript,
      voice: { mode: 'id', id: voiceId },
      language: 'pt',
      output_format: attempt.outputFormat,
    };

    if (attempt.includeGenConfig) {
      body.generation_config = attempt.includeEmotion
        ? { speed, volume: 1.0, emotion }
        : { speed, volume: 1.0 };
    }

    try {
      const res = await fetch(`${CARTESIA_BASE_URL}/tts/bytes`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Cartesia-Version': CARTESIA_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (res.ok) {
        const arr = await res.arrayBuffer();
        const buffer = Buffer.from(arr);
        if (buffer.length > 0) {
          return { buffer, contentType: attempt.contentType };
        }
      }

      lastStatus = res.status;
      if (res.status === 401 || res.status === 403) {
        throw new Error('CARTESIA_AUTH_FAILED');
      }
      if (res.status === 429) {
        throw new Error('CARTESIA_RATE_LIMITED');
      }
      if (res.status !== 400 && res.status !== 404 && res.status !== 422) {
        lastReason = `HTTP_${res.status}`;
        break;
      }
      lastReason = `HTTP_${res.status}`;
    } finally {
      clearTimeout(timeout);
    }
  }

  const err = new Error(`CARTESIA_SYNTH_FAILED_${lastReason}`);
  (err as Error & { statusCode?: number }).statusCode = lastStatus === 401 || lastStatus === 403 ? 401 : 502;
  throw err;
}

// Status endpoint (never leaks secrets)
app.get('/api/tts/status', async (_req: Request, res: Response) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    res.json({ configured: false, narratorName: null, voiceCount: 0 });
    return;
  }

  try {
    const registry = await getVoiceRegistry(apiKey);
    res.json({
      configured: true,
      narratorName: registry.narrator?.name || null,
      voiceCount: registry.voices.length,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    const authInvalid = msg.includes('401') || msg.includes('403');
    res.json({
      configured: !authInvalid,
      narratorName: null,
      voiceCount: 0,
      error: authInvalid ? 'INVALID_API_KEY' : 'VOICES_UNAVAILABLE',
    });
  }
});

// Cast & voice directory endpoint
app.get('/api/tts/voices', async (_req: Request, res: Response) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    res.status(503).json({ error: 'CARTESIA_NOT_CONFIGURED' });
    return;
  }

  try {
    const registry = await getVoiceRegistry(apiKey);
    const sanitizedCast: Record<string, { id: string; name: string; language: string; gender: string }> = {};
    for (const [role, entry] of Object.entries(registry.cast)) {
      sanitizedCast[role] = {
        id: entry.id,
        name: entry.name,
        language: entry.language,
        gender: entry.gender,
      };
    }
    res.json({
      configured: true,
      narratorVoiceId: registry.narrator?.id || null,
      cast: sanitizedCast,
      voices: registry.voices.slice(0, 60).map((v) => ({
        id: v.id,
        name: v.name,
        language: v.language,
        gender: v.gender,
      })),
    });
  } catch {
    res.status(502).json({ error: 'CARTESIA_VOICES_FAILED' });
  }
});

// Synthesize speech endpoint
app.post('/api/tts', async (req: Request, res: Response) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    res.status(503).json({ error: 'CARTESIA_NOT_CONFIGURED' });
    return;
  }

  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'RATE_LIMITED' });
    return;
  }

  const body = req.body as Record<string, unknown> | undefined;
  const rawText = typeof body?.text === 'string' ? body.text.replace(/\s+/g, ' ').trim() : '';
  const rawRole = typeof body?.role === 'string' ? body.role.trim().toLowerCase() : 'narrator';
  const rawExpression = typeof body?.expression === 'string' ? body.expression.trim().toLowerCase() : 'neutral';
  const rawVoiceId = typeof body?.voiceId === 'string' ? body.voiceId.trim() : '';

  if (!rawText || rawText.length > MAX_TEXT_LENGTH) {
    res.status(400).json({ error: 'INVALID_TEXT' });
    return;
  }
  if (!ALLOWED_ROLES.has(rawRole)) {
    res.status(400).json({ error: 'INVALID_ROLE' });
    return;
  }
  if (!ALLOWED_EXPRESSIONS.has(rawExpression)) {
    res.status(400).json({ error: 'INVALID_EXPRESSION' });
    return;
  }
  if (rawVoiceId && !UUID_REGEX.test(rawVoiceId)) {
    res.status(400).json({ error: 'INVALID_VOICE_ID' });
    return;
  }

  try {
    const registry = await getVoiceRegistry(apiKey);
    let chosenVoice: VoiceEntry | undefined;

    if (rawVoiceId) {
      chosenVoice = registry.voices.find((v) => v.id === rawVoiceId);
      if (!chosenVoice) {
        res.status(400).json({ error: 'UNKNOWN_VOICE_ID' });
        return;
      }
    } else {
      chosenVoice = registry.cast[rawRole] || registry.narrator || registry.voices[0];
    }

    if (!chosenVoice) {
      res.status(502).json({ error: 'NO_VOICE_AVAILABLE' });
      return;
    }

    const { emotion, speed } = mapExpressionConfig(rawRole, rawExpression);
    const cacheKey = `${chosenVoice.id}|${emotion}|${speed}|${rawText}`;
    const cached = getCachedAudio(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.setHeader('X-Voice-Name', encodeURIComponent(cached.voiceName));
      res.setHeader('X-Voice-Role', rawRole);
      res.send(cached.buffer);
      return;
    }

    const { buffer, contentType } = await synthesizeWithCartesia(
      apiKey,
      chosenVoice.id,
      rawText,
      speed,
      emotion
    );

    setCachedAudio(cacheKey, {
      buffer,
      contentType,
      voiceName: chosenVoice.name,
      bytes: buffer.byteLength,
    });

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Voice-Name', encodeURIComponent(chosenVoice.name));
    res.setHeader('X-Voice-Role', rawRole);
    res.send(buffer);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'CARTESIA_AUTH_FAILED') {
      res.status(401).json({ error: 'CARTESIA_AUTH_FAILED' });
      return;
    }
    if (msg === 'CARTESIA_RATE_LIMITED') {
      res.status(429).json({ error: 'CARTESIA_RATE_LIMITED' });
      return;
    }
    res.status(502).json({ error: 'CARTESIA_SYNTH_FAILED' });
  }
});

// JSON error guard for malformed payloads
app.use('/api', (err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
  if (err && err.status === 400) {
    res.status(400).json({ error: 'INVALID_JSON' });
    return;
  }
  next(err);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const configured = Boolean(getApiKey());
    console.log(`[server] A Estrada de Tobin em http://localhost:${PORT} (Cartesia TTS: ${configured ? 'ativo' : 'aguardando CARTESIA_API_KEY'})`);
  });
}

startServer().catch((err) => {
  console.error('[server] Falha ao iniciar:', err instanceof Error ? err.message : 'erro desconhecido');
  process.exit(1);
});
