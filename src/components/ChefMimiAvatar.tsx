import React, { useEffect, useState } from 'react';
import { CHEF_MIMI_ASSETS } from '../data/recipes';
import type { VoiceState } from '../hooks/useSpeech';

interface ChefMimiAvatarProps {
  state?: VoiceState | 'happy';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  speechBubble?: string;
  showWaveBadge?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-14 h-14',
  md: 'w-24 h-24',
  lg: 'w-40 h-40 sm:w-48 sm:h-48',
  xl: 'w-52 h-52 sm:w-60 sm:h-60',
};

export const ChefMimiAvatar: React.FC<ChefMimiAvatarProps> = ({
  state = 'idle',
  size = 'lg',
  speechBubble,
  showWaveBadge = false,
  className = '',
}) => {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      const t = setTimeout(() => setIsBlinking(false), 160);
      return () => clearTimeout(t);
    }, 4200);
    return () => clearInterval(interval);
  }, []);

  const imageSrc =
    state === 'listening'
      ? CHEF_MIMI_ASSETS.listening
      : state === 'processing'
        ? CHEF_MIMI_ASSETS.thinking
        : state === 'happy' || state === 'speaking'
          ? CHEF_MIMI_ASSETS.happy
          : CHEF_MIMI_ASSETS.greeting;

  const animClass =
    state === 'speaking'
      ? 'animate-mimi-speaking'
      : state === 'processing'
        ? 'animate-mimi-thinking'
        : state === 'happy'
          ? 'animate-mimi-happy'
          : 'animate-mimi-idle';

  const ringColor =
    state === 'listening'
      ? 'border-[#C85A64]'
      : state === 'speaking'
        ? 'border-[#5CA381]'
        : state === 'processing'
          ? 'border-[#8D72BE]'
          : 'border-[#D9B684]';

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      {speechBubble && (
        <div className="mb-3 max-w-xs rounded-2xl border border-[#331D16]/10 bg-[#FFFDFB]/95 px-4 py-2.5 text-center text-sm font-medium text-[#331D16] shadow-[0_8px_24px_-8px_rgba(51,29,22,0.14)] backdrop-blur-sm">
          <p className="leading-snug">{speechBubble}</p>
          <div className="mx-auto -mb-3.5 mt-1.5 h-2.5 w-2.5 rotate-45 border-b border-r border-[#331D16]/10 bg-[#FFFDFB]" />
        </div>
      )}

      <div className={`relative ${SIZE_MAP[size]} flex items-center justify-center`}>
        {(state === 'listening' || state === 'speaking') && (
          <>
            <span
              className={`pointer-events-none absolute inset-0 rounded-full border-2 ${ringColor} animate-ring-pulse`}
            />
            <span
              className={`pointer-events-none absolute -inset-2 rounded-full border ${ringColor} opacity-40`}
            />
          </>
        )}

        <div
          className={`relative h-full w-full overflow-hidden rounded-full border-2 border-white bg-gradient-to-b from-[#FAF4EC] to-[#F3E2DB] shadow-[0_14px_34px_-10px_rgba(51,29,22,0.22)] ring-1 ring-[#331D16]/8 ${animClass}`}
        >
          <img
            src={imageSrc}
            alt="Chef Fazalina — Pembantu Masakan AI"
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover object-top transition-transform duration-150 ${
              isBlinking ? 'scale-y-[0.96] brightness-[0.99]' : 'scale-y-100'
            }`}
          />

          {/* Subtle natural blink sheen */}
          {isBlinking && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[26%] h-[18%] bg-[#FAD8E4]/25 blur-[2px]"
            />
          )}

          {state === 'speaking' && size !== 'sm' && (
            <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-end gap-1 rounded-full border border-[#331D16]/8 bg-white/95 px-3 py-1 shadow-xs">
              <span className="h-2.5 w-1 animate-bounce rounded-full bg-[#B94E5A]" />
              <span
                className="h-4 w-1 animate-bounce rounded-full bg-[#B68341]"
                style={{ animationDelay: '120ms' }}
              />
              <span
                className="h-3 w-1 animate-bounce rounded-full bg-[#331D16]"
                style={{ animationDelay: '240ms' }}
              />
              <span
                className="h-4 w-1 animate-bounce rounded-full bg-[#B94E5A]"
                style={{ animationDelay: '80ms' }}
              />
            </div>
          )}
        </div>

        {(state === 'happy' || state === 'listening') && size !== 'sm' && (
          <span
            aria-hidden="true"
            className="animate-float-bob pointer-events-none absolute -top-1 left-0 flex h-7 w-7 items-center justify-center rounded-full border border-white bg-[#FFF3F7] text-xs shadow-sm"
          >
            {state === 'happy' ? '💖' : '🎵'}
          </span>
        )}

        {showWaveBadge && (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#331D16]/10 bg-[#FFFDFB] text-base shadow-md"
          >
            <span className={state === 'idle' ? 'animate-wave-emoji' : ''}>
              {state === 'listening'
                ? '🎙️'
                : state === 'processing'
                  ? '💭'
                  : state === 'happy'
                    ? '✨'
                    : '👋'}
            </span>
          </span>
        )}
      </div>
    </div>
  );
};
