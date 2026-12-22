import React, { useMemo, useState } from 'react';
import {
  CalendarHeart,
  CheckCircle2,
  Circle,
  Copy,
  Plus,
  ShoppingBasket,
  Trash2,
} from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { soundFX } from '../utils/soundEffects';
import { CuteSticker, EmptyStateIllustration } from './CuteVisuals';

export interface CustomShoppingItem {
  id: string;
  label: string;
}

interface ShoppingListViewProps {
  language: Language;
  selectedRecipeIds: string[];
  onToggleRecipeSelection: (recipeId: string) => void;
  checkedKeys: string[];
  onToggleItemChecked: (itemKey: string) => void;
  customItems: CustomShoppingItem[];
  onAddCustomItem: (label: string) => void;
  onRemoveCustomItem: (id: string) => void;
  onLoadFromPlanner: () => void;
  onClearChecked: () => void;
  onClearAll: () => void;
  onOpenPlanner: () => void;
  onNotify: (msg: string) => void;
}

interface AggregatedItem {
  key: string;
  label: string;
  sources: string[];
  customId?: string;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  language,
  selectedRecipeIds,
  onToggleRecipeSelection,
  checkedKeys,
  onToggleItemChecked,
  customItems,
  onAddCustomItem,
  onRemoveCustomItem,
  onLoadFromPlanner,
  onClearChecked,
  onClearAll,
  onOpenPlanner,
  onNotify,
}) => {
  const [customDraft, setCustomDraft] = useState('');
  const t = TRANSLATIONS[language];

  const aggregatedItems = useMemo(() => {
    const map = new Map<string, AggregatedItem>();

    selectedRecipeIds.forEach((recipeId) => {
      const recipe = RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return;
      const loc = getLocalizedRecipe(recipe, language);

      loc.ingredientGroups.forEach((group) => {
        group.items.forEach((raw) => {
          const clean = raw.trim();
          if (!clean) return;
          const normKey = `ing:${clean.toLowerCase()}`;
          const existing = map.get(normKey);
          if (existing) {
            if (!existing.sources.includes(loc.title)) {
              existing.sources.push(loc.title);
            }
          } else {
            map.set(normKey, {
              key: normKey,
              label: clean,
              sources: [loc.title],
            });
          }
        });
      });
    });

    customItems.forEach((item) => {
      map.set(`custom:${item.id}`, {
        key: `custom:${item.id}`,
        label: item.label,
        sources: [t.shopping.customCategory],
        customId: item.id,
      });
    });

    return Array.from(map.values());
  }, [selectedRecipeIds, customItems, language, t.shopping.customCategory]);

  const checkedCount = aggregatedItems.filter((i) => checkedKeys.includes(i.key)).length;

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customDraft.trim();
    if (!trimmed) return;
    soundFX.playNotify();
    onAddCustomItem(trimmed);
    setCustomDraft('');
  };

  const handleCopyList = async () => {
    soundFX.playClick();
    if (aggregatedItems.length === 0) return;
    const text = aggregatedItems
      .map((item) => {
        const mark = checkedKeys.includes(item.key) ? '[✓]' : '[ ]';
        return `${mark} ${item.label}`;
      })
      .join('\n');
    try {
      await navigator.clipboard.writeText(`${t.shopping.title} (${t.brandName})\n\n${text}`);
      soundFX.playNotify();
      onNotify(t.shopping.copiedToast);
    } catch {
      onNotify(t.detail.copyFailToast);
    }
  };

  return (
    <div className="space-y-8 pb-16 animate-enter">
      {/* Header Banner */}
      <section className="editorial-panel rounded-[2rem] bg-gradient-to-r from-[#E4F7F3]/95 via-[#FFFDFB]/95 to-[#EBF5FF]/95 px-6 py-8 sm:px-10">
        <div className="flex flex-wrap items-center gap-2">
          <CuteSticker emoji="🛒" label={t.shopping.kicker} tone="mint" />
          {aggregatedItems.length > 0 && (
            <CuteSticker
              emoji="🥕"
              label={`${checkedCount} ${t.shopping.checkedSummary} ${aggregatedItems.length}`}
              tone="butter"
            />
          )}
        </div>

        <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#361E29] sm:text-4xl">
              {t.shopping.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C3A48] sm:text-base">
              {t.shopping.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundFX.playNotify();
                onLoadFromPlanner();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#1F6B4E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#17513B]"
            >
              <CalendarHeart className="h-3.5 w-3.5" />
              <span>{t.shopping.fromPlannerBtn}</span>
            </button>

            {aggregatedItems.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleCopyList}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#361E29] hover:bg-white"
                >
                  <Copy className="h-3.5 w-3.5 text-[#2B6A50]" />
                  <span>{t.shopping.copyListBtn}</span>
                </button>
                {checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onClearChecked();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#6C4D42] hover:bg-white"
                  >
                    <span>{t.shopping.clearCheckedBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onClearAll();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#B94E5A]/25 bg-[#FBECEF] px-4 py-2.5 text-xs font-semibold text-[#8E323D] hover:bg-[#F5D6DD]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.shopping.clearAllBtn}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main Split Workspace */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Recipe Selector */}
        <section className="editorial-panel rounded-[2rem] p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold text-[#361E29]">
            {t.shopping.selectRecipesTitle}
          </h2>
          <p className="mt-1 text-xs text-[#6C4D59]">{t.shopping.selectRecipesSubtitle}</p>

          <div className="mt-4 max-h-[540px] space-y-2 overflow-y-auto pr-1">
            {RECIPES.map((rec) => {
              const loc = getLocalizedRecipe(rec, language);
              const isSelected = selectedRecipeIds.includes(rec.id);
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onToggleRecipeSelection(rec.id);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#1F6B4E]/45 bg-[#EDF8F2]'
                      : 'border-[#331D16]/8 bg-white/88 hover:bg-white'
                  }`}
                >
                  <img
                    src={rec.image}
                    alt={loc.title}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-[#6C4D59]">
                      #{rec.number.toString().padStart(2, '0')} · {loc.categoryLabel}
                    </p>
                    <p className="font-display text-sm font-semibold text-[#361E29] truncate">
                      {loc.title}
                    </p>
                  </div>
                  {isSelected ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1F6B4E]" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-[#6C4D59]/35" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Auto-Generated Checklist + Custom Item Composer */}
        <section className="editorial-panel rounded-[2rem] p-5 sm:p-6 lg:col-span-7">
          <form onSubmit={handleAddCustom} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              placeholder={t.shopping.addCustomPlaceholder}
              className="flex-1 min-w-[200px] rounded-full border border-[#331D16]/12 bg-white px-4 py-2.5 text-sm text-[#361E29] placeholder-[#6C4D59]/60 focus:border-[#1F6B4E] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#361E29] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F6B4E]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.shopping.addCustomBtn}</span>
            </button>
          </form>

          {aggregatedItems.length === 0 ? (
            <div className="mt-8 py-8 text-center">
              <EmptyStateIllustration variant="shopping" />
              <h3 className="mt-3 font-display text-2xl font-semibold text-[#361E29]">
                {t.shopping.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5C3A48]">
                {t.shopping.emptyDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundFX.playNavigate();
                  onOpenPlanner();
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#361E29] px-6 py-3 text-xs font-semibold text-white hover:bg-[#C7436C]"
              >
                <ShoppingBasket className="h-4 w-4 text-[#FCE7A2]" />
                <span>{t.shopping.emptyCtaPlanner}</span>
              </button>
            </div>
          ) : (
            <ul className="mt-5 space-y-2">
              {aggregatedItems.map((item) => {
                const isChecked = checkedKeys.includes(item.key);
                return (
                  <li
                    key={item.key}
                    className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                      isChecked
                        ? 'border-[#1F6B4E]/25 bg-[#EDF8F2]/80'
                        : 'border-[#331D16]/8 bg-white/92 hover:bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        onToggleItemChecked(item.key);
                      }}
                      className="flex flex-1 items-start gap-3 text-left"
                    >
                      {isChecked ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6B4E]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#C7436C]/70" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            isChecked ? 'text-[#2B6A50] line-through' : 'text-[#361E29]'
                          }`}
                        >
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6C4D59]">
                          {t.shopping.forRecipePrefix} {item.sources.join(', ')}
                        </p>
                      </div>
                    </button>

                    {item.customId && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          onRemoveCustomItem(item.customId!);
                        }}
                        aria-label="Remove item"
                        className="rounded-full p-1.5 text-[#8E323D] hover:bg-[#FBECEF]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
