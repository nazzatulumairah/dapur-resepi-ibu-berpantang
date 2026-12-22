import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChefHat,
  Clock,
  Heart,
  Mic,
  Sparkles,
  Utensils,
  Volume2,
} from 'lucide-react';
import { CATEGORIES, RECIPES, type Recipe, type RecipeCategory } from '../data/recipes';
import { CATEGORY_EN_MAP, getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { ChefMimiAvatar } from './ChefMimiAvatar';
import { CuteSticker } from './CuteVisuals';
import { soundFX } from '../utils/soundEffects';

interface HeroSectionProps {
  language: Language;
  favourites?: string[];
  onToggleFavourite?: (id: string) => void;
  onStartCookingMode?: (recipe: Recipe) => void;
  onExploreRecipes: (category?: RecipeCategory) => void;
  onOpenAssistant: (presetPrompt?: string, autoStartVoice?: boolean) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onNotify: (msg: string) => void;
}

interface EmojiSoundItem {
  emoji: string;
  soundMs: string;
  soundEn: string;
  labelMs: string;
  labelEn: string;
  category?: RecipeCategory;
  action?: 'assistant' | 'recipes';
}

const SOUND_PLAYGROUND_EMOJIS: EmojiSoundItem[] = [
  { emoji: '🐟', soundMs: 'Blup blup! Bunyi Ikan Segar', soundEn: 'Blup blup! Fresh Fish', labelMs: 'Hidangan Ikan', labelEn: 'Fish Dishes', category: 'Hidangan Ikan' },
  { emoji: '🐔', soundMs: 'Kok kok kok! Bunyi Ayam Kampung', soundEn: 'Kok kok! Kampung Chicken', labelMs: 'Hidangan Ayam', labelEn: 'Chicken Dishes', category: 'Hidangan Ayam' },
  { emoji: '🍲', soundMs: 'Blub-blub! Periuk Sup Mendidih', soundEn: 'Simmering! Warm Soup Pot', labelMs: 'Semua Resepi', labelEn: 'All Recipes', action: 'recipes' },
  { emoji: '🥣', soundMs: 'Slurp! Sup Panas Berkhasiat', soundEn: 'Simmer! Hot Broth', labelMs: 'Sup & Berkuah', labelEn: 'Soups & Broths', category: 'Sup & Berkuah' },
  { emoji: '🥬', soundMs: 'Krup-krap! Daun Segar Rangup', soundEn: 'Crunch! Crisp Fresh Herbs', labelMs: 'Ulam & Kerabu', labelEn: 'Herbs & Kerabu', category: 'Ulam & Kerabu' },
  { emoji: '🥕', soundMs: 'Tak-tak! Potong Sayur Segar', soundEn: 'Chop-chop! Fresh Veggies', labelMs: 'Ulam & Kerabu', labelEn: 'Herbs & Kerabu', category: 'Ulam & Kerabu' },
  { emoji: '🍚', soundMs: 'Ting! Senduk Nasi Ulam', soundEn: 'Scoop! Herbal Rice', labelMs: 'Nasi Ulam', labelEn: 'Herbal Rice', category: 'Ulam & Kerabu' },
  { emoji: '🥩', soundMs: 'Tsss! Daging Bakar Berempah', soundEn: 'Sizzle! Grilled Beef', labelMs: 'Daging & Bakar', labelEn: 'Beef & Grilled', category: 'Daging & Bakar' },
  { emoji: '🍊', soundMs: 'Pop! Buah Oren Sunkist Segar', soundEn: 'Sparkle! Fresh Citrus', labelMs: 'Sarapan & Kuih', labelEn: 'Breakfast & Kuih', category: 'Sarapan & Kuih' },
  { emoji: '🥥', soundMs: 'Tok-tok! Kelapa Tradisional', soundEn: 'Knock! Tropical Coconut', labelMs: 'Tradisional', labelEn: 'Traditional', action: 'recipes' },
  { emoji: '👩‍🍳', soundMs: 'Ding! Loceng Chef Fazalina', soundEn: 'Ding! Chef Fazalina’s Bell', labelMs: 'Tanya Chef Fazalina', labelEn: 'Ask Chef Fazalina', action: 'assistant' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  language,
  favourites = [],
  onToggleFavourite,
  onStartCookingMode,
  onExploreRecipes,
  onOpenAssistant,
  onSelectRecipe,
  onNotify,
}) => {
  const [bubbleIdx, setBubbleIdx] = useState(0);
  const [activeSoundEmoji, setActiveSoundEmoji] = useState<EmojiSoundItem | null>(null);
  const t = TRANSLATIONS[language];

  // Deterministic Recipe of the Day rotating daily across all 23 recipes
  const today = new Date();
  const daySeed =
    today.getFullYear() * 372 + (today.getMonth() + 1) * 31 + today.getDate();
  const dailyRecipe = RECIPES[daySeed % RECIPES.length];
  const dailyLoc = getLocalizedRecipe(dailyRecipe, language);
  const isDailyFav = favourites.includes(dailyRecipe.id);

  useEffect(() => {
    const timer = setInterval(() => {
      setBubbleIdx((i) => (i + 1) % t.hero.greetings.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [t.hero.greetings.length]);

  const heroFeatured = [
    RECIPES[21], // Ikan Merah Kukus
    RECIPES[1],  // Sup Ikan Haruan
    RECIPES[0],  // Kerabu Pegaga
    RECIPES[13], // Ayam Kampung Rendang Ibu
  ];

  const handleSoundJump = (item: EmojiSoundItem) => {
    soundFX.playEmojiSound(item.emoji);
    onNotify(language === 'en' ? `${item.emoji} ${item.soundEn}` : `${item.emoji} ${item.soundMs}`);
    if (item.action === 'assistant') {
      onOpenAssistant();
    } else if (item.category) {
      onExploreRecipes(item.category);
    } else {
      onExploreRecipes('Semua');
    }
  };

  const handlePlaygroundEmojiClick = (item: EmojiSoundItem) => {
    soundFX.playEmojiSound(item.emoji);
    setActiveSoundEmoji(item);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* SECTION 1: JOYFUL PASTEL PINK EDITORIAL HERO */}
      <section className="editorial-panel bg-hero-pink relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-12 sm:py-14 animate-enter">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Editorial Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold tracking-wider text-[#B33960]">
                {t.hero.kicker}
              </p>
              <CuteSticker emoji="🍓" label={t.hero.dailyRecipeBadge} tone="pink" />
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-[#361E29] sm:text-5xl text-balance">
              {t.hero.headlinePrefix}{' '}
              <span className="italic font-semibold text-[#C7436C]">
                {t.hero.headlineHighlight}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#5C3A48] sm:text-[17px]">
              {t.hero.supporting}
            </p>

            {/* Focused Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.playNavigate();
                  onExploreRecipes('Semua');
                }}
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-[#C7436C] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#AE3359] hover:shadow-lg active:scale-[0.98]"
              >
                <BookOpen className="h-4 w-4 text-[#FFE4EE]" />
                <span>{t.hero.exploreBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playNavigate();
                  onOpenAssistant(undefined, true);
                }}
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-[#C7436C]/35 bg-white/90 px-6 py-3.5 text-sm font-semibold text-[#361E29] transition-all duration-200 hover:border-[#C7436C] hover:bg-white active:scale-[0.98]"
              >
                <Mic className="h-4 w-4 text-[#C7436C]" />
                <span>{t.hero.askChefBtn}</span>
              </button>
            </div>

            {/* Interactive Kitchen Audio Palette */}
            <div className="rounded-2xl border border-[#C7436C]/15 bg-white/80 p-4 backdrop-blur-sm">
              <p className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#6C4D59]">
                <Volume2 className="h-3.5 w-3.5 text-[#C7436C]" />
                <span>{t.hero.emojiHint}</span>
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                {SOUND_PLAYGROUND_EMOJIS.map((item, idx) => {
                  const isActive = activeSoundEmoji?.emoji === item.emoji;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePlaygroundEmojiClick(item)}
                      title={language === 'en' ? item.soundEn : item.soundMs}
                      aria-label={language === 'en' ? item.soundEn : item.soundMs}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border text-lg transition-all duration-150 hover:-translate-y-0.5 active:scale-95 ${
                        isActive
                          ? 'border-[#C7436C] bg-[#FAD8E4] shadow-xs'
                          : 'border-[#361E29]/8 bg-white/92 hover:bg-[#FFF0F5]'
                      }`}
                    >
                      {item.emoji}
                    </button>
                  );
                })}
              </div>

              {activeSoundEmoji && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C7436C]/15 bg-[#FFF2F7] px-3.5 py-2">
                  <p className="text-xs font-semibold text-[#361E29]">
                    {activeSoundEmoji.emoji}{' '}
                    {language === 'en'
                      ? activeSoundEmoji.soundEn
                      : activeSoundEmoji.soundMs}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSoundJump(activeSoundEmoji)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#C7436C] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#AE3359]"
                  >
                    <span>
                      {language === 'en'
                        ? activeSoundEmoji.labelEn
                        : activeSoundEmoji.labelMs}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Real Food Editorial Showcase Grid */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              {heroFeatured.map((recipe, index) => {
                const loc = getLocalizedRecipe(recipe, language);
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => {
                      soundFX.playOpenRecipe();
                      onSelectRecipe(recipe);
                    }}
                    className={`group relative overflow-hidden rounded-2xl border border-white/80 bg-[#FFFDFB] text-left shadow-[0_14px_34px_-12px_rgba(51,29,22,0.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_-14px_rgba(51,29,22,0.25)] ${
                      index % 2 === 1 ? 'sm:translate-y-4' : ''
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF4EC]">
                      <img
                        src={recipe.image}
                        alt={loc.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#24130D]/88 via-[#24130D]/40 to-transparent p-3.5 text-white">
                      <p className="text-[11px] font-medium text-[#F8E5BE]">
                        {loc.categoryLabel} · {loc.prepTime}
                      </p>
                      <p className="font-display text-sm font-semibold leading-snug line-clamp-1 sm:text-base">
                        {loc.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE 1: RECIPE OF THE DAY (ROTATES DAILY) */}
      <section className="editorial-panel relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#FFF7DF]/95 via-[#FFFDFE]/95 to-[#FFEAF2]/95 px-6 py-7 sm:px-10">
        <div className="grid items-center gap-7 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-2xl border border-white bg-[#FAF4EC] shadow-sm lg:col-span-4">
            <img
              src={dailyRecipe.image}
              alt={dailyLoc.title}
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover"
            />
            {onToggleFavourite && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playFavourite(!isDailyFav);
                  onToggleFavourite(dailyRecipe.id);
                }}
                aria-label={isDailyFav ? `Remove ${dailyLoc.title}` : `Save ${dailyLoc.title}`}
                className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/85 shadow-sm backdrop-blur-md transition-transform hover:scale-110 ${
                  isDailyFav ? 'bg-[#C7436C] text-white' : 'bg-white/90 text-[#6C4D42]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isDailyFav ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          <div className="space-y-3 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <CuteSticker emoji="✨" label={t.hero.dailyRecipeKicker} tone="butter" />
              <CuteSticker emoji="🍲" label={t.hero.dailyRecipeBadge} tone="pink" />
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-[#361E29] sm:text-3xl">
                {dailyLoc.title}
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C4D59] tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#C7436C]" />
                <span>
                  {dailyRecipe.totalMinutes} {t.collection.minShort} · {dailyLoc.categoryLabel}
                </span>
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#5C3A48] line-clamp-2">
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[#C7436C]" />
              {dailyLoc.tip}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.playOpenRecipe();
                  onSelectRecipe(dailyRecipe);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#361E29] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#C7436C]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{t.hero.dailyRecipeViewBtn}</span>
              </button>
              {onStartCookingMode && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playNavigate();
                    onStartCookingMode(dailyRecipe);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#2B6A50]/25 bg-[#EDF8F2] px-5 py-2.5 text-xs font-semibold text-[#1E533E] transition-colors hover:bg-[#D5EFE0]"
                >
                  <ChefHat className="h-3.5 w-3.5" />
                  <span>{t.hero.dailyRecipeCookBtn}</span>
                </button>
              )}
              <span className="text-xs font-medium text-[#6C4D59]">
                {t.hero.dailyRecipeMicro}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: MEET CHEF FAZALINA */}
      <section className="editorial-panel bg-lavender-section rounded-[2rem] px-6 py-10 sm:px-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col items-center lg:col-span-5">
            <ChefMimiAvatar
              state="idle"
              size="xl"
              showWaveBadge
              speechBubble={t.hero.greetings[bubbleIdx]}
            />
          </div>

          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#64439B]">
              {t.hero.chefSpotlightKicker}
            </p>

            <h2 className="font-display text-3xl font-semibold text-[#331D16] sm:text-4xl text-balance">
              {t.hero.chefSpotlightTitle}
            </h2>

            <p className="text-base leading-relaxed text-[#5C4036]">
              {t.hero.chefSpotlightDesc}
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {t.hero.quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onOpenAssistant(prompt, false);
                  }}
                  className="rounded-xl border border-[#331D16]/8 bg-white/88 px-4 py-3 text-left text-sm font-medium text-[#331D16] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B94E5A]/40 hover:bg-white hover:shadow-sm"
                >
                  “{prompt}”
                </button>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.playNavigate();
                  onOpenAssistant(undefined, true);
                }}
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-[#331D16] px-6 py-3.5 text-sm font-semibold text-[#FFFDF9] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5B3E8E]"
              >
                <Mic className="h-4 w-4 text-[#F8E5BE]" />
                <span>{t.hero.startChatBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CURATED CATEGORIES INDEX */}
      <section className="editorial-panel bg-mint-section rounded-[2rem] px-6 py-10 sm:px-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#2B6A50]">
              {t.hero.categoryKicker}
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#331D16]">
              {t.hero.categoryTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.playNavigate();
              onExploreRecipes('Semua');
            }}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#331D16] underline decoration-[#B94E5A]/60 decoration-1 underline-offset-4 transition-colors hover:text-[#B94E5A]"
          >
            <Utensils className="h-3.5 w-3.5" />
            <span>{t.hero.viewAll23}</span>
          </button>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.filter((c) => c.id !== 'Semua').map((cat) => {
            const matching = RECIPES.filter((r) => r.category === cat.id);
            const cover = matching[0];
            const catName = language === 'en' ? CATEGORY_EN_MAP[cat.id] : cat.label;
            const coverTitle = cover ? getLocalizedRecipe(cover, language).title : '';

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  soundFX.playEmojiSound(cat.emoji);
                  onExploreRecipes(cat.id);
                }}
                className="group flex items-center gap-4 rounded-2xl border border-[#331D16]/8 bg-white/88 p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2B6A50]/35 hover:bg-white hover:shadow-md"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FAF4EC]">
                  {cover && (
                    <img
                      src={cover.image}
                      alt={catName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg">{cat.emoji}</span>
                    <h3 className="font-display text-base font-semibold text-[#331D16] truncate">
                      {catName}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#6C4D42] tabular-nums line-clamp-2">
                    {matching.length} {t.hero.recipesWord} · {t.hero.exampleWord}: {coverTitle}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6C4D42] transition-transform group-hover:translate-x-1" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
