import React from 'react';

export type BackdropPage =
  | 'home'
  | 'recipes'
  | 'categories'
  | 'cooking'
  | 'planner'
  | 'shopping'
  | 'favourites'
  | 'learning'
  | 'assistant'
  | 'detail';

interface AnimatedKitchenBackdropProps {
  page: BackdropPage;
}

const BACKDROP_IMAGES: Record<BackdropPage, { src: string; pos: string; baseColor: string; panClass: string }> = {
  home: {
    src: '/src/assets/images/cartoon_bg_home_1797870742820.jpg',
    pos: 'center center',
    baseColor: '#F6E9D2',
    panClass: 'animate-kitchen-pan-a',
  },
  recipes: {
    src: '/src/assets/images/cartoon_bg_recipes_1797870743712.jpg',
    pos: 'center bottom',
    baseColor: '#F3D9B1',
    panClass: 'animate-kitchen-pan-b',
  },
  detail: {
    src: '/src/assets/images/cartoon_bg_recipes_1797870743712.jpg',
    pos: 'center bottom',
    baseColor: '#F3D9B1',
    panClass: 'animate-kitchen-pan-b',
  },
  categories: {
    src: '/src/assets/images/cartoon_bg_categories_1797870744046.jpg',
    pos: 'center center',
    baseColor: '#E3ECD8',
    panClass: 'animate-kitchen-pan-a',
  },
  cooking: {
    src: '/src/assets/images/cartoon_bg_cooking_v2_1797870767844.jpg',
    pos: 'center bottom',
    baseColor: '#FBEED0',
    panClass: 'animate-kitchen-pan-c',
  },
  planner: {
    src: '/src/assets/images/cartoon_bg_planner_v2_1797870764801.jpg',
    pos: 'center center',
    baseColor: '#F3EBD8',
    panClass: 'animate-kitchen-pan-b',
  },
  shopping: {
    src: '/src/assets/images/cartoon_bg_shopping_1797870746389.jpg',
    pos: 'center bottom',
    baseColor: '#EFE5C8',
    panClass: 'animate-kitchen-pan-c',
  },
  favourites: {
    src: '/src/assets/images/cartoon_bg_favorites_1797870764202.jpg',
    pos: 'center center',
    baseColor: '#F6E4D1',
    panClass: 'animate-kitchen-pan-a',
  },
  learning: {
    src: '/src/assets/images/cartoon_bg_categories_1797870744046.jpg',
    pos: 'center center',
    baseColor: '#E3ECD8',
    panClass: 'animate-kitchen-pan-b',
  },
  assistant: {
    src: '/src/assets/images/cartoon_bg_chef_1797870767192.jpg',
    pos: 'center bottom',
    baseColor: '#F8E8D4',
    panClass: 'animate-kitchen-pan-b',
  },
};

