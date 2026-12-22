import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  BookOpen,
  HeartPulse,
  Leaf,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Utensils,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { RECIPES, type Recipe } from '../data/recipes';
import { getLocalizedRecipe } from '../data/recipesEn';
import type { Language } from '../i18n/translations';
import { soundFX } from '../utils/soundEffects';
import {
  BODY_ITEMS,
  HERB_ITEMS,
  NUTRITION_ITEMS,
  type HerbId,
  type LearningItem,
  type LearningModuleId,
} from './learning3d/learningData';
import {
  buildHerbScene,
  buildNutritionPlateScene,
  buildPostpartumBodyScene,
  type SceneBuildResult,
} from './learning3d/sceneBuilders';

interface PantangLearning3DProps {
  language: Language;
  onSelectRecipe: (recipe: Recipe) => void;
}

const DEFAULT_CAMERA: Record<LearningModuleId, { pos: [number, number, number]; target: [number, number, number]; min: number; max: number }> = {
  nutrition: { pos: [0.0, 4.15, 4.4], target: [0.0, 0.18, 0.05], min: 2.6, max: 8.5 },
  body: { pos: [0.0, 0.55, 5.6], target: [0.0, 0.2, 0.0], min: 3.4, max: 9.5 },
  herbs: { pos: [0.2, 2.05, 4.35], target: [0.0, 0.55, 0.0], min: 2.3, max: 7.5 },
};

