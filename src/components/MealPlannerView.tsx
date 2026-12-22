import React, { useMemo, useState } from 'react';
import {
  CalendarHeart,
  Plus,
  RefreshCw,
  Search,
  ShoppingBasket,
  Sparkles,
  Sun,
  Sunrise,
  Moon,
  Trash2,
  X,
} from 'lucide-react';
import { RECIPES, type Recipe } from '../data/recipes';
import { getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { soundFX } from '../utils/soundEffects';
import { CuteSticker } from './CuteVisuals';

export type MealSlotKey = 'breakfast' | 'lunch' | 'dinner';

export type WeeklyMealPlan = Record<string, Record<MealSlotKey, string | null>>;

interface MealPlannerViewProps {
  language: Language;
  mealPlan: WeeklyMealPlan;
  onAssignMeal: (dayIdx: number, slot: MealSlotKey, recipeId: string | null) => void;
  onAutoFillPlan: () => void;
  onClearPlan: () => void;
  onGenerateShoppingFromPlan: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

const DAY_STICKERS = ['🌸', '🌿', '🌼', '🍓', '✨', '🍲', '🍊'];

export const MealPlannerView: React.FC<MealPlannerViewProps> = ({
  language,
  mealPlan,
  onAssignMeal,
  onAutoFillPlan,
  onClearPlan,
  onGenerateShoppingFromPlan,
  onSelectRecipe,
}) => {
  const [pickerTarget, setPickerTarget] = useState<{
    dayIdx: number;
    slot: MealSlotKey;
  } | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  const t = TRANSLATIONS[language];

  const plannedCount = useMemo(() => {
    let count = 0;
    for (let d = 0; d < 7; d++) {
      const dayPlan = mealPlan[String(d)];
      if (!dayPlan) continue;
      if (dayPlan.breakfast) count++;
      if (dayPlan.lunch) count++;
      if (dayPlan.dinner) count++;
    }
    return count;
  }, [mealPlan]);

  const pickerRecipes = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return RECIPES;
    return RECIPES.filter((r) => {
      const loc = getLocalizedRecipe(r, language);
      return (
        loc.title.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        loc.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [pickerSearch, language]);

  const slots: {
    key: MealSlotKey;
    label: string;
    icon: React.ReactNode;
    chipClass: string;
  }[] = [
    {
      key: 'breakfast',
      label: t.planner.slots.breakfast,
      icon: <Sunrise className="h-3.5 w-3.5 text-[#D98245]" />,
      chipClass: 'bg-[#FFF5DF] border-[#E8C27A]/35',
    },
    {
      key: 'lunch',
      label: t.planner.slots.lunch,
      icon: <Sun className="h-3.5 w-3.5 text-[#2B6A50]" />,
      chipClass: 'bg-[#EDF8F2] border-[#2B6A50]/20',
    },
    {
      key: 'dinner',
      label: t.planner.slots.dinner,
      icon: <Moon className="h-3.5 w-3.5 text-[#64439B]" />,
      chipClass: 'bg-[#F4EEFF] border-[#64439B]/20',
    },
  ];

  return (
    <div className="space-y-8 pb-16 animate-enter">
      {/* Header Banner */}
      <section className="editorial-panel rounded-[2rem] bg-gradient-to-r from-[#FFF0E6]/95 via-[#FFFDFB]/95 to-[#FCE6EE]/95 px-6 py-8 sm:px-10">
        <div className="flex flex-wrap items-center gap-2">
          <CuteSticker emoji="📅" label={t.planner.kicker} tone="butter" />
          <CuteSticker
            emoji="🍓"
            label={`${plannedCount} / 21 ${t.planner.mealsCountLabel}`}
            tone="pink"
          />
        </div>

        <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#361E29] sm:text-4xl">
              {t.planner.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C3A48] sm:text-base">
              {t.planner.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundFX.playNotify();
                onAutoFillPlan();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#361E29] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#C7436C]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FCE7A2]" />
              <span>{t.planner.autoFillBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playNavigate();
                onGenerateShoppingFromPlan();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#2B6A50]/25 bg-[#EDF8F2] px-5 py-2.5 text-xs font-semibold text-[#1E533E] transition-colors hover:bg-[#D5EFE0]"
            >
              <ShoppingBasket className="h-3.5 w-3.5" />
              <span>{t.planner.generateShoppingBtn}</span>
            </button>

            {plannedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onClearPlan();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/90 px-4 py-2.5 text-xs font-semibold text-[#6C4D42] hover:bg-[#FBECEF] hover:text-[#8E323D]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.planner.clearAllBtn}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 7-Day Pastel Calendar Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {t.planner.days.map((dayName, dayIdx) => {
          const daySlots = mealPlan[String(dayIdx)] ?? {
            breakfast: null,
            lunch: null,
            dinner: null,
          };

          return (
            <section
              key={dayName}
              className="editorial-panel flex flex-col rounded-[1.75rem] p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between border-b border-[#331D16]/8 pb-3">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF3F7] text-lg shadow-2xs"
                  >
                    {DAY_STICKERS[dayIdx % DAY_STICKERS.length]}
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#361E29]">
                      {dayName}
                    </h2>
                    <p className="text-[11px] font-medium text-[#6C4D59]">
                      {language === 'en' ? `Day ${dayIdx + 1}` : `Hari ${dayIdx + 1}`}
                    </p>
                  </div>
                </div>
                <CalendarHeart className="h-4 w-4 text-[#C7436C]/70" />
              </div>

              <div className="mt-4 space-y-3">
                {slots.map((slot) => {
                  const recipeId = daySlots[slot.key];
                  const recipe = recipeId ? RECIPES.find((r) => r.id === recipeId) : undefined;
                  const loc = recipe ? getLocalizedRecipe(recipe, language) : null;

                  return (
                    <div
                      key={slot.key}
                      className={`rounded-2xl border p-3 transition-colors ${slot.chipClass}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#361E29]">
                          {slot.icon}
                          <span>{slot.label}</span>
                        </span>

                        {recipe ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                soundFX.playClick();
                                setPickerSearch('');
                                setPickerTarget({ dayIdx, slot: slot.key });
                              }}
                              title={t.planner.changeMealBtn}
                              className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#4B3176] hover:bg-white"
                            >
                              <RefreshCw className="h-2.5 w-2.5" />
                              <span>{t.planner.changeMealBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                soundFX.playClick();
                                onAssignMeal(dayIdx, slot.key, null);
                              }}
                              aria-label="Remove meal"
                              className="rounded-full bg-white/90 p-1 text-[#8E323D] hover:bg-[#FBECEF]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playClick();
                              setPickerSearch('');
                              setPickerTarget({ dayIdx, slot: slot.key });
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#C7436C] shadow-2xs hover:bg-[#C7436C] hover:text-white"
                          >
                            <Plus className="h-3 w-3" />
                            <span>{t.planner.addMealBtn}</span>
                          </button>
                        )}
                      </div>

                      {recipe && loc && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playOpenRecipe();
                            onSelectRecipe(recipe);
                          }}
                          className="mt-2.5 flex w-full items-center gap-3 rounded-xl bg-white/92 p-2 text-left transition-transform hover:-translate-y-0.5"
                        >
                          <img
                            src={recipe.image}
                            alt={loc.title}
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-xs font-semibold text-[#361E29] truncate sm:text-sm">
                              {loc.title}
                            </p>
                            <p className="text-[11px] text-[#6C4D59] tabular-nums">
                              {loc.categoryLabel} · {recipe.totalMinutes} {t.collection.minShort}
                            </p>
                          </div>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Recipe Picker Modal */}
      {pickerTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#361E29]/45 p-4 backdrop-blur-xs"
        >
          <div className="editorial-panel flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] bg-[#FFFDFB]">
            <div className="flex items-start justify-between gap-3 border-b border-[#331D16]/8 px-6 py-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#361E29]">
                  {t.planner.pickRecipeTitle}
                </h3>
                <p className="text-xs text-[#6C4D59]">
                  {t.planner.days[pickerTarget.dayIdx]} · {t.planner.slots[pickerTarget.slot]} —{' '}
                  {t.planner.pickRecipeSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                aria-label="Close"
                className="rounded-full border border-[#331D16]/10 bg-white p-2 text-[#6C4D42] hover:bg-[#FAF4EC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-[#331D16]/8 px-6 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C4D59]" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder={t.planner.searchRecipesPlaceholder}
                  className="w-full rounded-full border border-[#331D16]/12 bg-[#FAF4EC]/60 py-2 pl-10 pr-4 text-sm text-[#361E29] focus:border-[#C7436C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-5">
              {pickerRecipes.map((rec) => {
                const loc = getLocalizedRecipe(rec, language);
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => {
                      soundFX.playNotify();
                      onAssignMeal(pickerTarget.dayIdx, pickerTarget.slot, rec.id);
                      setPickerTarget(null);
                    }}
                    className="flex w-full items-center gap-3.5 rounded-2xl border border-[#331D16]/8 bg-white p-2.5 text-left transition-all hover:border-[#C7436C]/45 hover:bg-[#FFF5F8]"
                  >
                    <img
                      src={rec.image}
                      alt={loc.title}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-[#8E5348]">
                        #{rec.number.toString().padStart(2, '0')} · {loc.categoryLabel}
                      </p>
                      <p className="font-display text-sm font-semibold text-[#361E29] truncate">
                        {loc.title}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#FFF0F5] px-3 py-1 text-xs font-semibold text-[#C7436C]">
                      {t.planner.addMealBtn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
