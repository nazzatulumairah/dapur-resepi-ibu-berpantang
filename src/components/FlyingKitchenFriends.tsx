import React, { useEffect, useState } from 'react';
import type { Language } from '../i18n/translations';
import { soundFX } from '../utils/soundEffects';

interface FlyingKitchenFriendsProps {
  language: Language;
  onNotify?: (msg: string) => void;
}

export const FlyingKitchenFriends: React.FC<FlyingKitchenFriendsProps> = ({
  language,
  onNotify,
}) => {
  const [fishBubble, setFishBubble] = useState(false);
  const [chickenBubble, setChickenBubble] = useState(false);
  const [potBubble, setPotBubble] = useState(false);
  const [leafBubble, setLeafBubble] = useState(false);
  const [flowerBubble, setFlowerBubble] = useState(false);

  useEffect(() => {
    if (!fishBubble) return;
    const t = setTimeout(() => setFishBubble(false), 1800);
    return () => clearTimeout(t);
  }, [fishBubble]);

  useEffect(() => {
    if (!chickenBubble) return;
    const t = setTimeout(() => setChickenBubble(false), 1800);
    return () => clearTimeout(t);
  }, [chickenBubble]);

  useEffect(() => {
    if (!potBubble) return;
    const t = setTimeout(() => setPotBubble(false), 1800);
    return () => clearTimeout(t);
  }, [potBubble]);

  useEffect(() => {
    if (!leafBubble) return;
    const t = setTimeout(() => setLeafBubble(false), 1800);
    return () => clearTimeout(t);
  }, [leafBubble]);

  useEffect(() => {
    if (!flowerBubble) return;
    const t = setTimeout(() => setFlowerBubble(false), 1800);
    return () => clearTimeout(t);
  }, [flowerBubble]);

  const uniformBtnClass =
    'pointer-events-auto group relative flex h-14 w-14 items-center justify-center rounded-full transition-transform duration-200 hover:scale-115 active:scale-90 sm:h-15 sm:w-15';
  const uniformSvgClass = 'h-12 w-12 drop-shadow-md sm:h-13 sm:w-13';

  return (
    <div
      aria-hidden="false"
      className="no-print pointer-events-none fixed inset-x-0 top-16 bottom-16 z-20 overflow-hidden"
    >
      {/* 1. Living Cute Pastel Fish — LEFT edge top */}
      <div className="animate-edge-left absolute top-[14%] left-1.5 sm:left-3">
        <div className="relative flex flex-col items-start">
          {fishBubble && (
            <span className="mb-1 whitespace-nowrap rounded-full border border-[#1F6B4E]/25 bg-white/95 px-3 py-0.5 text-xs font-semibold text-[#1F6B4E] shadow-md">
              Blup blup! 💧
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.playFishBlup();
              setFishBubble(true);
              onNotify?.(
                language === 'en' ? '🐟 Blup blup blup! Happy fish!' : '🐟 Blup blup blup! Ikan comel!'
              );
            }}
            title={language === 'en' ? 'Tap the fish (Blup blup!)' : 'Tekan ikan (Blup blup!)'}
            aria-label={language === 'en' ? 'Tap fish for blup blup sound' : 'Tekan ikan untuk bunyi blup blup'}
            className={`${uniformBtnClass} focus-visible:outline-2 focus-visible:outline-[#1F6B4E]`}
          >
            <svg viewBox="6 4 72 52" className={uniformSvgClass}>
              <circle cx="71" cy="14" r="3.2" fill="#BCECD3" opacity="0.95" />
              <circle cx="75" cy="7" r="2" fill="#FDE6A8" opacity="0.95" />
              <g className="animate-tail-wag">
                <path
                  d="M24 30 L8 18 Q13 30 8 42 Z"
                  fill="#F27D9D"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </g>
              <path d="M36 16 Q44 6 52 16 Z" fill="#FDE6A8" stroke="#FFFFFF" strokeWidth="1.4" />
              <path d="M38 44 Q43 52 48 44 Z" fill="#FDE6A8" stroke="#FFFFFF" strokeWidth="1.4" />
              <ellipse cx="44" cy="30" rx="22" ry="15" fill="#FBB6CC" stroke="#FFFFFF" strokeWidth="2.2" />
              <ellipse cx="46" cy="34" rx="14" ry="7" fill="#FFFFFF" opacity="0.58" />
              <circle cx="56" cy="26" r="4" fill="#FFFFFF" />
              <circle cx="57" cy="26" r="2.2" fill="#361E29" />
              <circle cx="57.8" cy="25" r="0.8" fill="#FFFFFF" />
              <circle cx="53" cy="33" r="2.4" fill="#F27D9D" opacity="0.65" />
              <path
                d="M58 32 Q62 34 65 31"
                fill="none"
                stroke="#361E29"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* 2. Living Cute Pastel Chicken — RIGHT edge top */}
      <div className="animate-edge-right absolute top-[20%] right-1.5 sm:right-3">
        <div className="relative flex flex-col items-end">
          {chickenBubble && (
            <span className="mb-1 whitespace-nowrap rounded-full border border-[#8A6218]/25 bg-white/95 px-3 py-0.5 text-xs font-semibold text-[#6C4D42] shadow-md">
              Kok kok kok! ✨
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.playChickenKok();
              setChickenBubble(true);
              onNotify?.(
                language === 'en'
                  ? '🐔 Kok kok kok! Happy kampung chicken!'
                  : '🐔 Kok kok kok! Ayam kampung ceria!'
              );
            }}
            title={language === 'en' ? 'Tap the chicken (Kok kok!)' : 'Tekan ayam (Kok kok!)'}
            aria-label={language === 'en' ? 'Tap chicken for kok kok sound' : 'Tekan ayam untuk bunyi kok kok'}
            className={`${uniformBtnClass} focus-visible:outline-2 focus-visible:outline-[#C7436C]`}
          >
            <svg viewBox="8 5 64 56" className={uniformSvgClass}>
              <path
                d="M24 18 Q24 9 30 13 Q34 7 38 14 Q42 10 42 19 Z"
                fill="#E2587D"
                stroke="#FFFFFF"
                strokeWidth="1.4"
              />
              <path
                d="M56 32 Q69 20 66 34 Q72 30 65 40 L55 40 Z"
                fill="#F2C86B"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <ellipse cx="39" cy="37" rx="20" ry="16" fill="#FCE7A2" stroke="#FFFFFF" strokeWidth="2.2" />
              <g className="animate-wing-flap">
                <ellipse cx="43" cy="38" rx="10" ry="6.5" fill="#F2C86B" stroke="#FFFFFF" strokeWidth="1.6" />
              </g>
              <path d="M34 52 L32 58 M42 52 L44 58" stroke="#C7436C" strokeWidth="2" strokeLinecap="round" />
              <circle cx="27" cy="31" r="3.8" fill="#FFFFFF" />
              <circle cx="26.2" cy="31" r="2.1" fill="#361E29" />
              <circle cx="25.5" cy="30" r="0.8" fill="#FFFFFF" />
              <path
                d="M19 33 L11 36 L19 39 Z"
                fill="#E89A3C"
                stroke="#FFFFFF"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <circle cx="30" cy="37" r="2.3" fill="#F27D9D" opacity="0.6" />
            </svg>
          </button>
        </div>
      </div>

      {/* 3. Cute Pastel Steaming Claypot — LEFT edge middle */}
      <div className="animate-edge-left-lower absolute top-[46%] left-1.5 sm:left-3">
        <div className="relative flex flex-col items-start">
          {potBubble && (
            <span className="mb-1 whitespace-nowrap rounded-full border border-[#C7436C]/25 bg-white/95 px-3 py-0.5 text-xs font-semibold text-[#C7436C] shadow-md">
              Blub! 🍲
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.playPotSimmer();
              setPotBubble(true);
              onNotify?.(
                language === 'en' ? '🍲 Blub-blub! Warm herbal soup pot!' : '🍲 Blub-blub! Periuk sup panas!'
              );
            }}
            title={language === 'en' ? 'Tap soup pot' : 'Tekan periuk sup comel'}
            aria-label={language === 'en' ? 'Tap soup pot' : 'Tekan periuk sup comel'}
            className={uniformBtnClass}
          >
            <svg viewBox="4 2 40 40" className={uniformSvgClass}>
              <path d="M18 11 Q16 7 19 4" fill="none" stroke="#F497B6" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
              <path d="M24 10 Q26 6 23 3" fill="none" stroke="#B99AE8" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
              <path d="M30 11 Q32 7 29 4" fill="none" stroke="#7FC9A8" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
              <path d="M13 19 Q24 13 35 19 Z" fill="#F9B5CD" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
              <circle cx="24" cy="14" r="2.2" fill="#E2587D" stroke="#FFFFFF" strokeWidth="1.2" />
              <circle cx="9.5" cy="25" r="2.5" fill="#F9B5CD" stroke="#FFFFFF" strokeWidth="1.4" />
              <circle cx="38.5" cy="25" r="2.5" fill="#F9B5CD" stroke="#FFFFFF" strokeWidth="1.4" />
              <path d="M11 20 H37 V28 C37 35 31 39 24 39 C17 39 11 35 11 28 Z" fill="#FBE0EA" stroke="#FFFFFF" strokeWidth="1.8" />
              <circle cx="19.5" cy="27.5" r="1.5" fill="#361E29" />
              <circle cx="28.5" cy="27.5" r="1.5" fill="#361E29" />
              <path d="M22 30.5 Q24 32.5 26 30.5" fill="none" stroke="#361E29" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* 4. Cute Fresh Pegaga Herb Leaf — RIGHT edge bottom */}
      <div className="animate-edge-right-bottom absolute bottom-[16%] right-1.5 sm:right-3">
        <div className="relative flex flex-col items-end">
          {leafBubble && (
            <span className="mb-1 whitespace-nowrap rounded-full border border-[#1F6B4E]/25 bg-white/95 px-3 py-0.5 text-xs font-semibold text-[#1F6B4E] shadow-md">
              Segar! 🌿
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.playLeafCrunch();
              setLeafBubble(true);
              onNotify?.(
                language === 'en' ? '🌿 Krup-krap! Crisp pegaga herbs!' : '🌿 Krup-krap! Daun pegaga segar!'
              );
            }}
            title={language === 'en' ? 'Tap pegaga leaf' : 'Tekan daun pegaga comel'}
            aria-label={language === 'en' ? 'Tap pegaga leaf' : 'Tekan daun pegaga comel'}
            className={uniformBtnClass}
          >
            <svg viewBox="6 6 32 34" className={uniformSvgClass}>
              <path
                d="M22 38 C22 38 11 32 10 21 C9 12 16 7 22 14 C28 7 35 12 34 21 C33 32 22 38 22 38 Z"
                fill="#A7E3C6"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M22 15 V35" stroke="#1F6B4E" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
              <path d="M22 23 L16 19 M22 26 L28 21" stroke="#1F6B4E" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
              <circle cx="17.5" cy="21" r="1.2" fill="#2A3E33" />
              <circle cx="26.5" cy="21" r="1.2" fill="#2A3E33" />
            </svg>
          </button>
        </div>
      </div>

      {/* 5. Cute Pastel Blossom — LEFT edge bottom */}
      <div className="animate-edge-left-bottom absolute bottom-[12%] left-1.5 sm:left-3">
        <div className="relative flex flex-col items-start">
          {flowerBubble && (
            <span className="mb-1 whitespace-nowrap rounded-full border border-[#623D9D]/25 bg-white/95 px-3 py-0.5 text-xs font-semibold text-[#623D9D] shadow-md">
              Harum! 🌸
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.playFlowerChime();
              setFlowerBubble(true);
              onNotify?.(
                language === 'en' ? '🌸 Ting! Sweet aromatic blossom!' : '🌸 Ting! Bunga herba harum!'
              );
            }}
            title={language === 'en' ? 'Tap flower' : 'Tekan bunga comel'}
            aria-label={language === 'en' ? 'Tap flower' : 'Tekan bunga comel'}
            className={uniformBtnClass}
          >
            <svg viewBox="4 3 36 36" className={uniformSvgClass}>
              <circle cx="22" cy="12" r="7" fill="#F9B5CD" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="31" cy="19" r="7" fill="#E1C6FA" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="28" cy="30" r="7" fill="#F9B5CD" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="16" cy="30" r="7" fill="#E1C6FA" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="13" cy="19" r="7" fill="#F9B5CD" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="22" cy="22" r="5.5" fill="#FCE7A2" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="20.4" cy="21.5" r="0.9" fill="#361E29" />
              <circle cx="23.6" cy="21.5" r="0.9" fill="#361E29" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