const SCENE_BG_COLORS: Record<LearningModuleId, number> = {
  nutrition: 0xfff6e8,
  body: 0xf6ece4,
  herbs: 0xeef5e8,
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const PantangLearning3D: React.FC<PantangLearning3DProps> = ({
  language,
  onSelectRecipe,
}) => {
  const [activeModule, setActiveModule] = useState<LearningModuleId>('nutrition');
  const [selectedFood, setSelectedFood] = useState<string>('protein');
  const [selectedBodyZone, setSelectedBodyZone] = useState<string>('uterus');
  const [selectedHerb, setSelectedHerb] = useState<HerbId>('ginger');
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const selectedIdRef = useRef<string>('protein');
  const autoRotateRef = useRef<boolean>(true);
  const moduleRef = useRef<LearningModuleId>(activeModule);

  const isEn = language === 'en';

  const moduleItems: LearningItem[] = useMemo(() => {
    if (activeModule === 'nutrition') return NUTRITION_ITEMS;
    if (activeModule === 'body') return BODY_ITEMS;
    return HERB_ITEMS;
  }, [activeModule]);

  const currentSelectedId =
    activeModule === 'nutrition'
      ? selectedFood
      : activeModule === 'body'
        ? selectedBodyZone
        : selectedHerb;

  selectedIdRef.current = currentSelectedId;
  autoRotateRef.current = autoRotate;
  moduleRef.current = activeModule;

  const activeItem =
    moduleItems.find((item) => item.id === currentSelectedId) ?? moduleItems[0];

  const relatedRecipes = useMemo(
    () =>
      activeItem.relatedRecipeIds
        .map((id) => RECIPES.find((r) => r.id === id))
        .filter((r): r is Recipe => Boolean(r)),
    [activeItem]
  );

  // Initialize & rebuild Three.js scene when module or selected herb changes
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      setWebglError(false);
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 360);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_BG_COLORS[activeModule]);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camCfg = DEFAULT_CAMERA[activeModule];
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(...camCfg.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(...camCfg.target);
    controls.minDistance = camCfg.min;
    controls.maxDistance = camCfg.max;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.2;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.9;
    controls.update();
    controlsRef.current = controls;

    // Bright cheerful 3-point lighting rig for crisp, appetizing food colors
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe5ceb0, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8eb, 1.85);
    keyLight.position.set(4.5, 8.0, 5.5);
    if (renderer.shadowMap.enabled) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0004;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe4f3e0, 0.85);
    rimLight.position.set(-5, 3.5, -4);
    scene.add(rimLight);

    const built: SceneBuildResult =
      activeModule === 'nutrition'
        ? buildNutritionPlateScene()
        : activeModule === 'body'
          ? buildPostpartumBodyScene()
          : buildHerbScene(selectedHerb);

    scene.add(built.root);

    // Raycasting tap-to-select (distinguish clicks from drag rotations)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const handlePointerUp = (e: PointerEvent) => {
      renderer.domElement.style.cursor = 'grab';
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 7) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(built.interactables, false);
      if (hits.length > 0) {
        const partId = hits[0].object.userData.partId as string | undefined;
        if (partId) {
          soundFX.playClick();
          if (moduleRef.current === 'nutrition') setSelectedFood(partId);
          else if (moduleRef.current === 'body') setSelectedBodyZone(partId);
          else setSelectedHerb(partId as HerbId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 280);
      const h = Math.max(entry.contentRect.height, 340);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const renderLoop = () => {
      rafId = window.requestAnimationFrame(renderLoop);
      const elapsed = clock.getElapsedTime();
      controls.autoRotate = autoRotateRef.current;
      controls.update();
      built.animate(elapsed, selectedIdRef.current);
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      built.disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      renderer.dispose();
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [activeModule, selectedHerb]);

  const handleZoom = (factor: number) => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;
    soundFX.playClick();
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
    const nextDist = THREE.MathUtils.clamp(
      dir.length() * factor,
      controls.minDistance,
      controls.maxDistance
    );
    dir.normalize().multiplyScalar(nextDist);
    camera.position.copy(controls.target).add(dir);
    controls.update();
  };

  const handleResetView = () => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;
    soundFX.playClick();
    const cfg = DEFAULT_CAMERA[activeModule];
    camera.position.set(...cfg.pos);
    controls.target.set(...cfg.target);
    controls.update();
  };

  const handleSelectItem = (id: string) => {
    soundFX.playClick();
    if (activeModule === 'nutrition') setSelectedFood(id);
    else if (activeModule === 'body') setSelectedBodyZone(id);
    else setSelectedHerb(id as HerbId);
  };

  const modules: Array<{ id: LearningModuleId; label: string; icon: React.ReactNode }> = [
    {
      id: 'nutrition',
      label: isEn ? '3D Nutrition Guide' : 'Panduan Nutrisi 3D',
      icon: <Utensils className="h-4 w-4" />,
    },
    {
      id: 'body',
      label: isEn ? '3D Postpartum Body' : 'Pendidikan Tubuh 3D',
      icon: <HeartPulse className="h-4 w-4" />,
    },
    {
      id: 'herbs',
      label: isEn ? '3D Traditional Herbs' : 'Teroka Herba 3D',
      icon: <Leaf className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-6 pb-16 animate-enter">
      {/* Header Card */}
      <section className="editorial-panel rounded-[2rem] p-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3E5D47]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{isEn ? 'Interactive 3D Learning' : 'Pembelajaran Interaktif 3D'}</span>
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#2E231C] sm:text-4xl">
              {isEn ? '3D Pantang Learning' : 'Belajar Berpantang 3D'}
            </h1>
            <p className="max-w-2xl text-sm text-[#655245] sm:text-[15px]">
              {isEn
                ? 'Explore postpartum nutrition, gentle body recovery, and traditional Malaysian herbs through interactive 3D models. Drag to rotate, pinch or scroll to zoom, and tap any part to learn.'
                : 'Terokai nutrisi berpantang, pemulihan tubuh secara lembut, dan herba tradisional Malaysia melalui model 3D interaktif. Seret untuk pusing, zum untuk dekatkan, dan tekan mana-mana bahagian untuk belajar.'}
            </p>
          </div>
        </div>

        {/* Strictly the 3 Requested Module Tabs */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          {modules.map((mod) => {
            const isActive = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  soundFX.playNavigate();
                  setActiveModule(mod.id);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  isActive
                    ? 'bg-[#2E231C] text-[#FFFDF9] shadow-md'
                    : 'border border-[#5A3E2B]/14 bg-white/90 text-[#2E231C] hover:bg-[#F5EBDC]'
                }`}
              >
                {mod.icon}
                <span>{mod.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 3D Stage + Info Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive 3D Viewport */}
        <div className="editorial-panel flex flex-col overflow-hidden rounded-[2rem] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5A3E2B]/10 bg-[#FFFBF2]/90 px-5 py-3.5">
            <p className="text-xs font-semibold text-[#655245]">
              {isEn
                ? 'Drag to rotate · Scroll/pinch to zoom · Tap to inspect'
                : 'Seret untuk pusing · Zum untuk dekat · Tekan untuk info'}
            </p>

            {/* Camera Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleZoom(0.8)}
                aria-label={isEn ? 'Zoom in' : 'Zum masuk'}
                title={isEn ? 'Zoom in' : 'Zum masuk'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#5A3E2B]/14 bg-white text-[#2E231C] hover:bg-[#F5EBDC]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(1.25)}
                aria-label={isEn ? 'Zoom out' : 'Zum keluar'}
                title={isEn ? 'Zoom out' : 'Zum keluar'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#5A3E2B]/14 bg-white text-[#2E231C] hover:bg-[#F5EBDC]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setAutoRotate((v) => !v);
                }}
                aria-label={isEn ? 'Toggle rotation' : 'Tukar putaran automatik'}
                className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                  autoRotate
                    ? 'border-[#3E5D47]/25 bg-[#E7F0E7] text-[#3E5D47]'
                    : 'border-[#5A3E2B]/14 bg-white text-[#655245]'
                }`}
              >
                {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{isEn ? 'Auto' : 'Auto'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label={isEn ? 'Reset view' : 'Set semula pandangan'}
                title={isEn ? 'Reset view' : 'Set semula pandangan'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#5A3E2B]/14 bg-white text-[#2E231C] hover:bg-[#F5EBDC]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative h-[420px] w-full sm:h-[470px]">
            {webglError ? (
              <div className="flex h-full flex-col items-center justify-center bg-[#FAF2E3] p-6 text-center">
                <p className="font-display text-lg font-semibold text-[#2E231C]">
                  {isEn
                    ? '3D view is unavailable on this browser'
                    : 'Paparan 3D tidak tersedia pada pelayar ini'}
                </p>
                <p className="mt-1 max-w-sm text-sm text-[#655245]">
                  {isEn
                    ? 'You can still explore every food group, recovery zone, and herb using the interactive buttons on the right.'
                    : 'Anda masih boleh meneroka semua kumpulan makanan, zon pemulihan dan herba melalui butang di sebelah kanan.'}
                </p>
              </div>
            ) : (
              <div ref={containerRef} className="h-full w-full" />
            )}

            {/* Subtle Active Item Label Overlay */}
            <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-[#5A3E2B]/12 bg-[#FFFDF8]/92 px-4 py-1.5 shadow-sm backdrop-blur-sm">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: activeItem.color }}
              />
              <span className="text-xs font-semibold text-[#2E231C]">
                {activeItem.name[language]}
              </span>
            </div>
          </div>

          {/* Clickable Quick Selector Bar */}
          <div className="border-t border-[#5A3E2B]/10 bg-[#FFFBF2]/90 px-4 py-3.5">
            <div className="flex flex-wrap gap-2">
              {moduleItems.map((item) => {
                const selected = item.id === currentSelectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      selected
                        ? 'bg-[#2E231C] text-white shadow-xs'
                        : 'border border-[#5A3E2B]/14 bg-white text-[#2E231C] hover:bg-[#F5EBDC]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Friendly Educational Info Card */}
        <aside className="editorial-panel flex flex-col justify-between space-y-5 rounded-[2rem] p-6 sm:p-7 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span
                className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                style={{ backgroundColor: activeItem.color }}
              >
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#3E5D47]">
                  {activeItem.subtitle[language]}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#2E231C]">
                  {activeItem.name[language]}
                </h2>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#3E3027] sm:text-[15px]">
              {activeItem.summary[language]}
            </p>

            <div className="rounded-2xl border border-[#3E5D47]/15 bg-[#F1F6EE]/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#3E5D47]">
                {isEn ? 'Key Benefits & Notes' : 'Kelebihan & Info Utama'}
              </p>
              <ul className="mt-2.5 space-y-2 text-sm text-[#2E231C]">
                {activeItem.benefits[language].map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: activeItem.color }}
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#C8A986]/35 bg-[#FBF4E3]/90 p-4">
              <p className="text-xs font-semibold text-[#9D4E35]">
                {isEn ? 'Gentle Tip' : 'Tip Ringkas'}
              </p>
              <p className="mt-1 text-sm text-[#4A382C]">{activeItem.tip[language]}</p>
            </div>

            {activeModule === 'body' && (
              <p className="rounded-xl border border-[#B96043]/20 bg-[#FCF2EC] px-3.5 py-2.5 text-xs leading-relaxed text-[#7A3F2B]">
                {isEn
                  ? 'Educational guide only — always consult your doctor, midwife, or healthcare provider for personal postpartum medical advice.'
                  : 'Panduan pendidikan sahaja — sila rujuk doktor, jururawat atau pakar kesihatan untuk nasihat perubatan peribadi selepas bersalin.'}
              </p>
            )}
          </div>

          {/* Direct Links to Matching Recipes in the App */}
          {relatedRecipes.length > 0 && (
            <div className="space-y-2.5 border-t border-[#5A3E2B]/10 pt-4">
              <p className="text-xs font-semibold text-[#655245]">
                {isEn ? 'Related Recipes in This App' : 'Resepi Berkaitan Dalam Aplikasi'}
              </p>
              <div className="grid gap-2">
                {relatedRecipes.map((rec) => {
                  const recLoc = getLocalizedRecipe(rec, language);
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => {
                        soundFX.playOpenRecipe();
                        onSelectRecipe(rec);
                      }}
                      className="flex items-center gap-3 rounded-2xl border border-[#5A3E2B]/10 bg-white/95 p-2 text-left transition-all hover:-translate-y-0.5 hover:border-[#B96043]/40 hover:shadow-sm"
                    >
                      <img
                        src={rec.image}
                        alt={recLoc.title}
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-semibold text-[#2E231C]">
                          {recLoc.title}
                        </p>
                        <p className="text-[11px] text-[#655245]">{recLoc.categoryLabel}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#B96043]" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
