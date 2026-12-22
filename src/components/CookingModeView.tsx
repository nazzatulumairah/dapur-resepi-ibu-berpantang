import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChefHat,
  Circle,
  ListChecks,
  Minus,
  PartyPopper,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Timer,
} from 'lucide-react';
import { RECIPES, type Recipe } from '../data/recipes';
import { getLocalizedRecipe } from '../data/recipesEn';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { useChefMimiVoice } from '../hooks/useSpeech';
import { ChefMimiAvatar } from './ChefMimiAvatar';
import { CuteSticker, SparkleBurst } from './CuteVisuals';
import { soundFX } from '../utils/soundEffects';

interface CookingModeViewProps {
  activeRecipe: Recipe;
  language: Language;
  onChangeRecipe: (recipe: Recipe) => void;
  completedSteps: number[];
  checkedIngredients: string[];
  onToggleIngredient: (recipeId: string, ingredientKey: string) => void;
  completedRecipeIds: string[];
  onMarkRecipeCompleted: (recipeId: string) => void;
  onToggleStepComplete: (recipeId: string, stepIndex: number) => void;
  onResetCookingProgress: (recipeId: string) => void;
  onBackToDetail: (recipe: Recipe) => void;
  onNotify?: (msg: string) => void;
  voiceEnabled: boolean;
}

