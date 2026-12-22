import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../i18n/translations';
import { ambientMusic } from '../utils/ambientMusic';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';
export type PlaybackStatus = 'idle' | 'loading' | 'speaking' | 'paused';

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [subIndex: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface UseChefFazalinaVoiceOptions {
  voiceEnabled: boolean;
  language: Language;
  onTranscriptReady?: (text: string) => void;
  onError?: (msg: string) => void;
}

interface SharedPlaybackSnapshot {
  status: PlaybackStatus;
  text: string;
  notice: string | null;
  autoplayBlocked: boolean;
}

interface TtsFetchResult {
  audioUrl?: string;
  unavailableMessage?: string;
  rateLimited?: boolean;
  retryAfterSeconds?: number;
}

// Tiny valid 1-sample silent WAV used to unlock the shared <audio> element inside a user gesture
// so automatic playback still succeeds after async chat + TTS responses finish.
const SILENT_WAV_DATA_URL =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const generatedAudioCache = new Map<string, string>();
const inFlightTtsRequests = new Map<string, Promise<TtsFetchResult>>();
const playbackListeners = new Set<(snap: SharedPlaybackSnapshot) => void>();

let activePlaybackId = 0;
let sharedAudioElement: HTMLAudioElement | null = null;
let audioUnlocked = false;
let activeAudio: HTMLAudioElement | null = null;
let activeUsingWebSpeech = false;
let activeFetchAbort: AbortController | null = null;
let activeFinishResolve: (() => void) | null = null;
let activeQueueSessionId = 0;
let activeQueueEnded = true;
let activeQueueItems: string[] = [];
let activeQueueWake: (() => void) | null = null;
let pendingBlockedAudio: { url: string; text: string; language: Language } | null = null;
const ttsCooldownUntilByLang: Record<Language, number> = { ms: 0, en: 0 };
const ttsLastNoticeByLang: Record<Language, string | null> = { ms: null, en: null };
let currentSnapshot: SharedPlaybackSnapshot = {
  status: 'idle',
  text: '',
  notice: null,
  autoplayBlocked: false,
};

function getOrCreateSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudioElement) {
    sharedAudioElement = new Audio();
    sharedAudioElement.preload = 'auto';
  }
  return sharedAudioElement;
}

function unlockSharedAudio(): void {
  const el = getOrCreateSharedAudio();
  if (!el || audioUnlocked || currentSnapshot.status !== 'idle') return;
  try {
    el.muted = true;
    el.src = SILENT_WAV_DATA_URL;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (activeAudio !== el && el.src === SILENT_WAV_DATA_URL) {
          el.pause();
          el.currentTime = 0;
          el.muted = false;
        }
        audioUnlocked = true;
      }).catch(() => {
        if (activeAudio !== el) {
          el.muted = false;
        }
      });
    } else {
      el.muted = false;
      audioUnlocked = true;
    }
  } catch {
    el.muted = false;
  }
}

