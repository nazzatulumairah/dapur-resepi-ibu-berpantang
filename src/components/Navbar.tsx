import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Menu,
  X,
  Globe,
  Music,
} from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { soundFX } from '../utils/soundEffects';

export type ActiveTab =
  | 'home'
  | 'recipes'
  | 'categories'
  | 'cooking'
  | 'planner'
  | 'shopping'
  | 'favourites'
  | 'learning'
  | 'assistant';

interface NavbarProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  favouritesCount: number;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  bgmEnabled: boolean;
  onToggleBgm: () => void;
  bgmVolume: number;
  onChangeBgmVolume: (volume: number) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  favouritesCount,
  sfxEnabled,
  onToggleSfx,
  voiceEnabled,
  onToggleVoice,
  bgmEnabled,
  onToggleBgm,
  bgmVolume,
  onChangeBgmVolume,
  language,
  onChangeLanguage,
}) => {
  const [musicMenuOpen, setMusicMenuOpen] = useState(false);
  const [soundMenuOpen, setSoundMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const musicMenuRef = useRef<HTMLDivElement>(null);
  const soundMenuRef = useRef<HTMLDivElement>(null);

  const t = TRANSLATIONS[language];
  const isMusicActive = bgmEnabled && bgmVolume > 0;

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'recipes', label: t.nav.recipes },
    { id: 'categories', label: t.nav.categories },
    { id: 'cooking', label: t.nav.cooking },
    { id: 'planner', label: t.nav.planner },
    { id: 'shopping', label: t.nav.shopping },
    { id: 'favourites', label: t.nav.favourites },
    { id: 'learning', label: t.nav.learning },
    { id: 'assistant', label: t.nav.assistant },
  ];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (musicMenuRef.current && !musicMenuRef.current.contains(e.target as Node)) {
        setMusicMenuOpen(false);
      }
      if (soundMenuRef.current && !soundMenuRef.current.contains(e.target as Node)) {
        setSoundMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNavClick = (tab: ActiveTab) => {
    soundFX.playNavigate();
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C7436C]/12 bg-[#FFFDFE]/86 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-8">
        {/* Zone 1: Editorial Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7436C]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className="h-7 w-7 shrink-0 text-[#C7436C]"
            fill="none"
          >
            <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeOpacity="0.28" />
            <path
              d="M9 19C9 14.5 12 11.5 16 11.5C20 11.5 23 14.5 23 19H9Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M7.5 19H24.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="16" cy="9.5" r="1.4" fill="currentColor" />
            <path d="M12 22.5H20" stroke="#9B6AC8" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="font-display text-lg font-semibold tracking-tight text-[#361E29] sm:text-xl">
            {t.brandName}
          </span>
        </button>

        {/* Zone 2: Clean Editorial Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-4">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                  isActive
                    ? 'font-semibold text-[#C7436C]'
                    : 'text-[#6C4D59] hover:text-[#361E29]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'favourites' && favouritesCount > 0 && (
                  <span className="ml-1 tabular-nums text-xs font-semibold text-[#C7436C]">
                    ({favouritesCount})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#C7436C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Sound Menu + Mobile Drawer */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language Switcher"
            className="flex items-center rounded-full border border-[#331D16]/12 bg-white/85 p-0.5"
          >
            <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[#6C4D42] sm:block" />
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onChangeLanguage('ms');
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'ms'
                  ? 'bg-[#331D16] text-[#FFFDF9]'
                  : 'text-[#6C4D42] hover:text-[#331D16]'
              }`}
            >
              BM
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onChangeLanguage('en');
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'en'
                  ? 'bg-[#331D16] text-[#FFFDF9]'
                  : 'text-[#6C4D42] hover:text-[#331D16]'
              }`}
            >
              EN
            </button>
          </div>

          {/* Restaurant Background Music Popover (Mute + 0-100 Slider) */}
          <div className="relative" ref={musicMenuRef}>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setSoundMenuOpen(false);
                setMusicMenuOpen((v) => !v);
              }}
              aria-label={t.soundMenu.bgmTitle}
              aria-expanded={musicMenuOpen}
              title={t.soundMenu.bgmTitle}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-colors ${
                isMusicActive
                  ? 'border-[#C7436C]/30 bg-[#FFF3F7] text-[#C7436C] hover:bg-[#FAD8E4]/55'
                  : 'border-[#331D16]/12 bg-white/85 text-[#6C4D42] hover:bg-white'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t.nav.music}</span>
              <span className="tabular-nums text-[11px] opacity-85">
                {isMusicActive ? `${bgmVolume}%` : t.soundMenu.off}
              </span>
            </button>

            {musicMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#331D16]/10 bg-[#FFFDFB] p-4 shadow-[0_20px_48px_-14px_rgba(51,29,22,0.18)]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-semibold text-[#331D16]">
                      {t.soundMenu.bgmTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6C4D42]">{t.soundMenu.bgmDesc}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isMusicActive
                        ? 'bg-[#D5EFE0] text-[#1D543A]'
                        : 'bg-[#F5DFE2] text-[#8E323D]'
                    }`}
                  >
                    {isMusicActive ? t.soundMenu.on : t.soundMenu.off}
                  </span>
                </div>

                {/* Volume Slider 0 - 100 */}
                <div className="mt-3.5 rounded-xl border border-[#331D16]/8 bg-[#FFF5F8] p-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#331D16]">
                    <span>{t.soundMenu.bgmVolumeLabel}</span>
                    <span className="tabular-nums text-[#C7436C]">
                      {bgmEnabled ? `${bgmVolume} / 100` : '0 / 100'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    aria-label={t.soundMenu.bgmVolumeLabel}
                    value={bgmEnabled ? bgmVolume : 0}
                    onChange={(e) => onChangeBgmVolume(Number(e.target.value))}
                    className="mt-2.5 h-2 w-full cursor-pointer accent-[#C7436C]"
                  />
                  <div className="mt-1 flex justify-between text-[10px] font-medium text-[#6C4D42]">
                    <span>0</span>
                    <span>50</span>
                    <span>100</span>
                  </div>
                </div>

                {/* Dedicated Turn Off / On Button */}
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onToggleBgm();
                  }}
                  className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    bgmEnabled
                      ? 'bg-[#F5DFE2] text-[#8E323D] hover:bg-[#EFCBD0]'
                      : 'bg-[#D5EFE0] text-[#1D543A] hover:bg-[#C2E6D1]'
                  }`}
                >
                  {bgmEnabled ? t.soundMenu.bgmTurnOff : t.soundMenu.bgmTurnOn}
                </button>
              </div>
            )}
          </div>

          <div className="relative" ref={soundMenuRef}>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setMusicMenuOpen(false);
                setSoundMenuOpen((v) => !v);
              }}
              aria-label={t.soundMenu.title}
              aria-expanded={soundMenuOpen}
              className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#331D16]/12 bg-white/85 px-3.5 text-xs font-semibold text-[#331D16] transition-colors hover:bg-white"
            >
              {sfxEnabled || voiceEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#C7436C]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#6C4D42]" />
              )}
              <span className="hidden sm:inline">{t.nav.sound}</span>
              <SlidersHorizontal className="h-3 w-3 text-[#6C4D42]" />
            </button>

            {soundMenuOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#331D16]/10 bg-[#FFFDFB] p-4 shadow-[0_20px_48px_-14px_rgba(51,29,22,0.18)]">
                <p className="font-display text-sm font-semibold text-[#331D16]">
                  {t.soundMenu.title}
                </p>
                <p className="mt-0.5 text-xs text-[#6C4D42]">{t.soundMenu.subtitle}</p>

                <div className="mt-3 space-y-2">
                  <div className="rounded-xl border border-[#331D16]/8 bg-[#FFF5F8] px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        onToggleBgm();
                      }}
                      className="flex w-full items-center justify-between text-left"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#331D16]">
                          {t.soundMenu.bgmTitle}
                        </p>
                        <p className="text-[11px] text-[#6C4D42]">{t.soundMenu.bgmDesc}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isMusicActive
                            ? 'bg-[#D5EFE0] text-[#1D543A]'
                            : 'bg-[#F5DFE2] text-[#8E323D]'
                        }`}
                      >
                        {isMusicActive ? `${bgmVolume}%` : t.soundMenu.off}
                      </span>
                    </button>
                    <div className="mt-2.5 flex items-center gap-2.5 border-t border-[#C7436C]/10 pt-2">
                      <span className="text-[10px] font-semibold text-[#6C4D42]">0</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        aria-label={t.soundMenu.bgmVolumeLabel}
                        value={bgmEnabled ? bgmVolume : 0}
                        onChange={(e) => onChangeBgmVolume(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer accent-[#C7436C]"
                      />
                      <span className="text-[10px] font-semibold text-[#6C4D42]">100</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onToggleSfx}
                    className="flex w-full items-center justify-between rounded-xl border border-[#331D16]/8 bg-[#FAF5EF] px-3.5 py-2.5 text-left transition-colors hover:bg-[#F5EBE1]"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#331D16]">
                        {t.soundMenu.sfxTitle}
                      </p>
                      <p className="text-[11px] text-[#6C4D42]">{t.soundMenu.sfxDesc}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        sfxEnabled
                          ? 'bg-[#D5EFE0] text-[#1D543A]'
                          : 'bg-[#F5DFE2] text-[#8E323D]'
                      }`}
                    >
                      {sfxEnabled ? t.soundMenu.on : t.soundMenu.off}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onToggleVoice();
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-[#331D16]/8 bg-[#FAF5EF] px-3.5 py-2.5 text-left transition-colors hover:bg-[#F1EAF9]"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#331D16]">
                        {t.soundMenu.voiceTitle}
                      </p>
                      <p className="text-[11px] text-[#6C4D42]">{t.soundMenu.voiceDesc}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        voiceEnabled
                          ? 'bg-[#D5EFE0] text-[#1D543A]'
                          : 'bg-[#F5DFE2] text-[#8E323D]'
                      }`}
                    >
                      {voiceEnabled ? t.soundMenu.on : t.soundMenu.muted}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setMobileMenuOpen((v) => !v);
            }}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#331D16]/12 bg-white/85 text-[#331D16] xl:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[#331D16]/8 bg-[#FFFDF9]/95 px-4 py-3 xl:hidden"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#331D16] font-semibold text-[#FFFDF9]'
                      : 'border border-[#331D16]/8 bg-white text-[#6C4D42]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.id === 'favourites' && favouritesCount > 0 && (
                    <span
                      className={`tabular-nums text-xs font-semibold ${
                        isActive ? 'text-[#FADCD9]' : 'text-[#B94E5A]'
                      }`}
                    >
                      ({favouritesCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
