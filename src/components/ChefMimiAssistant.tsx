import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RECIPES, type Recipe } from '../data/recipes';
import { getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { useChefMimiVoice, type VoiceState } from '../hooks/useSpeech';
import { ChefMimiAvatar } from './ChefMimiAvatar';
import { CookingLoader, CuteSticker } from './CuteVisuals';
import { soundFX } from '../utils/soundEffects';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedRecipeIds?: string[];
  mood?: 'greeting' | 'happy' | 'thinking';
}

interface ChefMimiAssistantProps {
  language: Language;
  messages: ChatMessage[];
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  initialPrompt?: string | null;
  onClearInitialPrompt?: () => void;
  autoStartVoice?: boolean;
  onClearAutoStartVoice?: () => void;
  activeRecipeContext?: Recipe | null;
  onSelectRecipe: (recipe: Recipe) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
}

export const ChefMimiAssistant: React.FC<ChefMimiAssistantProps> = ({
  language,
  messages,
  onMessagesChange,
  initialPrompt,
  onClearInitialPrompt,
  autoStartVoice,
  onClearAutoStartVoice,
  activeRecipeContext,
  onSelectRecipe,
  voiceEnabled,
  onToggleVoice,
}) => {
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [autoSendVoice, setAutoSendVoice] = useState(true);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [avatarMood, setAvatarMood] = useState<VoiceState | 'happy'>('idle');
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatAbortRef = useRef<AbortController | null>(null);
  const messageChunksRef = useRef<Map<string, string[]>>(new Map());

  const t = TRANSLATIONS[language];

  const VOICE_STATE_LABEL: Record<VoiceState, string> = {
    idle: t.assistant.stateIdle,
    listening: t.assistant.stateListening,
    processing: t.assistant.stateProcessing,
    speaking: t.assistant.stateSpeaking,
  };

  const {
    voiceState,
    voiceNotice: playbackNotice,
    autoplayBlocked,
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
    startSpeechStream,
    pushSpeechChunk,
    finishSpeechStream,
  } = useChefMimiVoice({
    voiceEnabled,
    language,
    onTranscriptReady: (transcript) => {
      if (autoSendVoice && transcript.trim()) {
        void sendMessageToChef(transcript);
      } else {
        setInputText(transcript);
      }
    },
    onError: (msg) => {
      setVoiceNotice(msg);
    },
  });

  useEffect(() => {
    setVoiceNotice(null);
  }, [language]);

  useEffect(() => {
    if (voiceState === 'speaking') {
      setVoiceNotice(null);
    }
    if (voiceState !== 'speaking' && !isPaused) {
      setActiveMessageId(null);
    }
  }, [voiceState, isPaused]);

  const sendMessageToChef = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    // Unlock browser audio synchronously inside the user's Send/Quick-Prompt click gesture
    // so automatic playback succeeds after the async chat + TTS responses finish.
    unlockAudio();

    // Stop any previous audio immediately before starting a new question
    stopSpeaking();
    setActiveMessageId(null);

    chatAbortRef.current?.abort();
    const abortController = new AbortController();
    chatAbortRef.current = abortController;

    setVoiceNotice(null);
    setInputText('');
    setIsSending(true);
    setAvatarMood('processing');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    onMessagesChange(nextHistory);

    const assistantMsgId = `chef-${Date.now()}`;
    let hasInsertedAssistant = false;
    let streamedText = '';

    const upsertAssistantMessage = (
      text: string,
      recommendedRecipeIds?: string[],
      mood?: 'greeting' | 'happy' | 'thinking'
    ) => {
      if (!hasInsertedAssistant) {
        hasInsertedAssistant = true;
        setIsSending(false);
        onMessagesChange((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: 'assistant',
            text,
            recommendedRecipeIds: recommendedRecipeIds ?? [],
            mood: mood ?? 'happy',
          },
        ]);
      } else {
        onMessagesChange((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text,
                  ...(recommendedRecipeIds ? { recommendedRecipeIds } : {}),
                  ...(mood ? { mood } : {}),
                }
              : m
          )
        );
      }
    };

    try {
      const payload = JSON.stringify({
        message: trimmed,
        language,
        history: nextHistory.slice(-6).map((m) => ({
          role: m.role,
          text: m.text,
        })),
        activeRecipeId: activeRecipeContext?.id,
      });

      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: payload,
      });

      if (!response.ok || !response.body) {
        // Clean fallback to non-streaming endpoint
        const fallbackRes = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: abortController.signal,
          body: payload,
        });
        const data = (await fallbackRes.json()) as {
          reply?: string;
          recommendedRecipeIds?: string[];
          mood?: 'greeting' | 'happy' | 'thinking';
          error?: string;
        };
        if (!fallbackRes.ok) {
          throw new Error(data.error || 'Failed to connect to Chef Fazalina.');
        }
        const replyText = data.reply || t.assistant.welcomeMessage;
        upsertAssistantMessage(replyText, data.recommendedRecipeIds ?? [], data.mood ?? 'happy');
        setAvatarMood('happy');
        soundFX.playNotify();
        if (voiceEnabled) {
          setActiveMessageId(assistantMsgId);
          void speak(replyText);
        }
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';
      let finalPayload: {
        reply?: string;
        recommendedRecipeIds?: string[];
        mood?: 'greeting' | 'happy' | 'thinking';
      } | null = null;

      let streamSpeechSession = -1;
      let queuedCharPos = 0;
      const queuedChunks: string[] = [];

      const flushCompleteSentences = (visible: string) => {
        // Stream sentence-by-sentence immediately for English (Ava neural has zero daily limit),
        // keeping Bahasa Melayu as 1 cohesive Aoede request per reply to protect Free Tier quota.
        if (!voiceEnabled || language !== 'en') return;
        let remaining = visible.slice(queuedCharPos);
        while (remaining.length >= 18) {
          const match = remaining.match(/^(.+?[.!?])(?:\s+|\n+)/);
          if (!match) break;
          const sentence = match[1].trim();
          queuedCharPos += match[0].length;
          remaining = visible.slice(queuedCharPos);
          if (sentence.length >= 4) {
            if (streamSpeechSession === -1) {
              streamSpeechSession = startSpeechStream(false);
              setActiveMessageId(assistantMsgId);
            }
            if (streamSpeechSession !== -1) {
              queuedChunks.push(sentence);
              pushSpeechChunk(streamSpeechSession, sentence);
            }
          }
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });

        let boundary = sseBuffer.indexOf('\n\n');
        while (boundary !== -1) {
          const chunk = sseBuffer.slice(0, boundary).trim();
          sseBuffer = sseBuffer.slice(boundary + 2);
          boundary = sseBuffer.indexOf('\n\n');

          if (!chunk.startsWith('data:')) continue;
          const jsonText = chunk.slice(5).trim();
          if (!jsonText) continue;

          const event = JSON.parse(jsonText) as {
            type: 'delta' | 'done' | 'error';
            text?: string;
            reply?: string;
            recommendedRecipeIds?: string[];
            mood?: 'greeting' | 'happy' | 'thinking';
            error?: string;
          };

          if (event.type === 'delta' && event.text) {
            streamedText += event.text;
            const visibleText = streamedText.replace(/^\s*(?:IDS|MOOD):.*$/gim, '').trimStart();
            if (visibleText) {
              upsertAssistantMessage(visibleText);
              flushCompleteSentences(visibleText);
            }
          } else if (event.type === 'done') {
            finalPayload = event;
          } else if (event.type === 'error') {
            throw new Error(event.error || 'Failed to connect to Chef Fazalina.');
          }
        }
      }

      const replyText =
        finalPayload?.reply ||
        streamedText.replace(/^\s*(?:IDS|MOOD):.*$/gim, '').trim() ||
        t.assistant.welcomeMessage;

      upsertAssistantMessage(
        replyText,
        finalPayload?.recommendedRecipeIds ?? [],
        finalPayload?.mood ?? 'happy'
      );
      setAvatarMood('happy');
      soundFX.playNotify();

      if (voiceEnabled) {
        if (language === 'en' && streamSpeechSession !== -1) {
          const tail = replyText.slice(queuedCharPos).trim();
          if (tail.length >= 2) {
            queuedChunks.push(tail);
            pushSpeechChunk(streamSpeechSession, tail);
          }
          finishSpeechStream(streamSpeechSession);
          if (queuedChunks.length > 0) {
            messageChunksRef.current.set(assistantMsgId, [...queuedChunks]);
          }
        } else {
          setActiveMessageId(assistantMsgId);
          void speak(replyText);
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        setAvatarMood('idle');
        return;
      }
      const msg =
        err instanceof Error ? err.message : 'Temporary connection error.';
      onMessagesChange((prev) => [
        ...prev.filter((m) => m.id !== assistantMsgId),
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            language === 'en'
              ? `Sorry about that, there was a brief hiccup: ${msg}`
              : `Maaf ya, berlaku sedikit gangguan sebentar: ${msg}`,
          mood: 'thinking',
        },
      ]);
      setAvatarMood('idle');
    } finally {
      if (chatAbortRef.current === abortController) {
        chatAbortRef.current = null;
      }
      setIsSending(false);
    }
  };

  const effectiveAvatarState: VoiceState | 'happy' =
    voiceState === 'listening'
      ? 'listening'
      : isSending || voiceState === 'processing'
        ? 'processing'
        : voiceState === 'speaking'
          ? 'speaking'
          : avatarMood;

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      const p = initialPrompt;
      onClearInitialPrompt?.();
      void sendMessageToChef(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  useEffect(() => {
    if (autoStartVoice) {
      onClearAutoStartVoice?.();
      startListening();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartVoice]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleMicToggle = () => {
    soundFX.playClick();
    setVoiceNotice(null);
    if (voiceState === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    soundFX.playClick();
    void sendMessageToChef(inputText);
  };

  const latestAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  const handleStop = () => {
    soundFX.playClick();
    stopSpeaking();
    setActiveMessageId(null);
  };

  const handleReplay = (text?: string, messageId?: string) => {
    soundFX.playClick();
    unlockAudio();
    const resolvedId = messageId || latestAssistantMsg?.id || null;
    const cachedChunks = resolvedId ? messageChunksRef.current.get(resolvedId) : undefined;
    if (cachedChunks && cachedChunks.length > 0 && language === 'en') {
      setActiveMessageId(resolvedId);
      const sessionId = startSpeechStream(true);
      if (sessionId !== -1) {
        cachedChunks.forEach((c) => pushSpeechChunk(sessionId, c));
        finishSpeechStream(sessionId);
      }
      return;
    }
    const targetText = text || latestAssistantMsg?.text || lastSpokenText;
    if (!targetText) return;
    setActiveMessageId(resolvedId);
    void speak(targetText, true);
  };

  const activeRecipeTitle = activeRecipeContext
    ? getLocalizedRecipe(activeRecipeContext, language).title
    : null;

  return (
    <div className="grid gap-6 pb-16 lg:grid-cols-12 animate-enter">
      {/* Left Column: Chef Fazalina Warm Malaysian Kitchen Corner */}
      <aside className="editorial-panel bg-gradient-to-br from-[#FBF6EC]/95 via-white/90 to-[#F2E6D7]/95 flex flex-col items-center justify-between rounded-[2rem] p-6 text-center sm:p-8 lg:col-span-5">
        <div className="w-full space-y-1.5">
          <p className="text-[11px] font-semibold tracking-wider text-[#3E5D47]">
            {t.assistant.kicker}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#2E231C]">
            {t.assistant.name}
          </h1>
          <p className="text-sm font-medium text-[#655245]">
            {VOICE_STATE_LABEL[voiceState === 'idle' && isSending ? 'processing' : voiceState]}
          </p>
        </div>

        <div className="my-5 flex flex-col items-center">
          <ChefMimiAvatar
            state={effectiveAvatarState}
            size="xl"
            showWaveBadge
            speechBubble={
              voiceState === 'listening'
                ? recognizedText || t.assistant.bubbleListening
                : isSending
                  ? t.assistant.bubbleProcessing
                  : voiceState === 'speaking'
                    ? t.assistant.bubbleSpeaking
                    : t.assistant.bubbleIdle
            }
          />

          {voiceState === 'speaking' && (
            <button
              type="button"
              onClick={handleStop}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#B94E5A] px-5 py-2.5 text-xs font-semibold text-white shadow-md ring-2 ring-[#FADCD9] transition-all hover:bg-[#9D3B46]"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>{t.assistant.stopSpeaking}</span>
            </button>
          )}
        </div>

        {/* Hands-Free Voice Studio Card */}
        <div className="w-full space-y-4 rounded-2xl border border-[#331D16]/8 bg-white/88 p-5">
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleMicToggle}
              disabled={isSending || voiceState === 'processing'}
              aria-label={
                voiceState === 'listening' ? t.assistant.micStop : t.assistant.micStart
              }
              className={`flex h-18 w-18 items-center justify-center rounded-full shadow-lg transition-all duration-200 ${
                voiceState === 'listening'
                  ? 'scale-105 bg-[#B94E5A] text-white ring-4 ring-[#FADCD9]'
                  : 'bg-[#331D16] text-[#FFFDF9] hover:scale-105 hover:bg-[#5B3E8E]'
              } disabled:opacity-50`}
            >
              {voiceState === 'listening' ? (
                <MicOff className="h-7 w-7" />
              ) : (
                <Mic className="h-7 w-7 text-[#F8E5BE]" />
              )}
            </button>
            <p className="text-xs font-semibold text-[#331D16]">
              {voiceState === 'listening' ? t.assistant.micStop : t.assistant.micStart}
            </p>
            <p className="text-[11px] text-[#6C4D42]">
              {voiceState === 'listening'
                ? usingFallbackRecorder
                  ? t.assistant.micHintRecording
                  : t.assistant.micHintListening
                : t.assistant.micHintIdle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setAutoSendVoice((v) => !v);
            }}
            className="flex w-full items-center justify-between rounded-xl border border-[#331D16]/8 bg-[#F3EEFA]/75 px-3.5 py-2.5 text-left"
          >
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#4B3176]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t.assistant.handsFreeLabel}</span>
              </p>
              <p className="text-[11px] text-[#5C4036]">{t.assistant.handsFreeDesc}</p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                autoSendVoice
                  ? 'bg-[#D5EFE0] text-[#1E533E]'
                  : 'bg-white text-[#6C4D42]'
              }`}
            >
              {autoSendVoice ? t.soundMenu.on : t.soundMenu.off}
            </span>
          </button>

          {recognizedText && (
            <div className="rounded-xl border border-[#331D16]/8 bg-[#FAF4EC] p-3 text-left">
              <p className="text-[11px] font-semibold text-[#6C4D42]">
                {t.assistant.detectedText}
              </p>
              <p className="mt-0.5 text-sm font-medium text-[#331D16]">{recognizedText}</p>
              {!autoSendVoice && !isSending && (
                <button
                  type="button"
                  onClick={() => void sendMessageToChef(recognizedText)}
                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#331D16] px-3 py-1 text-xs font-semibold text-white"
                >
                  <Send className="h-3 w-3" />
                  <span>{t.assistant.sendDetectedNow}</span>
                </button>
              )}
            </div>
          )}

          {(voiceNotice || playbackNotice) && (
            <div className="space-y-2 rounded-xl border border-[#C98A4B]/30 bg-[#FFF5E8] px-3 py-2 text-xs font-medium text-[#7C4716]">
              <p>{playbackNotice || voiceNotice}</p>
              {autoplayBlocked && (
                <button
                  type="button"
                  onClick={() => void playPendingBlockedAudio()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3E5D47] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2F4937]"
                >
                  <Play className="h-3 w-3" />
                  <span>{language === 'en' ? 'Tap to Play Audio' : 'Tekan untuk Main Suara'}</span>
                </button>
              )}
            </div>
          )}

          {/* Shared Voice Playback Controls: Pause/Resume, Replay, Stop, Auto-Voice */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {(isSpeaking || isPaused) && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  if (isSpeaking) pauseSpeaking();
                  else resumeSpeaking();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3E5D47] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2F4937]"
              >
                {isSpeaking ? (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>{t.assistant.pauseVoice}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    <span>{t.assistant.resumeVoice}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleReplay()}
              disabled={!latestAssistantMsg && !lastSpokenText}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3E5D47]/25 bg-[#EEF3EC] px-3.5 py-1.5 text-xs font-semibold text-[#3E5D47] hover:bg-[#DFE9DC] disabled:opacity-45"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.assistant.replayVoice}</span>
            </button>

            <button
              type="button"
              onClick={handleStop}
              disabled={!isSpeaking && !isPaused}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                isSpeaking || isPaused
                  ? 'bg-[#B96043] text-white shadow-sm hover:bg-[#9D4E35]'
                  : 'border border-[#B96043]/25 bg-[#F9EAE3] text-[#9D4E35] disabled:opacity-45'
              }`}
            >
              <Square className="h-3 w-3 fill-current" />
              <span>{t.assistant.stopSpeaking}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                if (voiceEnabled) stopSpeaking();
                onToggleVoice();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                voiceEnabled
                  ? 'border border-[#2E231C]/12 bg-[#FAF4EC] text-[#2E231C]'
                  : 'bg-[#2E231C] text-white'
              }`}
            >
              {voiceEnabled ? (
                <>
                  <Volume2 className="h-3 w-3" />
                  <span>{t.assistant.voiceOn}</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3 w-3" />
                  <span>{t.assistant.voiceOff}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Right Column: Real AI Chat Workspace */}
      <section className="editorial-panel flex h-[680px] flex-col overflow-hidden rounded-[2rem] lg:col-span-7">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#331D16]/8 bg-white/60 px-6 py-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <CuteSticker
                emoji="👩‍🍳"
                label={language === 'en' ? 'Let’s cook today!' : 'Jom masak hari ini!'}
                tone="pink"
              />
            </div>
            <h2 className="font-display text-lg font-semibold text-[#331D16]">
              {t.assistant.chatTitle}
            </h2>
            <p className="text-xs font-medium text-[#6C4D42]">
              {activeRecipeTitle
                ? `${t.assistant.contextPrefix} ${activeRecipeTitle}`
                : t.assistant.defaultContext}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(isSpeaking || isPaused) ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    if (isSpeaking) pauseSpeaking();
                    else resumeSpeaking();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3E5D47] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2F4937]"
                >
                  {isSpeaking ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>{t.assistant.pauseVoice}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>{t.assistant.resumeVoice}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#B96043] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#9D4E35]"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span>{t.assistant.stopSpeaking}</span>
                </button>
              </>
            ) : (
              (latestAssistantMsg || lastSpokenText) && (
                <button
                  type="button"
                  onClick={() => handleReplay()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3E5D47]/25 bg-[#EEF3EC] px-3.5 py-1.5 text-xs font-semibold text-[#3E5D47] hover:bg-[#DFE9DC]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{t.assistant.replayVoice}</span>
                </button>
              )
            )}
            {messages.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  stopSpeaking();
                  setActiveMessageId(null);
                  onMessagesChange([messages[0]]);
                }}
                className="rounded-full border border-[#331D16]/12 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6C4D42] hover:bg-[#FAF4EC]"
              >
                {t.assistant.restartChat}
              </button>
            )}
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isThisMsgActive =
              (isSpeaking || isPaused) &&
              (activeMessageId === msg.id || (!activeMessageId && msg.id === latestAssistantMsg?.id));
            const recommendedRecipes = (msg.recommendedRecipeIds ?? [])
              .map((id) => RECIPES.find((r) => r.id === id))
              .filter((r): r is Recipe => Boolean(r));

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed sm:text-[15px] ${
                    isUser
                      ? 'rounded-br-sm bg-[#331D16] font-medium text-[#FFFDF9] shadow-xs'
                      : 'rounded-bl-sm border border-[#331D16]/8 bg-white/95 text-[#331D16] shadow-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {!isUser && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleReplay(msg.text, msg.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#331D16]/10 bg-[#FAF4EC] px-3 py-1 text-xs font-semibold text-[#331D16] hover:bg-[#F3E9DD]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-[#1E533E]" />
                        <span>{t.assistant.listenReply}</span>
                      </button>
                      {isThisMsgActive && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playClick();
                              if (isSpeaking) pauseSpeaking();
                              else resumeSpeaking();
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[#3E5D47] px-3 py-1 text-xs font-semibold text-white shadow-xs hover:bg-[#2F4937]"
                          >
                            {isSpeaking ? (
                              <>
                                <Pause className="h-3 w-3" />
                                <span>{t.assistant.pauseVoice}</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3 w-3" />
                                <span>{t.assistant.resumeVoice}</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={handleStop}
                            className="inline-flex items-center gap-1 rounded-full bg-[#B96043] px-3 py-1 text-xs font-semibold text-white shadow-xs hover:bg-[#9D4E35]"
                          >
                            <Square className="h-3 w-3 fill-current" />
                            <span>{t.assistant.stopSpeaking}</span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {recommendedRecipes.length > 0 && (
                  <div className="mt-2.5 grid max-w-[92%] gap-2.5 sm:grid-cols-2">
                    {recommendedRecipes.map((rec) => {
                      const recLoc = getLocalizedRecipe(rec, language);
                      return (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => {
                            soundFX.playOpenRecipe();
                            onSelectRecipe(rec);
                          }}
                          className="flex items-center gap-3 rounded-2xl border border-[#331D16]/10 bg-white/95 p-2.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#B94E5A]/45 hover:shadow-md"
                        >
                          <img
                            src={rec.image}
                            alt={recLoc.title}
                            referrerPolicy="no-referrer"
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-medium text-[#8E5348]">
                              {recLoc.categoryLabel}
                            </p>
                            <p className="font-display text-sm font-semibold text-[#331D16] truncate">
                              {recLoc.title}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#B94E5A]" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-start">
              <CookingLoader label={t.assistant.thinkingNote} />
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="border-t border-[#331D16]/8 bg-white/55 px-5 py-2.5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {t.assistant.quickSuggestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isSending}
                onClick={() => {
                  soundFX.playClick();
                  void sendMessageToChef(q);
                }}
                className="whitespace-nowrap shrink-0 rounded-full border border-[#331D16]/10 bg-white px-3.5 py-1.5 text-xs font-medium text-[#331D16] transition-colors hover:border-[#B94E5A]/45 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[#331D16]/8 bg-white/85 p-4"
        >
          <button
            type="button"
            onClick={handleMicToggle}
            disabled={isSending}
            aria-label={voiceState === 'listening' ? t.assistant.micStop : t.assistant.micStart}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all ${
              voiceState === 'listening'
                ? 'bg-[#B94E5A] text-white'
                : 'border border-[#331D16]/10 bg-[#FAF4EC] text-[#B94E5A] hover:bg-[#F3E9DD]'
            }`}
          >
            {voiceState === 'listening' ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t.assistant.inputPlaceholder}
            className="flex-1 rounded-full border border-[#331D16]/12 bg-[#FAF4EC]/60 px-4 py-2.5 text-sm text-[#331D16] placeholder-[#6C4D42]/65 focus:border-[#B94E5A] focus:bg-white focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            aria-label={t.assistant.sendBtn}
            className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#331D16] px-5 text-xs font-semibold text-[#FFFDF9] transition-all hover:bg-[#B94E5A] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.assistant.sendBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