function base64ToAudioObjectUrl(base64: string, mimeType: string): string {
  try {
    const binary = window.atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch {
    return `data:${mimeType};base64,${base64}`;
  }
}

function normalizeSpokenCacheText(raw: string): string {
  return raw
    .replace(/[*_`#>]/g, ' ')
    .replace(/[—–]/g, ', ')
    .replace(/\|/g, ', ')
    .replace(/\s+-\s+/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/,\s*,+/g, ',')
    .trim()
    .slice(0, 750)
    .toLowerCase();
}

function normalizeCacheKey(text: string, language: Language): string {
  const voiceTag = language === 'en' ? 'en-ava-neural' : 'ms-aoede-gemini-v1';
  return `${voiceTag}:${normalizeSpokenCacheText(text)}`;
}

function updateSnapshot(
  status: PlaybackStatus,
  text = currentSnapshot.text,
  notice: string | null = currentSnapshot.notice,
  autoplayBlocked = false
) {
  currentSnapshot = {
    status,
    text: status === 'idle' ? '' : text,
    notice,
    autoplayBlocked,
  };
  ambientMusic.setDucked(status === 'speaking' || status === 'loading');
  playbackListeners.forEach((listener) => listener(currentSnapshot));
}

function stopSharedVoice() {
  activePlaybackId += 1;
  activeQueueSessionId += 1;
  activeQueueEnded = true;
  activeQueueItems = [];
  if (activeQueueWake) {
    const wake = activeQueueWake;
    activeQueueWake = null;
    wake();
  }

  if (activeFetchAbort) {
    activeFetchAbort.abort();
    activeFetchAbort = null;
  }

  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    try {
      activeAudio.currentTime = 0;
    } catch {
      // ignore if audio not yet loaded
    }
    activeAudio = null;
  }

  pendingBlockedAudio = null;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  activeUsingWebSpeech = false;

  if (activeFinishResolve) {
    const resolve = activeFinishResolve;
    activeFinishResolve = null;
    resolve();
  }

  if (currentSnapshot.status !== 'idle' || currentSnapshot.autoplayBlocked) {
    updateSnapshot('idle', '', currentSnapshot.notice, false);
  }
}

function pauseSharedVoice() {
  if (currentSnapshot.status !== 'speaking') return;

  if (activeAudio && !activeAudio.paused) {
    activeAudio.pause();
    updateSnapshot('paused');
    return;
  }

  if (activeUsingWebSpeech && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
    updateSnapshot('paused');
  }
}

function resumeSharedVoice() {
  if (currentSnapshot.status !== 'paused') return;

  if (activeAudio && activeAudio.paused) {
    void activeAudio.play().catch(() => {
      stopSharedVoice();
    });
    updateSnapshot('speaking');
    return;
  }

  if (activeUsingWebSpeech && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
    updateSnapshot('speaking');
  }
}

const MALE_VOICE_RE =
  /\b(?:male|man|boy|osman|rizal|aziz|ahmad|hafiz|zaki|ardi|david|mark|daniel|fred|albert|guy|ryan|george|thomas|james|rishi)\b/i;
const FEMALE_EN_RE =
  /\b(?:aria|jenny|ava|allison|samantha|karen|moira|tessa|serena|fiona|victoria|sonia|libby|female|woman|girl|zira|susan|hazel|catherine|claire)\b/i;
const FEMALE_MS_RE =
  /\b(?:yasmin|amira|female|woman|girl|siti|fazalina|nur|aisyah|aina|hana|maya)\b/i;
const INDONESIAN_RE = /\b(?:indonesia|indonesian|gadis|damayanti|ardi)\b/i;

function getLoadedVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', finish);
    window.setTimeout(finish, 250);
  });
}

function playWithWebSpeech(text: string, language: Language, playbackId: number): Promise<void> {
  return new Promise((resolve) => {
    if (
      playbackId !== activePlaybackId ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
    activeUsingWebSpeech = true;
    activeFinishResolve = resolve;
    updateSnapshot('speaking', text);

    const done = () => {
      if (activeFinishResolve === resolve) {
        activeFinishResolve = null;
      }
      activeUsingWebSpeech = false;
      resolve();
    };

    void getLoadedVoices().then((voices) => {
      if (playbackId !== activePlaybackId) {
        done();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);

      if (language === 'en') {
        // Natural, relaxed native English female voice settings
        utterance.lang = 'en-US';
        utterance.rate = 0.98;
        utterance.pitch = 1.0;

        const scoreEnglishFemale = (v: SpeechSynthesisVoice): number => {
          const langLower = v.lang.toLowerCase();
          if (!langLower.startsWith('en')) return -300;
          const name = v.name;
          if (MALE_VOICE_RE.test(name)) return -250;
          let score = 40;
          if (/natural|neural|online|enhanced|premium/i.test(name)) score += 60;
          if (FEMALE_EN_RE.test(name) || /google uk english female/i.test(name)) score += 75;
          if (/en-us|en-gb|en-au/i.test(langLower)) score += 15;
          if (/microsoft|google|apple/i.test(name)) score += 10;
          if (/espeak|compact/i.test(name)) score -= 50;
          return score;
        };

        const bestEnglishVoice = voices
          .filter((v) => scoreEnglishFemale(v) > 0)
          .sort((a, b) => scoreEnglishFemale(b) - scoreEnglishFemale(a))[0];

        if (bestEnglishVoice) {
          utterance.voice = bestEnglishVoice;
          utterance.lang = bestEnglishVoice.lang;
        }
      } else {
        // Strictly select Malaysian Malay FEMALE voice (NEVER male like Osman, NEVER Indonesian)
        utterance.lang = 'ms-MY';
        utterance.rate = 0.99;
        utterance.pitch = 1.02;

        const scoreMalaysianFemale = (v: SpeechSynthesisVoice): number => {
          const langLower = v.lang.toLowerCase();
          const name = v.name;
          if (langLower.startsWith('id') || INDONESIAN_RE.test(name)) return -400;
          if (MALE_VOICE_RE.test(name)) return -350;
          if (!langLower.startsWith('ms') && !/\bmalay\b/i.test(name)) return -200;
          let score = 60;
          if (langLower === 'ms-my' || /\bmalaysia\b/i.test(name)) score += 45;
          if (FEMALE_MS_RE.test(name)) score += 80;
          if (/natural|neural|online|enhanced|premium/i.test(name)) score += 25;
          return score;
        };

        const femaleMalayVoice = voices
          .filter((v) => scoreMalaysianFemale(v) > 0)
          .sort((a, b) => scoreMalaysianFemale(b) - scoreMalaysianFemale(a))[0];

        if (femaleMalayVoice) {
          utterance.voice = femaleMalayVoice;
          utterance.lang = femaleMalayVoice.lang;
        } else {
          // If the device only ships male Osman for ms-MY, do not let OS auto-pick a male voice:
          // fall back to a verified non-male voice only if no female ms-MY exists.
          const anyFemaleFallback = voices.find(
            (v) => !MALE_VOICE_RE.test(v.name) && (FEMALE_MS_RE.test(v.name) || FEMALE_EN_RE.test(v.name))
          );
          if (anyFemaleFallback) {
            utterance.voice = anyFemaleFallback;
          }
        }
      }

      utterance.onend = done;
      utterance.onerror = done;
      window.speechSynthesis.speak(utterance);
    });
  });
}

function buildClientUnavailableMsg(language: Language, retryAfterSeconds = 60, rateLimited = true): string {
  const waitText =
    retryAfterSeconds >= 60
      ? `lebih kurang ${Math.max(1, Math.round(retryAfterSeconds / 60))} minit`
      : `${Math.max(15, retryAfterSeconds)} saat`;
  if (language === 'en') {
    return `The English voice (Ava) is temporarily unavailable. Please try again in ${Math.max(10, retryAfterSeconds)} seconds — no robotic fallback voice is used.`;
  }
  return rateLimited
    ? `Had penjanaan suara Bahasa Melayu (Aoede) telah dicapai buat sementara waktu. Suara asal akan disambung semula secara automatik — sila cuba lagi dalam ${waitText}. Tiada suara robotik digunakan sebagai ganti.`
    : `Suara asal Bahasa Melayu (Aoede) sedang sibuk atau tergendala buat seketika. Sila cuba lagi dalam ${waitText}. Tiada suara robotik digunakan sebagai ganti.`;
}

function buildClientMalayUnavailableMsg(retryAfterSeconds = 60, rateLimited = true): string {
  return buildClientUnavailableMsg('ms', retryAfterSeconds, rateLimited);
}

async function fetchTtsAudioUrl(
  cleanText: string,
  language: Language,
  cacheKey: string,
  isPreload = false
): Promise<TtsFetchResult> {
  const cached = generatedAudioCache.get(cacheKey);
  if (cached) return { audioUrl: cached };

  const now = Date.now();
  if (now < ttsCooldownUntilByLang[language]) {
    const remainingSec = Math.max(5, Math.ceil((ttsCooldownUntilByLang[language] - now) / 1000));
    return {
      unavailableMessage:
        ttsLastNoticeByLang[language] ?? buildClientUnavailableMsg(language, remainingSec, true),
      rateLimited: true,
      retryAfterSeconds: remainingSec,
    };
  }

  const existing = inFlightTtsRequests.get(cacheKey);
  if (existing) return existing;

  const abortController = new AbortController();
  if (!isPreload) {
    activeFetchAbort = abortController;
  }
  const timeoutMs = language === 'ms' ? 42000 : 15000;
  const timeoutId = window.setTimeout(() => abortController.abort(), timeoutMs);

  const reqPromise = (async (): Promise<TtsFetchResult> => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: JSON.stringify({ text: cleanText, language }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        audioBase64?: string | null;
        mimeType?: string;
        rateLimited?: boolean;
        voiceUnavailable?: boolean;
        retryAfterSeconds?: number;
        message?: string;
        fallback?: string;
      };

      if (data.audioBase64) {
        const mime = data.mimeType || 'audio/wav';
        const audioUrl = base64ToAudioObjectUrl(data.audioBase64, mime);
        if (generatedAudioCache.size >= 150) {
          const oldestKey = generatedAudioCache.keys().next().value;
          if (oldestKey) {
            const oldestUrl = generatedAudioCache.get(oldestKey);
            if (oldestUrl && oldestUrl.startsWith('blob:')) {
              URL.revokeObjectURL(oldestUrl);
            }
            generatedAudioCache.delete(oldestKey);
          }
        }
        generatedAudioCache.set(cacheKey, audioUrl);
        ttsCooldownUntilByLang[language] = 0;
        ttsLastNoticeByLang[language] = null;
        return { audioUrl };
      }

      if (data.rateLimited || data.voiceUnavailable || !res.ok) {
        const retrySec = Math.max(15, Number(data.retryAfterSeconds || 45));
        ttsCooldownUntilByLang[language] = Date.now() + retrySec * 1000;
        const msg =
          data.message ||
          (language === 'ms'
            ? buildClientMalayUnavailableMsg(retrySec, Boolean(data.rateLimited))
            : undefined);
        if (language === 'ms') {
          ttsLastNoticeByLang.ms = msg ?? null;
        }
        return {
          unavailableMessage: msg,
          rateLimited: Boolean(data.rateLimited),
          retryAfterSeconds: retrySec,
        };
      }

      return {};
    } catch (err: unknown) {
      if (abortController.signal.aborted && activePlaybackId !== 0 && !isPreload) {
        const isTimeout = err instanceof DOMException && err.name === 'AbortError';
        if (language === 'ms' && isTimeout) {
          return {
            unavailableMessage: buildClientMalayUnavailableMsg(30, false),
            rateLimited: false,
            retryAfterSeconds: 30,
          };
        }
      }
      return language === 'ms'
        ? {
            unavailableMessage: buildClientMalayUnavailableMsg(30, false),
            rateLimited: false,
            retryAfterSeconds: 30,
          }
        : {};
    } finally {
      window.clearTimeout(timeoutId);
      inFlightTtsRequests.delete(cacheKey);
      if (!isPreload && activeFetchAbort === abortController) {
        activeFetchAbort = null;
      }
    }
  })();

  inFlightTtsRequests.set(cacheKey, reqPromise);
  return reqPromise;
}

function preloadSharedVoice(text: string, language: Language, allowMalay = false): void {
  // For Malay, skip unplayed background preloads on mount, but allow preloading Step N+1
  // once the user is actively listening in Cooking Mode so the next step starts instantly.
  if (language === 'ms' && !allowMalay) return;
  const cleanText = text.trim();
  if (!cleanText || Date.now() < ttsCooldownUntilByLang[language]) return;
  const cacheKey = normalizeCacheKey(cleanText, language);
  if (generatedAudioCache.has(cacheKey) || inFlightTtsRequests.has(cacheKey)) return;
  void fetchTtsAudioUrl(cleanText, language, cacheKey, true);
}

async function playAudioElement(
  audioUrl: string,
  cleanText: string,
  myPlaybackId: number,
  language: Language
): Promise<'played' | 'blocked' | 'cancelled'> {
  if (activePlaybackId !== myPlaybackId) return 'cancelled';

  const audio = getOrCreateSharedAudio() ?? new Audio();
  audio.onended = null;
  audio.onerror = null;
  audio.muted = false;
  audio.preload = 'auto';
  audio.src = audioUrl;
  try {
    audio.currentTime = 0;
  } catch {
    // ignore before metadata
  }
  activeAudio = audio;
  pendingBlockedAudio = null;
  updateSnapshot('speaking', cleanText, null, false);

  return new Promise<'played' | 'blocked' | 'cancelled'>((resolve) => {
    let settled = false;
    activeFinishResolve = () => {
      if (settled) return;
      settled = true;
      resolve('cancelled');
    };
    const finish = (outcome: 'played' | 'blocked' | 'cancelled') => {
      if (settled) return;
      settled = true;
      if (activeFinishResolve) activeFinishResolve = null;
      if (activeAudio === audio) activeAudio = null;
      resolve(outcome);
    };
    audio.onended = () => finish('played');
    audio.onerror = () => finish('played');

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          audioUnlocked = true;
        })
        .catch((err: unknown) => {
          if (activePlaybackId !== myPlaybackId) {
            finish('cancelled');
            return;
          }
          const isAutoplayBlocked =
            err instanceof DOMException &&
            (err.name === 'NotAllowedError' || err.name === 'AbortError');
          if (isAutoplayBlocked && err.name === 'NotAllowedError') {
            pendingBlockedAudio = { url: audioUrl, text: cleanText, language };
            const msg =
              language === 'en'
                ? 'Your browser paused automatic audio. Tap Play to listen.'
                : 'Pelayar menyekat main balik automatik. Tekan Main untuk mendengar suara Chef Fazalina.';
            updateSnapshot('idle', '', msg, true);
            finish('blocked');
            return;
          }
          finish('played');
        });
    } else {
      audioUnlocked = true;
    }
  });
}

function startQueueRunner(
  sessionId: number,
  playbackId: number,
  language: Language,
  onUnavailable?: (msg: string) => void
) {
  void (async () => {
    while (activeQueueSessionId === sessionId && activePlaybackId === playbackId) {
      if (activeQueueItems.length === 0) {
        if (activeQueueEnded) break;
        await new Promise<void>((resolve) => {
          activeQueueWake = resolve;
        });
        continue;
      }

      const chunk = activeQueueItems.shift()!;
      const cacheKey = normalizeCacheKey(chunk, language);

      // Immediately start pre-fetching the next queued chunk while the current one plays
      if (activeQueueItems.length > 0) {
        const nextChunk = activeQueueItems[0];
        const nextKey = normalizeCacheKey(nextChunk, language);
        if (!generatedAudioCache.has(nextKey) && !inFlightTtsRequests.has(nextKey)) {
          void fetchTtsAudioUrl(nextChunk, language, nextKey, true);
        }
      }

      const instantUrl = generatedAudioCache.get(cacheKey);
      if (instantUrl) {
        const outcome = await playAudioElement(instantUrl, chunk, playbackId, language);
        if (outcome === 'blocked' || outcome === 'cancelled') return;
        continue;
      }

      updateSnapshot('loading', chunk, null, false);
      const result = await fetchTtsAudioUrl(chunk, language, cacheKey);
      if (activeQueueSessionId !== sessionId || activePlaybackId !== playbackId) return;

      if (result.audioUrl) {
        const outcome = await playAudioElement(result.audioUrl, chunk, playbackId, language);
        if (outcome === 'blocked' || outcome === 'cancelled') return;
        continue;
      }

      const notice =
        result.unavailableMessage ??
        buildClientUnavailableMsg(language, 30, Boolean(result.rateLimited));
      updateSnapshot('idle', '', notice, false);
      onUnavailable?.(notice);
      return;
    }

    if (activeQueueSessionId === sessionId && activePlaybackId === playbackId) {
      activeAudio = null;
      activeFinishResolve = null;
      activeFetchAbort = null;
      updateSnapshot('idle', '', null, false);
    }
  })();
}

async function playSharedVoice(
  text: string,
  language: Language,
  onUnavailable?: (msg: string) => void
): Promise<void> {
  const cleanText = text.trim();
  if (!cleanText) return;

  stopSharedVoice();

  const myPlaybackId = activePlaybackId;
  const cacheKey = normalizeCacheKey(cleanText, language);

  // Instant cached hit -> 0ms playback, zero API quota consumed!
  const instantAudioUrl = generatedAudioCache.get(cacheKey);
  if (instantAudioUrl) {
    try {
      const outcome = await playAudioElement(instantAudioUrl, cleanText, myPlaybackId, language);
      if (outcome === 'played' && activePlaybackId === myPlaybackId) {
        updateSnapshot('idle', '', null, false);
      }
    } finally {
      if (activePlaybackId === myPlaybackId) {
        activeAudio = null;
        activeFinishResolve = null;
      }
    }
    return;
  }

  // NEVER silently fall back to a robotic browser voice for either Malay or English!
  if (Date.now() < ttsCooldownUntilByLang[language]) {
    const remainingSec = Math.max(5, Math.ceil((ttsCooldownUntilByLang[language] - Date.now()) / 1000));
    const notice =
      ttsLastNoticeByLang[language] ?? buildClientUnavailableMsg(language, remainingSec, true);
    updateSnapshot('idle', '', notice, false);
    onUnavailable?.(notice);
    return;
  }

  updateSnapshot('loading', cleanText, null, false);

  try {
    const result = await fetchTtsAudioUrl(cleanText, language, cacheKey);
    if (activePlaybackId !== myPlaybackId) return;

    if (result.audioUrl) {
      const outcome = await playAudioElement(result.audioUrl, cleanText, myPlaybackId, language);
      if (outcome === 'played' && activePlaybackId === myPlaybackId) {
        updateSnapshot('idle', '', null, false);
      }
      return;
    }

    const notice =
      result.unavailableMessage ??
      buildClientUnavailableMsg(language, 30, Boolean(result.rateLimited));
    updateSnapshot('idle', '', notice, false);
    onUnavailable?.(notice);
  } finally {
    if (activePlaybackId === myPlaybackId) {
      activeAudio = null;
      activeFetchAbort = null;
      activeFinishResolve = null;
      activeUsingWebSpeech = false;
      if (currentSnapshot.status !== 'idle') {
        updateSnapshot('idle', '', currentSnapshot.notice, currentSnapshot.autoplayBlocked);
      }
    }
  }
}

export function useChefMimiVoice({
  voiceEnabled,
  language,
  onTranscriptReady,
  onError,
}: UseChefFazalinaVoiceOptions) {
  const [micState, setMicState] = useState<'idle' | 'listening' | 'processing'>('idle');
  const [playback, setPlayback] = useState<SharedPlaybackSnapshot>(currentSnapshot);
  const [recognizedText, setRecognizedText] = useState('');
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [usingFallbackRecorder, setUsingFallbackRecorder] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const onTranscriptRef = useRef(onTranscriptReady);
  onTranscriptRef.current = onTranscriptReady;

  const isLoadingVoice = playback.status === 'loading';
  const isPaused = playback.status === 'paused';
  const isSpeaking = playback.status === 'speaking';

  const voiceState: VoiceState =
    micState === 'listening'
      ? 'listening'
      : micState === 'processing'
        ? 'processing'
        : isSpeaking || isLoadingVoice
          ? 'speaking'
          : 'idle';

  useEffect(() => {
    const listener = (snap: SharedPlaybackSnapshot) => setPlayback(snap);
    playbackListeners.add(listener);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      playbackListeners.delete(listener);
    };
  }, []);

  const getSpeechRecognitionCtor = () => {
    if (typeof window === 'undefined') return null;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    return win.SpeechRecognition || win.webkitSpeechRecognition || null;
  };

  const stopSpeaking = useCallback(() => {
    stopSharedVoice();
  }, []);

  const pauseSpeaking = useCallback(() => {
    pauseSharedVoice();
  }, []);

  const resumeSpeaking = useCallback(() => {
    resumeSharedVoice();
  }, []);

  const togglePauseResume = useCallback(() => {
    if (currentSnapshot.status === 'speaking') {
      pauseSharedVoice();
    } else if (currentSnapshot.status === 'paused') {
      resumeSharedVoice();
    }
  }, []);

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const unlockAudio = useCallback(() => {
    unlockSharedAudio();
  }, []);

  const playPendingBlockedAudio = useCallback(async () => {
    unlockSharedAudio();
    const pending = pendingBlockedAudio;
    if (!pending) return;
    pendingBlockedAudio = null;
    stopSharedVoice();
    const myPlaybackId = activePlaybackId;
    const outcome = await playAudioElement(pending.url, pending.text, myPlaybackId, pending.language);
    if (outcome === 'played' && activePlaybackId === myPlaybackId) {
      updateSnapshot('idle', '', null, false);
    }
  }, []);

  const speak = useCallback(
    async (text: string, forceSpeak = false) => {
      if (!text.trim()) return;
      unlockSharedAudio();
      setLastSpokenText(text);
      if (!forceSpeak && !voiceEnabled) return;
      await playSharedVoice(text, language, (msg) => {
        onErrorRef.current?.(msg);
      });
    },
    [voiceEnabled, language]
  );

  const preloadVoice = useCallback(
    (text: string, allowMalay = false) => {
      if (!voiceEnabled) return;
      preloadSharedVoice(text, language, allowMalay);
    },
    [voiceEnabled, language]
  );

  const startSpeechStream = useCallback(
    (forceSpeak = false) => {
      if (!forceSpeak && !voiceEnabled) return -1;
      stopSharedVoice();
      const sessionId = activeQueueSessionId;
      const playbackId = activePlaybackId;
      activeQueueEnded = false;
      activeQueueItems = [];
      startQueueRunner(sessionId, playbackId, language, (msg) => {
        onErrorRef.current?.(msg);
      });
      return sessionId;
    },
    [voiceEnabled, language]
  );

  const pushSpeechChunk = useCallback(
    (sessionId: number, chunkText: string) => {
      const clean = chunkText.trim();
      if (!clean || sessionId !== activeQueueSessionId) return;
      activeQueueItems.push(clean);
      // Pre-fetch immediately so chunk playback is ready without waiting for prior audio to end
      const cacheKey = normalizeCacheKey(clean, language);
      if (!generatedAudioCache.has(cacheKey) && !inFlightTtsRequests.has(cacheKey)) {
        void fetchTtsAudioUrl(clean, language, cacheKey, true);
      }
      if (activeQueueWake) {
        const wake = activeQueueWake;
        activeQueueWake = null;
        wake();
      }
    },
    [language]
  );

  const finishSpeechStream = useCallback((sessionId: number) => {
    if (sessionId !== activeQueueSessionId) return;
    activeQueueEnded = true;
    if (activeQueueWake) {
      const wake = activeQueueWake;
      activeQueueWake = null;
      wake();
    }
  }, []);

  const replayLastVoice = useCallback(
    (forceSpeak = true) => {
      if (lastSpokenText) {
        void speak(lastSpokenText, forceSpeak);
      }
    },
    [lastSpokenText, speak]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const startFallbackRecording = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        onError?.(
          language === 'en'
            ? 'Your browser does not support microphone input. Please type your question.'
            : 'Pelayar anda tidak menyokong mikrofon. Sila taip soalan anda.'
        );
        setMicState('idle');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      setUsingFallbackRecorder(true);
      setMicState('listening');

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setUsingFallbackRecorder(false);
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) {
          setMicState('idle');
          return;
        }
        setMicState('processing');
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              resolve(result.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('Failed to read audio.'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: recorder.mimeType || 'audio/webm',
              language,
            }),
          });
          const data = (await res.json()) as { text?: string; error?: string };
          if (!res.ok || !data.text) {
            onError?.(
              data.error ||
                (language === 'en'
                  ? 'No speech detected. Please try again.'
                  : 'Suara tidak dapat dikesan. Sila cuba lagi.')
            );
          } else {
            setRecognizedText(data.text);
            onTranscriptRef.current?.(data.text);
          }
        } catch {
          onError?.(
            language === 'en'
              ? 'Could not process voice audio. Please try again.'
              : 'Gagal memproses suara anda. Sila cuba lagi.'
          );
        } finally {
          setMicState('idle');
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
    } catch {
      onError?.(
        language === 'en'
          ? 'Microphone permission denied. Please allow microphone access in your browser.'
          : 'Akses mikrofon tidak dibenarkan. Sila benarkan kebenaran mikrofon di pelayar.'
      );
      setMicState('idle');
    }
  }, [language, onError]);

  const startListening = useCallback(() => {
    unlockSharedAudio();
    stopSharedVoice();
    setRecognizedText('');

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      void startFallbackRecording();
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = language === 'en' ? 'en-MY' : 'ms-MY';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let latestTranscript = '';

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
        }
        latestTranscript = combined.trim();
        setRecognizedText(latestTranscript);
      };

      recognition.onerror = (ev) => {
        if (ev.error === 'aborted') {
          setMicState('idle');
        } else if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          onError?.(
            language === 'en'
              ? 'Microphone permission is required to talk with Chef Fazalina.'
              : 'Kebenaran mikrofon diperlukan untuk bercakap dengan Chef Fazalina.'
          );
          setMicState('idle');
        } else if (ev.error === 'no-speech') {
          onError?.(
            language === 'en'
              ? 'No speech detected. Tap the microphone and speak closer.'
              : 'Tiada suara dikesan. Tekan mikrofon dan cuba bercakap lebih dekat.'
          );
          setMicState('idle');
        } else {
          void startFallbackRecording();
        }
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        if (latestTranscript) {
          onTranscriptRef.current?.(latestTranscript);
        }
        setMicState((prev) => (prev === 'listening' ? 'idle' : prev));
      };

      recognitionRef.current = recognition;
      setMicState('listening');
      recognition.start();
    } catch {
      void startFallbackRecording();
    }
  }, [language, startFallbackRecording, onError]);

  useEffect(() => {
    if (!voiceEnabled) {
      stopSharedVoice();
    }
  }, [voiceEnabled]);

  // Stop any playing audio immediately when switching BM <-> English so voices never cross over
  useEffect(() => {
    stopSharedVoice();
    updateSnapshot('idle', '', null);
  }, [language]);

  useEffect(() => {
    ambientMusic.setDucked(voiceState === 'listening' || isSpeaking || isLoadingVoice);
  }, [voiceState, isSpeaking, isLoadingVoice]);

  useEffect(() => {
    return () => {
      ambientMusic.setDucked(false);
      stopSharedVoice();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    voiceState,
    playbackStatus: playback.status,
    voiceNotice: playback.notice,
    autoplayBlocked: playback.autoplayBlocked,
    isLoadingVoice,
    isPaused,
    isSpeaking,
    recognizedText,
    lastSpokenText,
    usingFallbackRecorder,
    unlockAudio,
    playPendingBlockedAudio,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
    togglePauseResume,
    replayLastVoice,
    preloadVoice,
    startSpeechStream,
    pushSpeechChunk,
    finishSpeechStream,
  };
}