const SteamPlume: React.FC<{ className?: string; delay?: string; size?: 'sm' | 'md' | 'lg' }> = ({
  className = '',
  delay = '0s',
  size = 'md',
}) => {
  const dim = size === 'lg' ? 'h-32 w-20' : size === 'sm' ? 'h-20 w-12' : 'h-24 w-16';
  return (
    <svg
      viewBox="0 0 60 110"
      className={`pointer-events-none absolute ${dim} ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M22 104 C12 86, 32 70, 20 50 C10 34, 28 18, 22 4"
        stroke="rgba(255,253,248,0.88)"
        strokeWidth="7"
        strokeLinecap="round"
        className="animate-bg-steam-1"
        style={{ animationDelay: delay }}
      />
      <path
        d="M38 102 C48 84, 28 66, 40 46 C50 30, 34 16, 40 4"
        stroke="rgba(255,250,240,0.72)"
        strokeWidth="5.5"
        strokeLinecap="round"
        className="animate-bg-steam-2"
        style={{ animationDelay: `calc(${delay} + 0.8s)` }}
      />
    </svg>
  );
};

const FloatingLeaf: React.FC<{
  className?: string;
  color?: string;
  delay?: string;
}> = ({ className = '', color = '#74A366', delay = '0s' }) => (
  <svg
    viewBox="0 0 36 24"
    className={`pointer-events-none absolute h-6 w-9 animate-bg-leaf-drift ${className}`}
    style={{ animationDelay: delay }}
    aria-hidden="true"
  >
    <path
      d="M2 14 C10 2, 26 2, 34 10 C26 22, 10 22, 2 14 Z"
      fill={color}
      stroke="#45633B"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M4 13 Q18 11 32 10" stroke="#45633B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
  </svg>
);

export const AnimatedKitchenBackdrop: React.FC<AnimatedKitchenBackdropProps> = ({ page }) => {
  const cfg = BACKDROP_IMAGES[page];

  return (
    <div
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: cfg.baseColor }}
      aria-hidden="true"
    >
      {/* Layer 1: Vivid, solid 2D cartoon illustration with smooth continuous camera drift */}
      <div
        key={page}
        className={`absolute -inset-[4%] bg-cover bg-no-repeat will-change-transform ${cfg.panClass}`}
        style={{
          backgroundImage: `url('${cfg.src}')`,
          backgroundPosition: cfg.pos,
        }}
      />

      {/* Layer 2: Continuous animated kitchen scenery unique to each page */}
      {page === 'home' && (
        <>
          {/* Gently billowing cream sheer curtain on left kitchen window */}
          <svg
            viewBox="0 0 180 420"
            className="animate-bg-curtain absolute left-0 top-0 h-[55%] w-[16%] max-w-[190px] origin-top-left opacity-70"
            preserveAspectRatio="none"
          >
            <path
              d="M0 0 L150 0 C110 110, 142 240, 88 390 C48 410, 20 405, 0 420 Z"
              fill="rgba(255,248,232,0.82)"
              stroke="rgba(196,162,124,0.45)"
              strokeWidth="2.5"
            />
            <path d="M35 0 C25 130, 52 260, 28 408" stroke="rgba(222,192,155,0.48)" strokeWidth="2" fill="none" />
            <path d="M85 0 C65 120, 95 250, 58 398" stroke="rgba(222,192,155,0.42)" strokeWidth="2" fill="none" />
          </svg>
          {/* Rising steam from claypot on left counter */}
          <SteamPlume className="left-[34%] top-[36%] opacity-90" size="lg" />
          {/* Gentle swaying tropical sunbeams from left window */}
          <div className="animate-bg-sunbeam absolute left-[8%] top-[10%] h-[58%] w-[30%] rotate-[14deg] rounded-full bg-gradient-to-br from-[#FFF4C2]/40 via-[#FFEBB0]/18 to-transparent" />
          {/* Swaying potted pandan sprigs drifting gently */}
          <FloatingLeaf className="left-[6%] bottom-[16%] opacity-80" color="#6CA35B" delay="0s" />
          <FloatingLeaf className="right-[10%] bottom-[26%] opacity-75" color="#84B86E" delay="2.4s" />
          {/* Warm drifting sunlit kitchen motes */}
          <span className="animate-bg-mote absolute left-[18%] top-[32%] h-2.5 w-2.5 rounded-full bg-[#FFF7CE]" />
          <span className="animate-bg-mote absolute left-[28%] top-[52%] h-2 w-2 rounded-full bg-[#FFE9A6]" style={{ animationDelay: '1.6s' }} />
          <span className="animate-bg-mote absolute right-[20%] top-[30%] h-2 w-2 rounded-full bg-[#FFF7CE]" style={{ animationDelay: '3s' }} />
        </>
      )}

      {(page === 'recipes' || page === 'detail') && (
        <>
          {/* Warm burner glow pulsing beneath the claypot */}
          <div className="animate-bg-flame-glow absolute bottom-[12%] right-[14%] h-24 w-32 rounded-full bg-radial from-[#FF9B42]/45 via-[#FFD166]/20 to-transparent" />
          {/* Lush rising steam ribbons above the simmering terracotta claypot */}
          <SteamPlume className="bottom-[28%] right-[16%] opacity-95" size="lg" />
          <SteamPlume className="bottom-[34%] right-[20%] opacity-75" size="md" delay="1.2s" />
          {/* Diagonal morning sunlight sweep over wooden countertop */}
          <div className="animate-bg-sunbeam absolute left-[-4%] top-[6%] h-[48%] w-[36%] rotate-[12deg] rounded-full bg-gradient-to-r from-[#FFF5C8]/38 via-[#FFF0B8]/18 to-transparent" />
          {/* Subtle floating fresh herb leaves */}
          <FloatingLeaf className="left-[8%] top-[24%] opacity-75" color="#6FA65D" delay="0.6s" />
          <FloatingLeaf className="right-[8%] top-[22%] opacity-70" color="#87B86A" delay="3.1s" />
          {/* Drifting golden aroma motes */}
          <span className="animate-bg-mote absolute left-[24%] bottom-[26%] h-2 w-2 rounded-full bg-[#FFF7CE]" />
          <span className="animate-bg-mote absolute right-[24%] bottom-[44%] h-2.5 w-2.5 rounded-full bg-[#FFE79E]" style={{ animationDelay: '1.9s' }} />
        </>
      )}

      {(page === 'categories' || page === 'learning') && (
        <>
          {/* Gentle breezy botanical sunlight across the herb wall */}
          <div className="animate-bg-sunbeam absolute left-[18%] top-0 h-[55%] w-[38%] rotate-[8deg] rounded-full bg-gradient-to-b from-[#FFF6C8]/35 via-[#E4F2CF]/20 to-transparent" />
          {/* Continuously drifting cartoon pandan, basil, and turmeric leaves */}
          <FloatingLeaf className="left-[6%] top-[18%] opacity-85" color="#65A158" delay="0s" />
          <FloatingLeaf className="left-[16%] bottom-[20%] opacity-80" color="#88BA66" delay="1.8s" />
          <FloatingLeaf className="right-[7%] top-[24%] opacity-85" color="#5E9953" delay="0.9s" />
          <FloatingLeaf className="right-[14%] bottom-[16%] opacity-80" color="#E6AE45" delay="2.9s" />
          {/* Warm floating turmeric/pollen sparkles */}
          <span className="animate-bg-mote absolute left-[26%] top-[28%] h-2.5 w-2.5 rounded-full bg-[#FDE48B]" />
          <span className="animate-bg-mote absolute right-[24%] top-[36%] h-2 w-2 rounded-full bg-[#FFF7CE]" style={{ animationDelay: '1.4s' }} />
          <span className="animate-bg-mote absolute left-[48%] bottom-[22%] h-2 w-2 rounded-full bg-[#F5C663]" style={{ animationDelay: '2.5s' }} />
        </>
      )}

      {page === 'cooking' && (
        <>
          {/* Flickering warm flame glow pulsing beneath the traditional claypot */}
          <div className="animate-bg-flame-glow absolute bottom-[22%] left-[21%] h-24 w-36 rounded-full bg-radial from-[#FF8C3B]/48 via-[#FFC857]/22 to-transparent" />
          {/* Prominent billowing steam rising smoothly from the claypot */}
          <SteamPlume className="bottom-[36%] left-[23%] opacity-95" size="lg" />
          <SteamPlume className="bottom-[42%] left-[28%] opacity-80" size="md" delay="1.0s" />
          {/* Gentle morning light flowing through right garden doorway */}
          <div className="animate-bg-sunbeam absolute right-[10%] top-[8%] h-[62%] w-[26%] -rotate-[6deg] rounded-full bg-gradient-to-b from-[#FFF5C4]/38 via-[#FFF1BA]/16 to-transparent" />
          {/* Subtle floating fresh herb sprigs & sparkles */}
          <FloatingLeaf className="right-[14%] bottom-[28%] opacity-80" color="#6EA85C" delay="1.2s" />
          <span className="animate-bg-mote absolute left-[34%] bottom-[48%] h-2 w-2 rounded-full bg-[#FFF7CE]" />
          <span className="animate-bg-mote absolute right-[20%] top-[34%] h-2.5 w-2.5 rounded-full bg-[#FFE89C]" style={{ animationDelay: '2.1s' }} />
        </>
      )}

      {page === 'planner' && (
        <>
          {/* Gently billowing cream sheer curtain on the right window */}
          <svg
            viewBox="0 0 180 420"
            className="animate-bg-curtain-reverse absolute right-0 top-[4%] h-[58%] w-[16%] max-w-[190px] origin-top-right opacity-75"
            preserveAspectRatio="none"
          >
            <path
              d="M180 0 L30 0 C68 120, 42 250, 92 400 C130 412, 160 408, 180 420 Z"
              fill="rgba(255,248,232,0.84)"
              stroke="rgba(196,162,124,0.45)"
              strokeWidth="2.5"
            />
            <path d="M142 0 C152 130, 128 260, 152 408" stroke="rgba(222,192,155,0.46)" strokeWidth="2" fill="none" />
          </svg>
          {/* Sweeping golden daylight rays across the organized pantry */}
          <div className="animate-bg-sunbeam absolute right-[12%] top-[6%] h-[60%] w-[32%] -rotate-[12deg] rounded-full bg-gradient-to-bl from-[#FFF5C8]/42 via-[#FFEBB0]/18 to-transparent" />
          <FloatingLeaf className="right-[18%] bottom-[22%] opacity-75" color="#6CA35B" delay="0.8s" />
          <span className="animate-bg-mote absolute left-[22%] top-[36%] h-2 w-2 rounded-full bg-[#FFF7CE]" />
          <span className="animate-bg-mote absolute right-[24%] top-[44%] h-2.5 w-2.5 rounded-full bg-[#FFE9A6]" style={{ animationDelay: '1.7s' }} />
        </>
      )}

      {page === 'shopping' && (
        <>
          {/* Fluffy drifting cartoon clouds sailing across the morning market sky */}
          <svg
            viewBox="0 0 180 64"
            className="animate-bg-cloud absolute left-[38%] top-[2%] h-14 w-40 opacity-85"
          >
            <path
              d="M28 50 H148 C164 50 172 38 164 28 C158 20 144 20 138 26 C132 10 108 4 92 14 C82 2 56 4 46 20 C32 18 18 26 20 38 C20 46 24 50 28 50 Z"
              fill="#FFFDF6"
              stroke="#E6D8BE"
              strokeWidth="2.5"
            />
          </svg>
          <svg
            viewBox="0 0 140 52"
            className="animate-bg-cloud-slow absolute left-[52%] top-[10%] h-10 w-28 opacity-75"
          >
            <path
              d="M22 42 H116 C128 42 134 32 128 24 C122 16 112 18 108 22 C102 8 82 4 70 12 C60 4 40 6 34 18 C22 18 14 26 16 34 C16 40 19 42 22 42 Z"
              fill="#FFFDF6"
              stroke="#E6D8BE"
              strokeWidth="2.2"
            />
          </svg>
          {/* Gently pulsing warm market lantern glows */}
          <span className="animate-bg-twinkle absolute left-[46%] top-[6%] h-8 w-8 rounded-full bg-[#FFE285]/70 blur-[5px]" />
          <span className="animate-bg-twinkle absolute left-[56%] top-[9%] h-7 w-7 rounded-full bg-[#FFE285]/65 blur-[5px]" style={{ animationDelay: '0.9s' }} />
          <span className="animate-bg-twinkle absolute left-[66%] top-[6%] h-8 w-8 rounded-full bg-[#FFE285]/70 blur-[5px]" style={{ animationDelay: '1.8s' }} />
          <span className="animate-bg-twinkle absolute left-[76%] top-[10%] h-7 w-7 rounded-full bg-[#FFE285]/60 blur-[5px]" style={{ animationDelay: '0.4s' }} />
          <FloatingLeaf className="left-[12%] bottom-[22%] opacity-75" color="#6BA35A" delay="1.1s" />
          <FloatingLeaf className="right-[10%] bottom-[26%] opacity-75" color="#84B86E" delay="2.6s" />
        </>
      )}

      {page === 'favourites' && (
        <>
          {/* Delicate rising tea steam from the terracotta teapot on top-left shelf */}
          <SteamPlume className="left-[17%] top-[4%] opacity-85" size="sm" />
          {/* Warm twinkling fairy light halos along the shelf and nook wall */}
          <span className="animate-bg-twinkle absolute left-[13%] top-[27%] h-7 w-7 rounded-full bg-[#FFE48A]/80 blur-[5px]" />
          <span className="animate-bg-twinkle absolute left-[22%] top-[29%] h-6 w-6 rounded-full bg-[#FFD975]/75 blur-[4px]" style={{ animationDelay: '0.7s' }} />
          <span className="animate-bg-twinkle absolute left-[28%] top-[26%] h-7 w-7 rounded-full bg-[#FFE48A]/80 blur-[5px]" style={{ animationDelay: '1.4s' }} />
          <span className="animate-bg-twinkle absolute right-[29%] top-[12%] h-7 w-7 rounded-full bg-[#FFE48A]/75 blur-[5px]" style={{ animationDelay: '0.4s' }} />
          <span className="animate-bg-twinkle absolute right-[28%] top-[28%] h-7 w-7 rounded-full bg-[#FFD975]/70 blur-[5px]" style={{ animationDelay: '1.9s' }} />
          <span className="animate-bg-twinkle absolute right-[29%] top-[44%] h-6 w-6 rounded-full bg-[#FFE48A]/75 blur-[4px]" style={{ animationDelay: '1.1s' }} />
          {/* Warm cozy reading-window sunlight glow */}
          <div className="animate-bg-sunbeam absolute right-[0%] top-[18%] h-[48%] w-[24%] rounded-full bg-gradient-to-l from-[#FFF4C4]/35 to-transparent" />
          <FloatingLeaf className="left-[12%] bottom-[24%] opacity-70" color="#78AE62" delay="1.5s" />
        </>
      )}

      {page === 'assistant' && (
        <>
          {/* Rising steam curl from the warm copper kettle on the left */}
          <SteamPlume className="left-[4%] top-[18%] opacity-85" size="sm" />
          {/* Tropical daylight breeze flowing through the sunny arched window */}
          <div className="animate-bg-sunbeam absolute right-[10%] top-[12%] h-[58%] w-[30%] -rotate-[10deg] rounded-full bg-gradient-to-bl from-[#FFF5C4]/44 via-[#FFEBA8]/20 to-transparent" />
          {/* Gently drifting green pandan leaves & warm kitchen motes */}
          <FloatingLeaf className="right-[14%] bottom-[26%] opacity-80" color="#6CA35B" delay="0.4s" />
          <FloatingLeaf className="left-[10%] bottom-[20%] opacity-75" color="#86B96E" delay="2.2s" />
          <span className="animate-bg-mote absolute right-[22%] top-[34%] h-2.5 w-2.5 rounded-full bg-[#FFF7CE]" />
          <span className="animate-bg-mote absolute right-[28%] top-[50%] h-2 w-2 rounded-full bg-[#FFE89C]" style={{ animationDelay: '1.5s' }} />
          <span className="animate-bg-mote absolute left-[18%] top-[36%] h-2 w-2 rounded-full bg-[#FFF7CE]" style={{ animationDelay: '2.8s' }} />
        </>
      )}
    </div>
  );
};
