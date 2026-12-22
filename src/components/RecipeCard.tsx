import React, { useState } from 'react';
import { Clock, Heart, Users, ArrowRight, UtensilsCrossed } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { soundFX } from '../utils/soundEffects';
import { SparkleBurst } from './CuteVisuals';

interface RecipeCardProps {
  recipe: Recipe;
  language: Language;
  isFavourite: boolean;
  isCompleted?: boolean;
  onToggleFavourite: (id: string) => void;
  onSelect: (recipe: Recipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  language,
  isFavourite,
  isCompleted = false,
  onToggleFavourite,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const t = TRANSLATIONS[language];
  const loc = getLocalizedRecipe(recipe, language);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#331D16]/8 bg-[#FFFDFB]/95 shadow-[0_10px_30px_-14px_rgba(51,29,22,0.12)] transition-all duration-200 hover:-translate-y-1 hover:border-[#B94E5A]/30 hover:shadow-[0_20px_44px_-16px_rgba(51,29,22,0.18)]">
      {/* Real Recipe Food Photograph */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF4EC]">
        {!imgError ? (
          <img
            src={recipe.image}
            alt={loc.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#FAF4EC] p-4 text-center">
            <UtensilsCrossed className="h-7 w-7 text-[#6C4D42]" />
            <span className="mt-2 text-xs font-semibold text-[#6C4D42]">{loc.title}</span>
          </div>
        )}

        {/* Completed Recipe Micro Badge */}
        {isCompleted && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/80 bg-[#1F6B4E]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-xs backdrop-blur-sm">
            <span>✓</span>
            <span>{language === 'en' ? 'Cooked' : 'Sudah Masak'}</span>
          </span>
        )}

        {/* Frosted Favourite Heart Button with Animated Pop & Sparkles */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isFavourite) {
              setHeartAnimating(true);
              setTimeout(() => setHeartAnimating(false), 950);
            }
            soundFX.playFavourite(!isFavourite);
            onToggleFavourite(recipe.id);
          }}
          aria-label={isFavourite ? `Remove ${loc.title}` : `Save ${loc.title}`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/80 shadow-sm backdrop-blur-md transition-transform duration-200 hover:scale-110 active:scale-90 ${
            isFavourite ? 'bg-[#B94E5A] text-white' : 'bg-white/88 text-[#6C4D42]'
          }`}
        >
          <SparkleBurst active={heartAnimating} />
          <Heart
            className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''} ${
              heartAnimating ? 'animate-heart-pop' : ''
            }`}
          />
        </button>
      </div>

      {/* Editorial Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-[#8E5348] tabular-nums">
          {t.collection.recipeNumberPrefix} #{recipe.number.toString().padStart(2, '0')} ·{' '}
          {loc.categoryLabel}
        </p>

        <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#331D16]">
          {loc.title}
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5C4036] line-clamp-2">
          {loc.tip}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[#331D16]/8 pt-3.5 text-xs font-medium text-[#6C4D42] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#B94E5A]" />
            <span>
              {recipe.totalMinutes} {t.collection.minShort}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#2B6A50]" />
            <span>{loc.servings}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.playOpenRecipe();
            onSelect(recipe);
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#C7436C]/20 bg-[#FFF3F7] px-4 py-2.5 text-xs font-semibold text-[#361E29] transition-all duration-200 hover:border-[#C7436C] hover:bg-[#C7436C] hover:text-white active:scale-[0.98]"
        >
          <span>{t.collection.viewRecipe}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};
