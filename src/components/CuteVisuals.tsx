import React from 'react';

interface EmptyStateIllustrationProps {
  variant: 'favourites' | 'shopping' | 'notes' | 'search';
  className?: string;
}

export const EmptyStateIllustration: React.FC<EmptyStateIllustrationProps> = ({
  variant,
  className = 'mx-auto h-32 w-32',
}) => {
  if (variant === 'favourites') {
    return (
      <svg viewBox="0 0 140 130" className={className} aria-hidden="true">
        <circle cx="70" cy="68" r="52" fill="#FFE6EE" />
        <circle cx="32" cy="36" r="6" fill="#FCE7A2" />
        <circle cx="110" cy="40" r="5" fill="#DCCBFA" />
        {/* Cute pastel cookbook */}
        <rect
          x="36"
          y="42"
          width="68"
          height="56"
          rx="10"
          fill="#FFFDFB"
          stroke="#C7436C"
          strokeWidth="2.4"
        />
        <path d="M52 42 V98" stroke="#F497B6" strokeWidth="2.4" />
        {/* Heart on cover */}
        <path
          d="M78 63 C78 58 85 57 87 62 C89 57 96 58 96 63 C96 71 87 77 87 77 C87 77 78 71 78 63 Z"
          fill="#F497B6"
          stroke="#C7436C"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Floating mini hearts & sparkle */}
        <path
          d="M95 26 C95 23 99 22.5 100 25 C101 22.5 105 23 105 26 C105 30 100 33 100 33 C100 33 95 30 95 26 Z"
          fill="#FF8E91"
          className="animate-float-bob"
        />
        <path
          d="M32 76 L34 71 L36 76 L41 78 L36 80 L34 85 L32 80 L27 78 Z"
          fill="#F6B83B"
          className="animate-sparkle"
        />
      </svg>
    );
  }

  if (variant === 'shopping') {
    return (
      <svg viewBox="0 0 140 130" className={className} aria-hidden="true">
        <circle cx="70" cy="68" r="52" fill="#DEF4EC" />
        <circle cx="28" cy="48" r="5" fill="#FCE7A2" />
        <circle cx="114" cy="42" r="5.5" fill="#FBB6CC" />
        {/* Fresh veggies & strawberry peeking out */}
        <ellipse cx="52" cy="54" rx="11" ry="15" fill="#9EE0BE" stroke="#1F6B4E" strokeWidth="1.8" />
        <path d="M52 44 V62" stroke="#1F6B4E" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="74" cy="50" rx="9" ry="16" fill="#FFB66D" stroke="#A6581A" strokeWidth="1.8" />
        <path d="M74 34 L70 28 M74 34 L78 28" stroke="#1F6B4E" strokeWidth="2" strokeLinecap="round" />
        {/* Strawberry */}
        <path
          d="M89 52 C89 45 99 45 99 52 C99 60 94 64 94 64 C94 64 89 60 89 52 Z"
          fill="#FF8E91"
          stroke="#C7436C"
          strokeWidth="1.6"
        />
        {/* Woven basket */}
        <path
          d="M32 60 H108 L99 98 C98 102 94 104 90 104 H50 C46 104 42 102 41 98 Z"
          fill="#FCE7A2"
          stroke="#795548"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <rect x="28" y="55" width="84" height="10" rx="5" fill="#F7D47A" stroke="#795548" strokeWidth="2.2" />
        {/* Basket smile */}
        <circle cx="60" cy="80" r="2.2" fill="#361E29" />
        <circle cx="80" cy="80" r="2.2" fill="#361E29" />
        <path d="M66 85 Q70 89 74 85" fill="none" stroke="#361E29" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'notes') {
    return (
      <svg viewBox="0 0 140 130" className={className} aria-hidden="true">
        <circle cx="70" cy="68" r="50" fill="#EFE6FC" />
        {/* Notepad */}
        <rect
          x="40"
          y="34"
          width="58"
          height="68"
          rx="10"
          fill="#FFFDFB"
          stroke="#64439B"
          strokeWidth="2.2"
        />
        <path d="M52 54 H86 M52 66 H82 M52 78 H74" stroke="#C9B3F0" strokeWidth="2.6" strokeLinecap="round" />
        {/* Pencil */}
        <g transform="translate(86, 44) rotate(28)">
          <rect x="0" y="0" width="11" height="40" rx="3" fill="#FFB5A7" stroke="#361E29" strokeWidth="1.8" />
          <path d="M0 40 L5.5 50 L11 40 Z" fill="#FCE7A2" stroke="#361E29" strokeWidth="1.6" />
        </g>
        {/* Little blossom */}
        <circle cx="38" cy="40" r="7" fill="#FAD8E4" stroke="#C7436C" strokeWidth="1.6" />
        <circle cx="38" cy="40" r="2.5" fill="#FCE7A2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 140 130" className={className} aria-hidden="true">
      <circle cx="70" cy="68" r="50" fill="#FCE6EE" />
      <path d="M40 62 H100 V80 C100 94 87 102 70 102 C53 102 40 94 40 80 Z" fill="#FBB6CC" stroke="#361E29" strokeWidth="2.2" />
      <path d="M44 62 Q70 50 96 62 Z" fill="#FCE7A2" stroke="#361E29" strokeWidth="2.2" />
      <circle cx="70" cy="51" r="4" fill="#C7436C" />
      <circle cx="60" cy="78" r="2.2" fill="#361E29" />
      <circle cx="80" cy="78" r="2.2" fill="#361E29" />
      <path d="M66 84 Q70 87 74 84" fill="none" stroke="#361E29" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

export const CookingLoader: React.FC<{ label?: string }> = ({ label }) => (
  <div className="inline-flex items-center gap-3 rounded-2xl border border-[#64439B]/20 bg-[#F4EEFF]/95 px-4 py-3 text-sm font-medium text-[#4B3176] shadow-xs">
    <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" aria-hidden="true">
      <path
        d="M16 14 Q14 9 17 5"
        fill="none"
        stroke="#C7436C"
        strokeWidth="2"
        strokeLinecap="round"
        className="animate-steam-rise"
      />
      <path
        d="M24 13 Q26 8 23 4"
        fill="none"
        stroke="#64439B"
        strokeWidth="2"
        strokeLinecap="round"
        className="animate-steam-rise"
        style={{ animationDelay: '0.35s' }}
      />
      <path
        d="M32 14 Q34 9 31 5"
        fill="none"
        stroke="#2B6A50"
        strokeWidth="2"
        strokeLinecap="round"
        className="animate-steam-rise"
        style={{ animationDelay: '0.7s' }}
      />
      <path d="M10 22 H38 V31 C38 38 32 42 24 42 C16 42 10 38 10 31 Z" fill="#FBB6CC" stroke="#361E29" strokeWidth="1.8" />
      <path d="M12 22 Q24 16 36 22 Z" fill="#FCE7A2" stroke="#361E29" strokeWidth="1.6" />
      <circle cx="24" cy="17" r="2.2" fill="#C7436C" />
      <circle cx="19" cy="30" r="1.4" fill="#361E29" />
      <circle cx="29" cy="30" r="1.4" fill="#361E29" />
      <path d="M22 33 Q24 35 26 33" fill="none" stroke="#361E29" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
    <span>{label}</span>
  </div>
);

export const SparkleBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
      <span className="animate-sparkle-burst absolute -top-2 -left-2 text-xs text-[#F5A623]">✦</span>
      <span
        className="animate-sparkle-burst absolute -top-3 right-0 text-sm text-[#C7436C]"
        style={{ animationDelay: '80ms' }}
      >
        ✨
      </span>
      <span
        className="animate-sparkle-burst absolute -bottom-1 -right-2 text-xs text-[#9B6AC8]"
        style={{ animationDelay: '140ms' }}
      >
        ★
      </span>
    </span>
  );
};

export const CuteSticker: React.FC<{
  emoji: string;
  label: string;
  tone?: 'pink' | 'mint' | 'lavender' | 'butter';
}> = ({ emoji, label, tone = 'pink' }) => {
  const palette =
    tone === 'mint'
      ? 'border-[#2B6A50]/18 bg-[#EDF8F2] text-[#1E533E]'
      : tone === 'lavender'
        ? 'border-[#64439B]/18 bg-[#F4EEFF] text-[#4B3176]'
        : tone === 'butter'
          ? 'border-[#A66A15]/20 bg-[#FFF7DB] text-[#6B4411]'
          : 'border-[#C7436C]/20 bg-[#FFF0F5] text-[#A22E53]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold shadow-2xs ${palette}`}
    >
      <span aria-hidden="true">{emoji}</span>
      <span>{label}</span>
    </span>
  );
};
