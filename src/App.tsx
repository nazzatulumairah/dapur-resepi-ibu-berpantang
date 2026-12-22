import { useEffect, useState } from 'react';
import { RECIPES, type Recipe, type RecipeCategory } from './data/recipes';
import { getLocalizedRecipe } from './data/recipesEn';
import { TRANSLATIONS, type Language } from './i18n/translations';
import { Navbar, type ActiveTab } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { RecipeCollectionView } from './components/RecipeCollectionView';
import {
  RecipeDetailView,
  type RecipeNoteEntry,
} from './components/RecipeDetailView';
import { CookingModeView } from './components/CookingModeView';
import {
  MealPlannerView,
  type MealSlotKey,
  type WeeklyMealPlan,
} from './components/MealPlannerView';
import {
  ShoppingListView,
  type CustomShoppingItem,
} from './components/ShoppingListView';
import {
  ChefMimiAssistant,
  type ChatMessage,
} from './components/ChefMimiAssistant';
import { ChefMimiAvatar } from './components/ChefMimiAvatar';
import { FlyingKitchenFriends } from './components/FlyingKitchenFriends';
import {
  AnimatedKitchenBackdrop,
  type BackdropPage,
} from './components/AnimatedKitchenBackdrop';
import { PantangLearning3D } from './components/PantangLearning3D';
import { soundFX } from './utils/soundEffects';
import { ambientMusic } from './utils/ambientMusic';

