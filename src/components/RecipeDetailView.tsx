import React, { useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  ChefHat,
  CheckCircle2,
  Circle,
  Clock,
  Heart,
  MessageCircleHeart,
  NotebookPen,
  Printer,
  RotateCcw,
  Save,
  Share2,
  ShoppingBasket,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { soundFX } from '../utils/soundEffects';
import { CuteSticker, EmptyStateIllustration, SparkleBurst } from './CuteVisuals';

export interface RecipeNoteEntry {
  text: string;
  updatedAt: string;
}

interface RecipeDetailViewProps {
  recipe: Recipe;
  language: Language;
  isFavourite: boolean;
  checkedIngredients: string[];
  cookingNote?: RecipeNoteEntry;
  onSaveNote: (recipeId: string, text: string) => void;
  onDeleteNote: (recipeId: string) => void;
  onAddToPlanner?: (recipe: Recipe) => void;
  onAddToShopping?: (recipe: Recipe) => void;
  onToggleIngredient: (recipeId: string, ingredientKey: string) => void;
  onResetIngredients: (recipeId: string) => void;
  onToggleFavourite: (recipeId: string) => void;
  onBack: () => void;
  onStartCookingMode: (recipe: Recipe) => void;
  onAskChefFazalina: (recipe: Recipe) => void;
  onNotify: (message: string) => void;
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  recipe,
  language,
  isFavourite,
  checkedIngredients,
  cookingNote,
  onSaveNote,
  onDeleteNote,
  onAddToPlanner,
  onAddToShopping,
  onToggleIngredient,
  onResetIngredients,
  onToggleFavourite,
  onBack,
  onStartCookingMode,
  onAskChefFazalina,
  onNotify,
}) => {
  const [imgError, setImgError] = useState(false);
  const [heartAnimating, setHeartAnimating] = useState(false);
  const [noteDraft, setNoteDraft] = useState(cookingNote?.text ?? '');
  const t = TRANSLATIONS[language];
  const loc = getLocalizedRecipe(recipe, language);

  React.useEffect(() => {
    setNoteDraft(cookingNote?.text ?? '');
  }, [recipe.id, cookingNote?.text]);

  const totalIngredients = loc.ingredientGroups.reduce(
    (sum, group) => sum + group.items.length,
    0
  );
  const checkedCount = checkedIngredients.length;

  const handleShare = async () => {
    soundFX.playClick();
    const ingredientsText = loc.ingredientGroups
      .map((g) => `${g.groupName}:\n${g.items.map((i) => `- ${i}`).join('\n')}`)
      .join('\n\n');
    const stepsText = loc.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n');
    const shareText = `${loc.title} (${t.brandName})\n${t.detail.prepTime}: ${loc.prepTime} | ${t.detail.cookTime}: ${loc.cookTime}\n\n${t.detail.ingredientsTitle}:\n${ingredientsText}\n\n${t.detail.instructionsTitle}:\n${stepsText}\n\nTip: ${loc.tip}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${loc.title} — ${t.brandName}`,
          text: shareText,
        });
        soundFX.playNotify();
        onNotify(t.detail.sharedToast);
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      soundFX.playNotify();
      onNotify(t.detail.copiedToast);
    } catch {
      onNotify(t.detail.copyFailToast);
    }
  };

  const handlePrint = () => {
    soundFX.playClick();
    window.print();
  };

  return (
    <div className="print-container space-y-8 pb-16 animate-enter">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            soundFX.playNavigate();
            onBack();
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[#331D16]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#331D16] transition-colors hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.detail.backToCollection}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!isFavourite) {
                setHeartAnimating(true);
                setTimeout(() => setHeartAnimating(false), 950);
              }
              soundFX.playFavourite(!isFavourite);
              onToggleFavourite(recipe.id);
              onNotify(
                !isFavourite
                  ? `${loc.title} ${t.detail.savedToast}`
                  : `${loc.title} ${t.detail.removedToast}`
              );
            }}
            className={`relative inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              isFavourite
                ? 'border-[#B94E5A] bg-[#B94E5A] text-white'
                : 'border-[#331D16]/12 bg-white/90 text-[#331D16] hover:bg-white'
            }`}
          >
            <SparkleBurst active={heartAnimating} />
            <Heart
              className={`h-3.5 w-3.5 ${isFavourite ? 'fill-current' : ''} ${
                heartAnimating ? 'animate-heart-pop' : ''
              }`}
            />
            <span>{isFavourite ? t.detail.saved : t.detail.save}</span>
          </button>

          {onAddToPlanner && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onAddToPlanner(recipe);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#331D16] transition-colors hover:bg-[#FFF0E5]"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-[#D96A3B]" />
              <span>{t.detail.planMealBtn}</span>
            </button>
          )}

          {onAddToShopping && (
            <button
              type="button"
              onClick={() => {
                soundFX.playNotify();
                onAddToShopping(recipe);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#331D16] transition-colors hover:bg-[#E7F7F4]"
            >
              <ShoppingBasket className="h-3.5 w-3.5 text-[#1F6B4E]" />
              <span>{t.detail.addToShoppingBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#331D16] transition-colors hover:bg-[#EDF7F2]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#2B6A50]" />
            <span>{t.detail.share}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#331D16] transition-colors hover:bg-[#F3EEFA]"
          >
            <Printer className="h-3.5 w-3.5 text-[#64439B]" />
            <span>{t.detail.print}</span>
          </button>
        </div>
      </div>

      {/* Main Editorial Spread */}
      <section className="editorial-panel overflow-hidden rounded-[2rem]">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="relative min-h-[280px] bg-[#FAF4EC] lg:col-span-6">
            {!imgError ? (
              <img
                src={recipe.image}
                alt={loc.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full max-h-[540px] object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[300px] items-center justify-center bg-[#FAF4EC] p-6 text-center font-semibold text-[#6C4D42]">
                {loc.title}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-wide text-[#8E5348] tabular-nums">
                {t.collection.recipeNumberPrefix} #{recipe.number.toString().padStart(2, '0')} ·{' '}
                {loc.categoryLabel}
              </p>

              <h1 className="font-display text-3xl font-semibold leading-tight text-[#331D16] sm:text-4xl text-balance">
                {loc.title}
              </h1>

              {loc.subtitle && (
                <p className="text-sm font-semibold text-[#B94E5A]">{loc.subtitle}</p>
              )}

              {/* Metrics Strip */}
              <div className="grid grid-cols-3 divide-x divide-[#331D16]/10 rounded-2xl border border-[#331D16]/8 bg-[#FAF4EC]/80 p-4">
                <div className="pr-3">
                  <p className="text-[11px] font-medium text-[#6C4D42]">{t.detail.prepTime}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#331D16] tabular-nums">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#B94E5A]" />
                    <span>{loc.prepTime}</span>
                  </p>
                </div>
                <div className="px-3">
                  <p className="text-[11px] font-medium text-[#6C4D42]">{t.detail.cookTime}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#331D16] tabular-nums">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#B68341]" />
                    <span>{loc.cookTime}</span>
                  </p>
                </div>
                <div className="pl-3">
                  <p className="text-[11px] font-medium text-[#6C4D42]">{t.detail.servings}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#331D16] tabular-nums">
                    <Users className="h-3.5 w-3.5 shrink-0 text-[#2B6A50]" />
                    <span>{loc.servings}</span>
                  </p>
                </div>
              </div>

              {/* Chef Tip */}
              <div className="rounded-2xl border border-[#2B6A50]/18 bg-[#EDF7F2]/85 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1E533E]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.detail.tipTitle}</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#254538]">{loc.tip}</p>
                {loc.note && (
                  <p className="mt-2 text-xs font-medium text-[#5C4036]">{loc.note}</p>
                )}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="no-print mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFX.playNavigate();
                  onStartCookingMode(recipe);
                }}
                className="flex flex-1 min-w-[200px] items-center justify-center gap-2 rounded-full bg-[#331D16] px-6 py-3.5 text-sm font-semibold text-[#FFFDF9] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#B94E5A]"
              >
                <ChefHat className="h-4 w-4 text-[#F8E5BE]" />
                <span>{t.detail.startCookingMode}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onAskChefFazalina(recipe);
                }}
                className="flex items-center justify-center gap-2 rounded-full border border-[#64439B]/25 bg-[#F3EEFA] px-5 py-3.5 text-sm font-semibold text-[#4B3176] transition-colors hover:bg-[#E7DDF8]"
              >
                <MessageCircleHeart className="h-4 w-4" />
                <span>{t.detail.askChef}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Ingredients Checklist & Cooking Instructions */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Ingredients Checklist */}
        <section className="editorial-panel rounded-[2rem] p-6 sm:p-8 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#331D16]">
                {t.detail.ingredientsTitle}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#6C4D42] tabular-nums">
                {checkedCount} {t.detail.checkedOf} {totalIngredients} {t.detail.checkedDone}
              </p>
            </div>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onResetIngredients(recipe.id);
                }}
                className="no-print inline-flex items-center gap-1 rounded-full border border-[#331D16]/10 bg-[#FAF4EC] px-3 py-1.5 text-xs font-semibold text-[#6C4D42] hover:bg-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{t.detail.reset}</span>
              </button>
            )}
          </div>

          <div className="mt-5 space-y-6">
            {loc.ingredientGroups.map((group, gIdx) => (
              <div key={`${group.groupName}-${gIdx}`}>
                <h3 className="text-xs font-semibold tracking-wider text-[#B94E5A]">
                  {group.groupName}
                </h3>
                <ul className="mt-2.5 space-y-1.5">
                  {group.items.map((item, idx) => {
                    const key = `g${gIdx}-${idx}`;
                    const isChecked = checkedIngredients.includes(key);
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            onToggleIngredient(recipe.id, key);
                          }}
                          className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                            isChecked
                              ? 'bg-[#EDF7F2] text-[#2B6A50] line-through'
                              : 'bg-[#FAF5EF]/75 text-[#331D16] hover:bg-[#FAF0E4]'
                          }`}
                        >
                          {isChecked ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B6A50]" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#C85A64]/65" />
                          )}
                          <span className="leading-snug font-medium">{item}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Instructions */}
        <section className="editorial-panel rounded-[2rem] p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#331D16]">
                {t.detail.instructionsTitle}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#6C4D42] tabular-nums">
                {loc.steps.length} {t.detail.stepsCompleteCount}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playNavigate();
                onStartCookingMode(recipe);
              }}
              className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#2B6A50]/25 bg-[#EDF7F2] px-4 py-2 text-xs font-semibold text-[#1E533E] transition-colors hover:bg-[#D5EFE0]"
            >
              <ChefHat className="h-3.5 w-3.5" />
              <span>{t.detail.openStepByStep}</span>
            </button>
          </div>

          <ol className="mt-6 space-y-3.5">
            {loc.steps.map((step, index) => (
              <li
                key={index}
                className="flex gap-4 rounded-2xl border border-[#331D16]/6 bg-[#FAF5EF]/65 p-4 sm:p-5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#331D16] font-display text-xs font-semibold text-[#FFFDF9] tabular-nums">
                  {index + 1}
                </span>
                <p className="pt-0.5 text-base leading-relaxed text-[#331D16]">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* FEATURE 11: PERSONAL COOKING NOTES */}
      <section className="no-print editorial-panel bg-lavender-section rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <CuteSticker emoji="📝" label={t.detail.notesTitle} tone="lavender" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#331D16]">
              {t.detail.notesTitle} — {loc.title}
            </h2>
            <p className="mt-1 text-sm text-[#5C4036]">{t.detail.notesSubtitle}</p>
          </div>
          {cookingNote?.updatedAt && (
            <span className="rounded-full border border-[#64439B]/18 bg-white/90 px-3 py-1 text-xs font-semibold text-[#4B3176]">
              {t.detail.notesUpdatedLabel} {cookingNote.updatedAt}
            </span>
          )}
        </div>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-12">
          {/* Note Empty State or Saved Preview */}
          <div className="rounded-2xl border border-[#331D16]/8 bg-white/88 p-5 text-center lg:col-span-4">
            {!cookingNote?.text ? (
              <>
                <EmptyStateIllustration variant="notes" className="mx-auto h-28 w-28" />
                <p className="mt-2 font-display text-base font-semibold text-[#331D16]">
                  {t.detail.notesEmptyTitle}
                </p>
                <p className="mt-1 text-xs text-[#6C4D42]">{t.detail.notesEmptyDesc}</p>
              </>
            ) : (
              <div className="text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64439B]">
                    <NotebookPen className="h-3.5 w-3.5" />
                    <span>{t.detail.notesTitle}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onDeleteNote(recipe.id);
                      setNoteDraft('');
                    }}
                    aria-label="Delete note"
                    className="rounded-full p-1.5 text-[#8E323D] hover:bg-[#FBECEF]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line rounded-xl bg-[#FAF6FF] p-3.5 text-sm leading-relaxed text-[#331D16]">
                  {cookingNote.text}
                </p>
              </div>
            )}
          </div>

          {/* Note Editor & Quick Chips */}
          <div className="space-y-3 lg:col-span-8">
            <div className="flex flex-wrap gap-2">
              {t.detail.notesQuickTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setNoteDraft((prev) => (prev.trim() ? `${prev.trim()} · ${tag}` : tag));
                  }}
                  className="rounded-full border border-[#64439B]/20 bg-white/90 px-3 py-1 text-xs font-semibold text-[#4B3176] hover:bg-[#F4EEFF]"
                >
                  + {tag}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={t.detail.notesPlaceholder}
              className="w-full rounded-2xl border border-[#331D16]/12 bg-white/95 p-4 text-sm text-[#331D16] placeholder-[#6C4D42]/60 focus:border-[#64439B] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  const trimmed = noteDraft.trim();
                  if (!trimmed) {
                    onDeleteNote(recipe.id);
                    return;
                  }
                  soundFX.playNotify();
                  onSaveNote(recipe.id, trimmed);
                  onNotify(t.detail.notesSavedToast);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#331D16] px-5 py-2.5 text-xs font-semibold text-[#FFFDF9] transition-colors hover:bg-[#64439B]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{t.detail.notesSaveBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