export const CookingModeView: React.FC<CookingModeViewProps> = ({
  activeRecipe,
  language,
  onChangeRecipe,
  completedSteps,
  checkedIngredients,
  onToggleIngredient,
  completedRecipeIds,
  onMarkRecipeCompleted,
  onToggleStepComplete,
  onResetCookingProgress,
  onBackToDetail,
  onNotify,
  voiceEnabled,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [showIngredientsDrawer, setShowIngredientsDrawer] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  // Functional Cooking Countdown Timer (seconds)
  const suggestedSeconds = Math.max(3, Math.min(45, activeRecipe.totalMinutes)) * 60;
  const [timerInitialSec, setTimerInitialSec] = useState<number>(suggestedSeconds);
  const [timerRemainingSec, setTimerRemainingSec] = useState<number>(suggestedSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  const t = TRANSLATIONS[language];
  const loc = getLocalizedRecipe(activeRecipe, language);

  const {
    voiceState,
    playbackStatus,
    voiceNotice,
    autoplayBlocked,
    isLoadingVoice,
    isPaused,
    isSpeaking,
    unlockAudio,
    playPendingBlockedAudio,
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
    preloadVoice,
  } = useChefMimiVoice({
    voiceEnabled,
    language,
  });

  useEffect(() => {
    setCurrentStepIdx(0);
    setCelebrating(false);
    stopSpeaking();
    const nextSec = Math.max(3, Math.min(45, activeRecipe.totalMinutes)) * 60;
    setTimerRunning(false);
    setTimerInitialSec(nextSec);
    setTimerRemainingSec(nextSec);
  }, [activeRecipe.id, activeRecipe.totalMinutes, stopSpeaking]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          soundFX.playCookingComplete();
          onNotify?.(t.cooking.timerDoneToast);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onNotify, t.cooking.timerDoneToast]);

  const totalSteps = loc.steps.length;
  const currentStepText = loc.steps[currentStepIdx] ?? '';
  const isStepDone = completedSteps.includes(currentStepIdx);
  const completedCount = completedSteps.length;
  const progressPercent = Math.round((completedCount / Math.max(totalSteps, 1)) * 100);
  const allStepsComplete = completedCount === totalSteps && totalSteps > 0;

  useEffect(() => {
    if (allStepsComplete) {
      setCelebrating(true);
      soundFX.playCookingComplete();
      onMarkRecipeCompleted(activeRecipe.id);
    }
  }, [allStepsComplete, activeRecipe.id, onMarkRecipeCompleted]);

  // Preload active step audio so Play starts immediately (English immediately, Malay after 400ms settle to skip rapid clicks)
  useEffect(() => {
    if (!voiceEnabled || !currentStepText || celebrating) return;
    const prefix = language === 'en' ? `Step ${currentStepIdx + 1}.` : `Langkah ${currentStepIdx + 1}.`;
    const fullText = `${prefix} ${currentStepText}`;
    if (language === 'en') {
      preloadVoice(fullText, false);
      return;
    }
    const timer = window.setTimeout(() => {
      preloadVoice(fullText, true);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [voiceEnabled, currentStepIdx, currentStepText, language, celebrating, preloadVoice]);

  // Preload next step gently once the user starts playing the current step (zero wasted quota if never played)
  useEffect(() => {
    if (!voiceEnabled || !isSpeaking || celebrating) return;
    const nextStepText = loc.steps[currentStepIdx + 1];
    if (!nextStepText) return;
    const nextPrefix = language === 'en' ? `Step ${currentStepIdx + 2}.` : `Langkah ${currentStepIdx + 2}.`;
    preloadVoice(`${nextPrefix} ${nextStepText}`, true);
  }, [voiceEnabled, isSpeaking, currentStepIdx, loc.steps, language, celebrating, preloadVoice]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const applyPresetMinutes = (mins: number) => {
    soundFX.playClick();
    const sec = Math.max(60, mins * 60);
    setTimerRunning(false);
    setTimerInitialSec(sec);
    setTimerRemainingSec(sec);
  };

  const adjustTimerMinute = (deltaMin: number) => {
    soundFX.playClick();
    setTimerRemainingSec((prev) => {
      const next = Math.max(0, prev + deltaMin * 60);
      if (!timerRunning) setTimerInitialSec(Math.max(60, next));
      return next;
    });
  };

  const handleToggleCurrentStep = () => {
    const willBeDone = !isStepDone;
    if (willBeDone) {
      soundFX.playStepComplete();
    } else {
      soundFX.playClick();
    }
    onToggleStepComplete(activeRecipe.id, currentStepIdx);
  };

  const handleNext = () => {
    stopSpeaking();
    if (!isStepDone) {
      soundFX.playStepComplete();
      onToggleStepComplete(activeRecipe.id, currentStepIdx);
    } else {
      soundFX.playClick();
    }
    if (currentStepIdx < totalSteps - 1) {
      setCurrentStepIdx((i) => i + 1);
    }
  };

  const handlePrev = () => {
    stopSpeaking();
    soundFX.playClick();
    if (currentStepIdx > 0) {
      setCurrentStepIdx((i) => i - 1);
    }
  };

  const getStepNarration = () => {
    const prefix = language === 'en' ? `Step ${currentStepIdx + 1}.` : `Langkah ${currentStepIdx + 1}.`;
    return `${prefix} ${currentStepText}`;
  };

  const handleReadStep = () => {
    soundFX.playClick();
    unlockAudio();
    if (isSpeaking) {
      pauseSpeaking();
    } else if (isPaused) {
      resumeSpeaking();
    } else {
      void speak(getStepNarration(), true);
    }
  };

  const handleReplayStep = () => {
    soundFX.playClick();
    unlockAudio();
    void speak(getStepNarration(), true);
  };

  return (
    <div className="space-y-6 pb-16 animate-enter">
      {/* Header Controls & Recipe Picker */}
      <div className="editorial-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              soundFX.playNavigate();
              onBackToDetail(activeRecipe);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#331D16]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#331D16] hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.cooking.backToRecipe}</span>
          </button>
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-[#8E5348]">
              {t.cooking.modeLabel}
            </p>
            <h1 className="font-display text-lg font-semibold text-[#331D16] sm:text-xl">
              {loc.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="cooking-recipe-select" className="sr-only">
            Select Recipe
          </label>
          <select
            id="cooking-recipe-select"
            value={activeRecipe.id}
            onChange={(e) => {
              const found = RECIPES.find((r) => r.id === e.target.value);
              if (found) {
                soundFX.playOpenRecipe();
                onChangeRecipe(found);
              }
            }}
            className="max-w-[260px] rounded-full border border-[#331D16]/12 bg-white/95 px-4 py-2 text-xs font-semibold text-[#331D16] focus:border-[#B94E5A] focus:outline-none"
          >
            {RECIPES.map((r) => (
              <option key={r.id} value={r.id}>
                #{r.number.toString().padStart(2, '0')} {getLocalizedRecipe(r, language).title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setShowIngredientsDrawer((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2B6A50]/25 bg-[#EDF7F2] px-4 py-2 text-xs font-semibold text-[#1E533E] hover:bg-[#D5EFE0]"
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>
              {showIngredientsDrawer
                ? t.cooking.closeIngredients
                : t.cooking.checkIngredients}
            </span>
          </button>
        </div>
      </div>

      {/* Progress Bar & Step Selector */}
      <div className="editorial-panel rounded-3xl p-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#331D16]">
          <span className="tabular-nums">
            {t.cooking.progressLabel} {completedCount} / {totalSteps}{' '}
            {t.cooking.stepsDoneOf} ({progressPercent}%)
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setCelebrating(false);
                setCurrentStepIdx(0);
                onResetCookingProgress(activeRecipe.id);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C4D42] hover:text-[#B94E5A]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.cooking.restart}</span>
            </button>
          )}
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#331D16]/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#B94E5A] via-[#D98245] to-[#2B6A50] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Step Navigation Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {loc.steps.map((_, idx) => {
            const done = completedSteps.includes(idx);
            const active = idx === currentStepIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  stopSpeaking();
                  soundFX.playClick();
                  setCurrentStepIdx(idx);
                }}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-all ${
                  active
                    ? 'bg-[#331D16] text-[#FFFDF9] shadow-xs'
                    : done
                      ? 'bg-[#D5EFE0] text-[#1E533E]'
                      : 'border border-[#331D16]/10 bg-white/85 text-[#6C4D42] hover:bg-white'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
                <span>
                  {language === 'en' ? `Step ${idx + 1}` : `Langkah ${idx + 1}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible Interactive Ingredients Quick Drawer */}
      {showIngredientsDrawer && (
        <div className="editorial-panel bg-mint-section rounded-3xl p-5">
          <h2 className="font-display text-lg font-semibold text-[#1E533E]">
            {t.cooking.ingredientsHeading} — {loc.title}
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {loc.ingredientGroups.map((g, gIdx) => (
              <div key={`${g.groupName}-${gIdx}`} className="rounded-2xl border border-[#331D16]/8 bg-white/90 p-4">
                <p className="text-xs font-semibold text-[#B94E5A]">{g.groupName}</p>
                <ul className="mt-2 space-y-1.5 text-sm text-[#331D16]">
                  {g.items.map((item, iIdx) => {
                    const key = `g${gIdx}-${iIdx}`;
                    const checked = checkedIngredients.includes(key);
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            onToggleIngredient(activeRecipe.id, key);
                          }}
                          className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors ${
                            checked
                              ? 'bg-[#EDF7F2] text-[#2B6A50] line-through'
                              : 'hover:bg-[#FAF5EF]'
                          }`}
                        >
                          {checked ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B6A50]" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#C85A64]/65" />
                          )}
                          <span>{item}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Step Card OR Celebration Banner */}
      {celebrating && allStepsComplete ? (
        <section className="editorial-panel bg-mint-section relative overflow-hidden rounded-[2rem] px-6 py-10 text-center sm:px-10">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <CuteSticker emoji="🏆" label={t.cooking.achievementEarned} tone="butter" />
            <CuteSticker emoji="✨" label={t.cooking.microReady} tone="pink" />
          </div>

          <div className="relative mt-2 flex justify-center">
            <SparkleBurst active />
            <ChefMimiAvatar
              state="happy"
              size="lg"
              showWaveBadge
              speechBubble={t.cooking.celebrateBubble}
            />
          </div>

          <h2 className="mt-4 font-display text-3xl font-semibold text-[#1E533E]">
            {t.cooking.congratsTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-base text-[#254538]">
            <strong>{loc.title}</strong> {t.cooking.congratsDesc}
          </p>

          <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-[#2B6A50]/20 bg-white/90 px-4 py-1.5 text-xs font-semibold text-[#1E533E] shadow-xs">
            <Award className="h-4 w-4 text-[#D98245]" />
            <span>
              {completedRecipeIds.length} / 23 {t.cooking.achievementCountLabel}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setCelebrating(false);
                setCurrentStepIdx(0);
                onResetCookingProgress(activeRecipe.id);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#2B6A50] bg-white px-5 py-3 text-sm font-semibold text-[#1E533E] hover:bg-[#EDF7F2]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.cooking.cookAgain}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playNavigate();
                onBackToDetail(activeRecipe);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#331D16] px-6 py-3 text-sm font-semibold text-[#FFFDF9] hover:bg-[#B94E5A]"
            >
              <PartyPopper className="h-4 w-4 text-[#F8E5BE]" />
              <span>{t.cooking.backToDetailBtn}</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="editorial-panel grid items-center gap-8 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-12">
          {/* Active Food Photo + Chef Fazalina Mini Companion */}
          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#331D16]/8 bg-[#FAF4EC] shadow-xs">
              <img
                src={activeRecipe.image}
                alt={loc.title}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div
              className={`space-y-3 rounded-2xl border p-4 transition-colors ${
                isSpeaking || isLoadingVoice
                  ? 'border-[#B96043]/40 bg-[#FAF0E8]'
                  : isPaused
                    ? 'border-[#C8A986]/50 bg-[#FBF4E4]'
                    : 'border-[#5A3E2B]/10 bg-[#F2F6EE]/92'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <ChefMimiAvatar
                  state={isSpeaking ? 'speaking' : isLoadingVoice ? 'processing' : isStepDone ? 'happy' : 'idle'}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#3E5D47]">
                    {t.cooking.voiceGuideTitle}
                  </p>
                  <p className="text-xs text-[#655245]">
                    {isLoadingVoice
                      ? t.cooking.voiceGuideLoading
                      : isSpeaking
                        ? t.cooking.voiceGuideSpeaking
                        : isPaused
                          ? t.cooking.voiceGuidePaused
                          : voiceEnabled
                            ? t.cooking.voiceGuideReady
                            : t.cooking.voiceGuideMuted}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleReadStep}
                  disabled={isLoadingVoice}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isSpeaking
                      ? 'bg-[#B96043] text-white shadow-sm hover:bg-[#9D4E35]'
                      : isPaused
                        ? 'bg-[#3E5D47] text-white shadow-sm hover:bg-[#2F4937]'
                        : 'bg-[#2E231C] text-[#FFFDF9] hover:bg-[#3E5D47]'
                  } disabled:opacity-60`}
                >
                  {isSpeaking ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>{t.cooking.pauseReading}</span>
                    </>
                  ) : isPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>{t.cooking.resumeReading}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>{isLoadingVoice ? t.cooking.voiceGuideLoading : t.cooking.readStep}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplayStep}
                  disabled={isLoadingVoice}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3E5D47]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#3E5D47] transition-colors hover:bg-[#E6EFE7] whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.cooking.replayReading}</span>
                </button>

                {(playbackStatus === 'speaking' || playbackStatus === 'paused' || voiceState === 'speaking') && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      stopSpeaking();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#B96043]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#9D4E35] transition-colors hover:bg-[#F9EAE3] whitespace-nowrap shrink-0"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    <span>{t.cooking.stopReading}</span>
                  </button>
                )}
              </div>

              {voiceNotice && (
                <div className="space-y-2 rounded-xl border border-[#C98A4B]/30 bg-[#FFF5E8] px-3 py-2 text-xs font-medium text-[#7C4716]">
                  <p>{voiceNotice}</p>
                  {autoplayBlocked && (
                    <button
                      type="button"
                      onClick={() => void playPendingBlockedAudio()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#3E5D47] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2F4937]"
                    >
                      <Play className="h-3 w-3" />
                      <span>{language === 'en' ? 'Tap to Play Audio' : 'Tekan untuk Main Suara'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* FEATURE 5: FUNCTIONAL COOKING COUNTDOWN TIMER */}
            <div className="rounded-2xl border border-[#331D16]/8 bg-[#FFFDF8]/92 p-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#8E5348]">
                  <Timer className="h-3.5 w-3.5 text-[#C7436C]" />
                  <span>{t.cooking.timerTitle}</span>
                </p>
                <div className="flex items-center gap-1">
                  {[5, 10, 15, 20].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => applyPresetMinutes(m)}
                      className="rounded-full border border-[#331D16]/10 bg-[#FAF4EC] px-2 py-0.5 text-[10px] font-semibold text-[#331D16] hover:bg-[#FAD8E4]"
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustTimerMinute(-1)}
                    aria-label="Minus 1 minute"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#331D16]/12 bg-white text-[#331D16] hover:bg-[#FAF4EC]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-display text-3xl font-semibold tracking-tight text-[#331D16] tabular-nums">
                    {formatTimer(timerRemainingSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustTimerMinute(1)}
                    aria-label="Plus 1 minute"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#331D16]/12 bg-white text-[#331D16] hover:bg-[#FAF4EC]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      if (timerRemainingSec === 0) {
                        setTimerRemainingSec(timerInitialSec);
                      }
                      setTimerRunning((r) => !r);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors ${
                      timerRunning
                        ? 'bg-[#D98245] hover:bg-[#BD6B33]'
                        : 'bg-[#2B6A50] hover:bg-[#21543F]'
                    }`}
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>{t.cooking.timerPause}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        <span>{t.cooking.timerStart}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setTimerRunning(false);
                      setTimerRemainingSec(timerInitialSec);
                    }}
                    aria-label={t.cooking.timerReset}
                    title={t.cooking.timerReset}
                    className="inline-flex items-center gap-1 rounded-full border border-[#331D16]/12 bg-white px-3 py-2 text-xs font-semibold text-[#6C4D42] hover:bg-[#FAF4EC]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.cooking.timerReset}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Current Step Spotlight */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#B94E5A] tabular-nums">
                  <ChefHat className="h-4 w-4" />
                  <span>
                    {language === 'en' ? 'Step' : 'Langkah'} {currentStepIdx + 1}{' '}
                    {t.cooking.stepOf.toLowerCase()} {totalSteps}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={handleToggleCurrentStep}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isStepDone
                      ? 'bg-[#D5EFE0] text-[#1E533E]'
                      : 'border border-[#331D16]/12 bg-[#FAF4EC] text-[#331D16] hover:bg-white'
                  }`}
                >
                  {isStepDone ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.cooking.stepDone}</span>
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5" />
                      <span>{t.cooking.markDone}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 rounded-2xl border border-[#331D16]/8 bg-[#FAF5EF]/80 p-6 sm:p-8">
                <p className="font-display text-xl font-medium leading-relaxed text-[#331D16] sm:text-2xl">
                  {currentStepText}
                </p>
              </div>
            </div>

            {/* Step Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStepIdx === 0}
                className="inline-flex items-center gap-2 rounded-full border border-[#331D16]/12 bg-white px-5 py-3 text-xs font-semibold text-[#331D16] transition-colors hover:bg-[#FAF4EC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.cooking.prevStep}</span>
              </button>

              {currentStepIdx < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-full bg-[#331D16] px-6 py-3 text-xs font-semibold text-[#FFFDF9] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#B94E5A]"
                >
                  <span>{t.cooking.doneAndNext}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!isStepDone) {
                      onToggleStepComplete(activeRecipe.id, currentStepIdx);
                    } else {
                      setCelebrating(true);
                      soundFX.playCookingComplete();
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2B6A50] px-6 py-3 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#21543F]"
                >
                  <PartyPopper className="h-3.5 w-3.5" />
                  <span>{t.cooking.finishCooking}</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
