import React, { useMemo, useState } from 'react';
import { Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORIES,
  RECIPES,
  type Recipe,
  type RecipeCategory,
} from '../data/recipes';
import { CATEGORY_EN_MAP, getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { RecipeCard } from './RecipeCard';
import { soundFX } from '../utils/soundEffects';
import { CuteSticker, EmptyStateIllustration } from './CuteVisuals';

interface RecipeCollectionViewProps {
  mode: 'recipes' | 'categories' | 'favourites';
  language: Language;
  selectedCategory: RecipeCategory;
  onSelectCategory: (cat: RecipeCategory) => void;
  favourites: string[];
  completedRecipeIds?: string[];
  onToggleFavourite: (id: string) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onGoExploreAll: () => void;
}

const INGREDIENT_QUICK_FILTERS = [
  { emoji: '🐟', labelMs: 'Ikan Haruan', labelEn: 'Snakehead Fish', query: 'haruan' },
  { emoji: '🐔', labelMs: 'Ayam Kampung', labelEn: 'Kampung Chicken', query: 'ayam kampung' },
  { emoji: '🥬', labelMs: 'Pegaga', labelEn: 'Pegaga Herbs', query: 'pegaga' },
  { emoji: '🥕', labelMs: 'Halia', labelEn: 'Ginger', query: 'halia' },
  { emoji: '🍲', labelMs: 'Lada Hitam', labelEn: 'Black Pepper', query: 'lada hitam' },
  { emoji: '🥣', labelMs: 'Kukus', labelEn: 'Steamed', query: 'kukus' },
];

export const RecipeCollectionView: React.FC<RecipeCollectionViewProps> = ({
  mode,
  language,
  selectedCategory,
  onSelectCategory,
  favourites,
  completedRecipeIds = [],
  onToggleFavourite,
  onSelectRecipe,
  onGoExploreAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'book' | 'fastest' | 'az'>('book');

  const t = TRANSLATIONS[language];

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const base = RECIPES.filter((r) => {
      if (mode === 'favourites' && !favourites.includes(r.id)) {
        return false;
      }
      if (selectedCategory !== 'Semua' && r.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;

      const loc = getLocalizedRecipe(r, language);
      const haystack = [
        r.title,
        loc.title,
        r.subtitle || '',
        loc.subtitle || '',
        r.category,
        loc.categoryLabel,
        r.tip,
        loc.tip,
        ...r.tags,
        ...r.ingredientGroups.flatMap((g) => g.items),
        ...loc.ingredientGroups.flatMap((g) => g.items),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    const sorted = [...base];
    if (sortBy === 'fastest') {
      sorted.sort((a, b) => a.totalMinutes - b.totalMinutes);
    } else if (sortBy === 'az') {
      sorted.sort((a, b) =>
        getLocalizedRecipe(a, language).title.localeCompare(
          getLocalizedRecipe(b, language).title
        )
      );
    } else {
      sorted.sort((a, b) => a.number - b.number);
    }
    return sorted;
  }, [mode, selectedCategory, favourites, searchQuery, sortBy, language]);

  const titleText =
    mode === 'favourites'
      ? t.collection.favouritesTitle
      : mode === 'categories'
        ? t.collection.categoriesTitle
        : t.collection.allTitle;

  const subtitleText =
    mode === 'favourites'
      ? t.collection.favouritesSubtitle
      : mode === 'categories'
        ? t.collection.categoriesSubtitle
        : t.collection.allSubtitle;

  const selectedCategoryLabel =
    language === 'en' ? CATEGORY_EN_MAP[selectedCategory] : selectedCategory;

  const headerThemeClass =
    mode === 'favourites'
      ? 'bg-favourites-rose'
      : mode === 'categories'
        ? 'bg-categories-lavender'
        : 'bg-recipes-mint';

  return (
    <div className="space-y-8 pb-16 animate-enter">
      {/* Header Banner */}
      <section className={`editorial-panel ${headerThemeClass} rounded-[2rem] px-6 py-8 sm:px-10`}>
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <CuteSticker
            emoji={mode === 'favourites' ? '💖' : mode === 'categories' ? '🌸' : '🥗'}
            label={
              mode === 'favourites'
                ? language === 'en'
                  ? 'Saved with love'
                  : 'Pilihan hati anda'
                : language === 'en'
                  ? 'Let’s cook today!'
                  : 'Jom masak hari ini!'
            }
            tone={mode === 'favourites' ? 'pink' : mode === 'categories' ? 'lavender' : 'mint'}
          />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#361E29] sm:text-4xl text-balance">
          {titleText}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C3A48] sm:text-base">
          {subtitleText}
        </p>

        {/* Category Overview Grid when in 'categories' mode */}
        {mode === 'categories' && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const count =
                cat.id === 'Semua'
                  ? RECIPES.length
                  : RECIPES.filter((r) => r.category === cat.id).length;
              const isSelected = selectedCategory === cat.id;
              const catName = language === 'en' ? CATEGORY_EN_MAP[cat.id] : cat.label;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundFX.playEmojiSound(cat.emoji);
                    onSelectCategory(cat.id);
                  }}
                  className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-[#B94E5A] bg-white shadow-md'
                      : 'border-[#331D16]/8 bg-white/82 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
                      style={{ backgroundColor: cat.accentBg }}
                    >
                      {cat.emoji}
                    </span>
                    <div>
                      <p className="font-display text-sm font-semibold text-[#331D16]">{catName}</p>
                      <p className="text-xs font-medium text-[#6C4D42] tabular-nums">
                        {count} {t.collection.showingSuffix}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Search & Sort Controls */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C4D42]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.collection.searchPlaceholder}
              className="w-full rounded-full border border-[#331D16]/12 bg-white/92 py-3 pl-11 pr-10 text-sm text-[#331D16] placeholder-[#6C4D42]/65 focus:border-[#B94E5A] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setSearchQuery('');
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6C4D42] hover:bg-[#FAF4EC]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-[#6C4D42]" />
            <label htmlFor="recipe-sort" className="text-xs font-semibold text-[#6C4D42]">
              {t.collection.sortLabel}
            </label>
            <select
              id="recipe-sort"
              value={sortBy}
              onChange={(e) => {
                soundFX.playClick();
                setSortBy(e.target.value as 'book' | 'fastest' | 'az');
              }}
              className="rounded-full border border-[#331D16]/12 bg-white/92 px-4 py-2 text-xs font-semibold text-[#331D16] focus:border-[#B94E5A] focus:outline-none"
            >
              <option value="book">{t.collection.sortBook}</option>
              <option value="fastest">{t.collection.sortFastest}</option>
              <option value="az">{t.collection.sortAz}</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs (shown in recipes & favourites mode) */}
        {mode !== 'categories' && (
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              const catName = language === 'en' ? CATEGORY_EN_MAP[cat.id] : cat.label;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundFX.playEmojiSound(cat.emoji);
                    onSelectCategory(cat.id);
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#361E29] text-white shadow-xs'
                      : 'border border-[#361E29]/10 bg-white/88 text-[#361E29] hover:bg-white'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{catName}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Quick Ingredient Search Chips with Emoji Sound */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#6C4D59]">{t.collection.popularLabel}</span>
          {INGREDIENT_QUICK_FILTERS.map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => {
                soundFX.playEmojiSound(item.emoji);
                setSearchQuery((prev) => (prev === item.query ? '' : item.query));
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                searchQuery.toLowerCase() === item.query
                  ? 'bg-[#C7436C] text-white'
                  : 'border border-[#361E29]/8 bg-white/88 text-[#5C3A48] hover:bg-white'
              }`}
            >
              {item.emoji} {language === 'en' ? item.labelEn : item.labelMs}
            </button>
          ))}
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm font-semibold text-[#6C4D42] tabular-nums">
          {t.collection.showingPrefix} {filteredRecipes.length} {t.collection.showingSuffix}
          {selectedCategory !== 'Semua' ? ` · ${selectedCategoryLabel}` : ''}
        </p>
        {(searchQuery || selectedCategory !== 'Semua') && (
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setSearchQuery('');
              onSelectCategory('Semua');
            }}
            className="text-xs font-semibold text-[#B94E5A] underline underline-offset-4"
          >
            {t.collection.showAll}
          </button>
        )}
      </div>

      {/* Recipe Grid or Empty State */}
      {filteredRecipes.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              language={language}
              isFavourite={favourites.includes(recipe.id)}
              isCompleted={completedRecipeIds.includes(recipe.id)}
              onToggleFavourite={onToggleFavourite}
              onSelect={onSelectRecipe}
            />
          ))}
        </div>
      ) : (
        <div className="editorial-panel rounded-[2rem] p-10 text-center">
          <EmptyStateIllustration variant={mode === 'favourites' ? 'favourites' : 'search'} />
          <h2 className="mt-3 font-display text-2xl font-semibold text-[#331D16]">
            {mode === 'favourites'
              ? t.collection.emptyFavTitle
              : t.collection.emptySearchTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5C4036]">
            {mode === 'favourites' ? t.collection.emptyFavDesc : t.collection.emptySearchDesc}
          </p>
          <button
            type="button"
            onClick={() => {
              soundFX.playNavigate();
              setSearchQuery('');
              onSelectCategory('Semua');
              if (mode === 'favourites') {
                onGoExploreAll();
              }
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#331D16] px-6 py-3 text-sm font-semibold text-[#FFFDF9] hover:bg-[#C7436C]"
          >
            {mode === 'favourites' ? (
              <>
                <Heart className="h-4 w-4 text-[#FAD8E4]" />
                <span>{t.collection.explore23}</span>
              </>
            ) : (
              <span>{t.collection.resetSearch}</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