const STORAGE_KEYS = {
  favourites: 'dapur_ibu_favourites_v1',
  ingredients: 'dapur_ibu_ingredients_v1',
  cookingSteps: 'dapur_ibu_cooking_steps_v1',
  achievements: 'dapur_ibu_achievements_v1',
  notes: 'dapur_ibu_notes_v1',
  mealPlan: 'dapur_ibu_meal_planner_v1',
  shopRecipes: 'dapur_ibu_shop_recipes_v1',
  shopChecked: 'dapur_ibu_shop_checked_v1',
  shopCustom: 'dapur_ibu_shop_custom_v1',
  sfxEnabled: 'dapur_ibu_sfx_v1',
  voiceEnabled: 'dapur_ibu_voice_v2',
  bgmEnabled: 'dapur_ibu_bgm_v1',
  bgmVolume: 'dapur_ibu_bgm_volume_v1',
  language: 'dapur_ibu_language_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    readStorage<Language>(STORAGE_KEYS.language, 'ms')
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory>('Semua');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [cookingRecipe, setCookingRecipe] = useState<Recipe>(RECIPES[0]);
  const [assistantContextRecipe, setAssistantContextRecipe] = useState<Recipe | null>(null);
  const [pendingAssistantPrompt, setPendingAssistantPrompt] = useState<string | null>(null);
  const [autoStartVoice, setAutoStartVoice] = useState(false);

  const [favourites, setFavourites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favourites, [])
  );
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, string[]>>(() =>
    readStorage<Record<string, string[]>>(STORAGE_KEYS.ingredients, {})
  );
  const [cookingProgress, setCookingProgress] = useState<Record<string, number[]>>(() =>
    readStorage<Record<string, number[]>>(STORAGE_KEYS.cookingSteps, {})
  );
  const [completedRecipeIds, setCompletedRecipeIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.achievements, [])
  );
  const [recipeNotes, setRecipeNotes] = useState<Record<string, RecipeNoteEntry>>(() =>
    readStorage<Record<string, RecipeNoteEntry>>(STORAGE_KEYS.notes, {})
  );
  const [mealPlan, setMealPlan] = useState<WeeklyMealPlan>(() =>
    readStorage<WeeklyMealPlan>(STORAGE_KEYS.mealPlan, {})
  );
  const [shopSelectedRecipeIds, setShopSelectedRecipeIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.shopRecipes, [])
  );
  const [shopCheckedKeys, setShopCheckedKeys] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.shopChecked, [])
  );
  const [shopCustomItems, setShopCustomItems] = useState<CustomShoppingItem[]>(() =>
    readStorage<CustomShoppingItem[]>(STORAGE_KEYS.shopCustom, [])
  );
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.sfxEnabled, true)
  );
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.voiceEnabled, true)
  );
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.bgmEnabled, true)
  );
  const [bgmVolume, setBgmVolume] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.bgmVolume, 65)
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = TRANSLATIONS[language];

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'chef-welcome',
      role: 'assistant',
      text: TRANSLATIONS[readStorage<Language>(STORAGE_KEYS.language, 'ms')].assistant
        .welcomeMessage,
      mood: 'greeting',
    },
  ]);

  useEffect(() => {
    soundFX.setEnabled(sfxEnabled);
    try {
      localStorage.setItem(STORAGE_KEYS.sfxEnabled, JSON.stringify(sfxEnabled));
    } catch {
      // ignore
    }
  }, [sfxEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.voiceEnabled, JSON.stringify(voiceEnabled));
    } catch {
      // ignore
    }
  }, [voiceEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bgmEnabled, JSON.stringify(bgmEnabled));
    } catch {
      // ignore
    }
    if (!bgmEnabled) {
      ambientMusic.setEnabled(false);
    }
  }, [bgmEnabled]);

  useEffect(() => {
    ambientMusic.setVolume(bgmVolume);
    try {
      localStorage.setItem(STORAGE_KEYS.bgmVolume, JSON.stringify(bgmVolume));
    } catch {
      // ignore
    }
  }, [bgmVolume]);

  useEffect(() => {
    if (!bgmEnabled) return;
    const unlockAndPlay = () => {
      ambientMusic.setVolume(bgmVolume);
      ambientMusic.setEnabled(true);
    };
    window.addEventListener('pointerdown', unlockAndPlay, { once: true });
    window.addEventListener('keydown', unlockAndPlay, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAndPlay);
      window.removeEventListener('keydown', unlockAndPlay);
    };
  }, [bgmEnabled, bgmVolume]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favourites, JSON.stringify(favourites));
    } catch {
      // ignore
    }
  }, [favourites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ingredients, JSON.stringify(checkedIngredients));
    } catch {
      // ignore
    }
  }, [checkedIngredients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cookingSteps, JSON.stringify(cookingProgress));
    } catch {
      // ignore
    }
  }, [cookingProgress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.achievements, JSON.stringify(completedRecipeIds));
    } catch {
      // ignore
    }
  }, [completedRecipeIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(recipeNotes));
    } catch {
      // ignore
    }
  }, [recipeNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.mealPlan, JSON.stringify(mealPlan));
    } catch {
      // ignore
    }
  }, [mealPlan]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shopRecipes, JSON.stringify(shopSelectedRecipeIds));
    } catch {
      // ignore
    }
  }, [shopSelectedRecipeIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shopChecked, JSON.stringify(shopCheckedKeys));
    } catch {
      // ignore
    }
  }, [shopCheckedKeys]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shopCustom, JSON.stringify(shopCustomItems));
    } catch {
      // ignore
    }
  }, [shopCustomItems]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleLanguageChange = (nextLang: Language) => {
    if (nextLang === language) return;
    setLanguage(nextLang);
    setChatMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'chef-welcome') {
        return [
          {
            ...prev[0],
            text: TRANSLATIONS[nextLang].assistant.welcomeMessage,
          },
        ];
      }
      return prev;
    });
    showToast(TRANSLATIONS[nextLang].toasts.langChanged);
  };

  const handleNavigate = (tab: ActiveTab) => {
    setSelectedRecipe(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreRecipes = (category?: RecipeCategory) => {
    setSelectedRecipe(null);
    setSelectedCategory(category ?? 'Semua');
    setActiveTab('recipes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setCookingRecipe(recipe);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const exists = prev.includes(id);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleToggleIngredient = (recipeId: string, key: string) => {
    setCheckedIngredients((prev) => {
      const current = prev[recipeId] ?? [];
      const next = current.includes(key)
        ? current.filter((x) => x !== key)
        : [...current, key];
      return { ...prev, [recipeId]: next };
    });
  };

  const handleResetIngredients = (recipeId: string) => {
    setCheckedIngredients((prev) => ({ ...prev, [recipeId]: [] }));
  };

  const handleToggleStepComplete = (recipeId: string, stepIndex: number) => {
    setCookingProgress((prev) => {
      const current = prev[recipeId] ?? [];
      const next = current.includes(stepIndex)
        ? current.filter((x) => x !== stepIndex)
        : [...current, stepIndex];
      return { ...prev, [recipeId]: next };
    });
  };

  const handleResetCookingProgress = (recipeId: string) => {
    setCookingProgress((prev) => ({ ...prev, [recipeId]: [] }));
  };

  const handleMarkRecipeCompleted = (recipeId: string) => {
    setCompletedRecipeIds((prev) => (prev.includes(recipeId) ? prev : [...prev, recipeId]));
  };

  const handleSaveRecipeNote = (recipeId: string, text: string) => {
    const formattedDate = new Date().toLocaleDateString(
      language === 'en' ? 'en-MY' : 'ms-MY',
      { day: 'numeric', month: 'short', year: 'numeric' }
    );
    setRecipeNotes((prev) => ({
      ...prev,
      [recipeId]: { text, updatedAt: formattedDate },
    }));
  };

  const handleDeleteRecipeNote = (recipeId: string) => {
    setRecipeNotes((prev) => {
      const next = { ...prev };
      delete next[recipeId];
      return next;
    });
  };

  const handleAssignMeal = (dayIdx: number, slot: MealSlotKey, recipeId: string | null) => {
    setMealPlan((prev) => {
      const key = String(dayIdx);
      const current = prev[key] ?? { breakfast: null, lunch: null, dinner: null };
      return {
        ...prev,
        [key]: {
          ...current,
          [slot]: recipeId,
        },
      };
    });
  };

  const handleAutoFillPlan = () => {
    const breakfastPool = RECIPES.filter(
      (r) => r.category === 'Sarapan & Kuih' || r.category === 'Ulam & Kerabu'
    );
    const lunchPool = RECIPES.filter(
      (r) =>
        r.category === 'Hidangan Ikan' ||
        r.category === 'Sup & Berkuah' ||
        r.category === 'Ulam & Kerabu'
    );
    const dinnerPool = RECIPES.filter(
      (r) =>
        r.category === 'Hidangan Ayam' ||
        r.category === 'Daging & Bakar' ||
        r.category === 'Hidangan Ikan'
    );

    const nextPlan: WeeklyMealPlan = {};
    for (let d = 0; d < 7; d++) {
      nextPlan[String(d)] = {
        breakfast: breakfastPool[d % breakfastPool.length]?.id ?? RECIPES[0].id,
        lunch: lunchPool[(d * 2) % lunchPool.length]?.id ?? RECIPES[1].id,
        dinner: dinnerPool[(d * 2 + 1) % dinnerPool.length]?.id ?? RECIPES[6].id,
      };
    }
    setMealPlan(nextPlan);
    showToast(t.planner.autoFillToast);
  };

  const handleAddRecipeToPlanner = (recipe: Recipe) => {
    let placed = false;
    setMealPlan((prev) => {
      const next = { ...prev };
      const slotsOrder: MealSlotKey[] = ['lunch', 'dinner', 'breakfast'];
      for (let d = 0; d < 7 && !placed; d++) {
        const key = String(d);
        const day = next[key] ?? { breakfast: null, lunch: null, dinner: null };
        for (const s of slotsOrder) {
          if (!day[s]) {
            next[key] = { ...day, [s]: recipe.id };
            placed = true;
            break;
          }
        }
      }
      if (!placed) {
        const day0 = next['0'] ?? { breakfast: null, lunch: null, dinner: null };
        next['0'] = { ...day0, lunch: recipe.id };
      }
      return next;
    });
    setSelectedRecipe(null);
    setActiveTab('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadShoppingFromPlanner = () => {
    const ids = new Set<string>();
    for (let d = 0; d < 7; d++) {
      const day = mealPlan[String(d)];
      if (!day) continue;
      if (day.breakfast) ids.add(day.breakfast);
      if (day.lunch) ids.add(day.lunch);
      if (day.dinner) ids.add(day.dinner);
    }
    if (ids.size === 0) {
      showToast(t.shopping.emptyDesc);
      return;
    }
    setShopSelectedRecipeIds(Array.from(ids));
    showToast(t.shopping.fromPlannerToast);
  };

  const handleStartCookingMode = (recipe: Recipe) => {
    setCookingRecipe(recipe);
    setSelectedRecipe(null);
    setActiveTab('cooking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAssistant = (
    presetPrompt?: string,
    contextRecipe?: Recipe | null,
    shouldAutoVoice = false
  ) => {
    if (contextRecipe !== undefined) {
      setAssistantContextRecipe(contextRecipe);
    }
    if (presetPrompt) {
      setPendingAssistantPrompt(presetPrompt);
    }
    if (shouldAutoVoice) {
      setAutoStartVoice(true);
    }
    setSelectedRecipe(null);
    setActiveTab('assistant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backdropPage: BackdropPage = selectedRecipe ? 'detail' : activeTab;

  const pageBgClass = `bg-page-${backdropPage}`;

  return (
    <div
      className={`${pageBgClass} isolate relative min-h-screen flex flex-col text-[#331D16] transition-colors duration-500`}
    >
      <AnimatedKitchenBackdrop page={backdropPage} />
      <FlyingKitchenFriends language={language} onNotify={showToast} />
      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        favouritesCount={favourites.length}
        sfxEnabled={sfxEnabled}
        onToggleSfx={() => {
          const next = !sfxEnabled;
          setSfxEnabled(next);
          soundFX.setEnabled(next);
          if (next) soundFX.playNotify();
          showToast(next ? t.toasts.sfxOn : t.toasts.sfxOff);
        }}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => {
          const next = !voiceEnabled;
          setVoiceEnabled(next);
          showToast(next ? t.toasts.voiceOn : t.toasts.voiceOff);
        }}
        bgmEnabled={bgmEnabled}
        onToggleBgm={() => {
          const next = !bgmEnabled;
          if (next && bgmVolume === 0) {
            setBgmVolume(65);
            ambientMusic.setVolume(65);
          }
          setBgmEnabled(next);
          ambientMusic.setEnabled(next);
          showToast(next ? t.toasts.bgmOn : t.toasts.bgmOff);
        }}
        bgmVolume={bgmVolume}
        onChangeBgmVolume={(nextVol) => {
          const clamped = Math.max(0, Math.min(100, Math.round(nextVol)));
          setBgmVolume(clamped);
          ambientMusic.setVolume(clamped);
          if (clamped > 0 && !bgmEnabled) {
            setBgmEnabled(true);
            ambientMusic.setEnabled(true);
          } else if (clamped > 0 && bgmEnabled && !ambientMusic.isPlaying()) {
            ambientMusic.setEnabled(true);
          }
        }}
        language={language}
        onChangeLanguage={handleLanguageChange}
      />

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {selectedRecipe ? (
          <RecipeDetailView
            recipe={selectedRecipe}
            language={language}
            isFavourite={favourites.includes(selectedRecipe.id)}
            checkedIngredients={checkedIngredients[selectedRecipe.id] ?? []}
            cookingNote={recipeNotes[selectedRecipe.id]}
            onSaveNote={handleSaveRecipeNote}
            onDeleteNote={handleDeleteRecipeNote}
            onAddToPlanner={handleAddRecipeToPlanner}
            onAddToShopping={(rec) => {
              setShopSelectedRecipeIds((prev) =>
                prev.includes(rec.id) ? prev : [...prev, rec.id]
              );
              showToast(t.detail.addedShoppingToast);
            }}
            onToggleIngredient={handleToggleIngredient}
            onResetIngredients={handleResetIngredients}
            onToggleFavourite={handleToggleFavourite}
            onBack={() => setSelectedRecipe(null)}
            onStartCookingMode={handleStartCookingMode}
            onAskChefFazalina={(rec) => {
              const title = getLocalizedRecipe(rec, language).title;
              const prompt =
                language === 'en'
                  ? `Chef Fazalina, can you explain ${title} and its preparation tips?`
                  : `Chef Fazalina, boleh terangkan tentang resepi ${title} dan tip penyediaannya?`;
              handleOpenAssistant(prompt, rec, false);
            }}
            onNotify={showToast}
          />
        ) : activeTab === 'home' ? (
          <HeroSection
            language={language}
            favourites={favourites}
            onToggleFavourite={handleToggleFavourite}
            onStartCookingMode={handleStartCookingMode}
            onExploreRecipes={handleExploreRecipes}
            onOpenAssistant={(prompt, startVoice) =>
              handleOpenAssistant(prompt, null, Boolean(startVoice))
            }
            onSelectRecipe={handleSelectRecipe}
            onNotify={showToast}
          />
        ) : activeTab === 'recipes' || activeTab === 'categories' || activeTab === 'favourites' ? (
          <RecipeCollectionView
            mode={activeTab}
            language={language}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            favourites={favourites}
            completedRecipeIds={completedRecipeIds}
            onToggleFavourite={handleToggleFavourite}
            onSelectRecipe={handleSelectRecipe}
            onGoExploreAll={() => handleExploreRecipes('Semua')}
          />
        ) : activeTab === 'cooking' ? (
          <CookingModeView
            activeRecipe={cookingRecipe}
            language={language}
            onChangeRecipe={(rec) => setCookingRecipe(rec)}
            completedSteps={cookingProgress[cookingRecipe.id] ?? []}
            checkedIngredients={checkedIngredients[cookingRecipe.id] ?? []}
            onToggleIngredient={handleToggleIngredient}
            completedRecipeIds={completedRecipeIds}
            onMarkRecipeCompleted={handleMarkRecipeCompleted}
            onToggleStepComplete={handleToggleStepComplete}
            onResetCookingProgress={handleResetCookingProgress}
            onBackToDetail={(rec) => handleSelectRecipe(rec)}
            onNotify={showToast}
            voiceEnabled={voiceEnabled}
          />
        ) : activeTab === 'planner' ? (
          <MealPlannerView
            language={language}
            mealPlan={mealPlan}
            onAssignMeal={handleAssignMeal}
            onAutoFillPlan={handleAutoFillPlan}
            onClearPlan={() => {
              setMealPlan({});
              showToast(t.planner.clearedToast);
            }}
            onGenerateShoppingFromPlan={() => {
              handleLoadShoppingFromPlanner();
              setActiveTab('shopping');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectRecipe={handleSelectRecipe}
          />
        ) : activeTab === 'shopping' ? (
          <ShoppingListView
            language={language}
            selectedRecipeIds={shopSelectedRecipeIds}
            onToggleRecipeSelection={(recId) =>
              setShopSelectedRecipeIds((prev) =>
                prev.includes(recId) ? prev.filter((x) => x !== recId) : [...prev, recId]
              )
            }
            checkedKeys={shopCheckedKeys}
            onToggleItemChecked={(key) =>
              setShopCheckedKeys((prev) =>
                prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
              )
            }
            customItems={shopCustomItems}
            onAddCustomItem={(label) =>
              setShopCustomItems((prev) => [
                ...prev,
                { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label },
              ])
            }
            onRemoveCustomItem={(id) =>
              setShopCustomItems((prev) => prev.filter((x) => x.id !== id))
            }
            onLoadFromPlanner={handleLoadShoppingFromPlanner}
            onClearChecked={() => {
              setShopCheckedKeys([]);
              setShopCustomItems((prev) =>
                prev.filter((item) => !shopCheckedKeys.includes(`custom:${item.id}`))
              );
            }}
            onClearAll={() => {
              setShopSelectedRecipeIds([]);
              setShopCheckedKeys([]);
              setShopCustomItems([]);
            }}
            onOpenPlanner={() => handleNavigate('planner')}
            onNotify={showToast}
          />
        ) : activeTab === 'learning' ? (
          <PantangLearning3D
            language={language}
            onSelectRecipe={handleSelectRecipe}
          />
        ) : (
          <ChefMimiAssistant
            language={language}
            messages={chatMessages}
            onMessagesChange={setChatMessages}
            initialPrompt={pendingAssistantPrompt}
            onClearInitialPrompt={() => setPendingAssistantPrompt(null)}
            autoStartVoice={autoStartVoice}
            onClearAutoStartVoice={() => setAutoStartVoice(false)}
            activeRecipeContext={assistantContextRecipe}
            onSelectRecipe={handleSelectRecipe}
            voiceEnabled={voiceEnabled}
            onToggleVoice={() => setVoiceEnabled((v) => !v)}
          />
        )}
      </main>

      {/* Floating Chef Fazalina Quick Button */}
      {activeTab !== 'assistant' && (
        <button
          type="button"
          onClick={() => {
            soundFX.playEmojiSound('👩‍🍳');
            handleOpenAssistant(undefined, selectedRecipe, false);
          }}
          aria-label={t.floating.title}
          className="no-print group fixed bottom-5 right-5 z-30 flex items-center gap-3 rounded-full border border-[#331D16]/12 bg-[#FFFDFB]/92 p-1.5 pr-4 shadow-[0_14px_34px_-10px_rgba(51,29,22,0.22)] backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl"
        >
          <ChefMimiAvatar state="idle" size="sm" />
          <div className="text-left">
            <p className="font-display text-xs font-semibold text-[#331D16] sm:text-sm">
              {t.floating.title}
            </p>
            <p className="text-[11px] font-medium text-[#6C4D42]">{t.floating.subtitle}</p>
          </div>
        </button>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#331D16] px-5 py-2.5 text-xs font-semibold text-[#FFFDF9] shadow-xl"
        >
          {toastMessage}
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-10 mt-auto border-t border-[#331D16]/8 bg-[#FFFDF9]/90 px-4 py-6 text-center backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="font-display text-sm font-semibold text-[#331D16]">{t.brandName}</p>
            <p className="mt-0.5 text-xs text-[#6C4D42]">
              {t.footer.developerPrefix}{' '}
              <span className="font-bold tracking-wide text-[#C7436C]">
                {t.footer.developerName}
              </span>
            </p>
          </div>
          <p className="text-xs text-[#6C4D42]">{t.footer.credit}</p>
          <div className="flex items-center gap-5 text-xs font-semibold text-[#6C4D42]">
            <button
              type="button"
              onClick={() => handleNavigate('recipes')}
              className="hover:text-[#331D16]"
            >
              {t.footer.allRecipes}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('assistant')}
              className="hover:text-[#331D16]"
            >
              {t.footer.chefLabel}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
