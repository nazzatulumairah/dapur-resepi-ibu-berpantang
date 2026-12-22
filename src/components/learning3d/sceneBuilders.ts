import * as THREE from 'three';
import type { HerbId } from './learningData';

export interface SceneBuildResult {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  partGroups: Map<string, THREE.Object3D>;
  basePositions: Map<string, THREE.Vector3>;
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>;
  animate: (elapsed: number, selectedId: string | null) => void;
}

function trackGeo<T extends THREE.BufferGeometry>(list: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>, g: T): T {
  list.push(g);
  return g;
}

function trackMat<T extends THREE.Material>(list: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>, m: T): T {
  list.push(m);
  return m;
}

function createWoodCanvasTexture(baseHex = '#D7B68E', grainHex = '#B58D60'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.25;
    for (let y = 0; y < 256; y += 6) {
      ctx.lineWidth = 1.5 + Math.sin(y * 0.2) * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 256; x += 32) {
        ctx.lineTo(x, y + Math.sin(x * 0.04 + y * 0.08) * 3.5);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createOrganicSpeckleTexture(baseHex: string, speckHex: string, rings = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    if (rings) {
      ctx.strokeStyle = speckHex;
      ctx.globalAlpha = 0.22;
      for (let y = 10; y < 256; y += 16) {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + Math.sin(y * 0.1) * 4);
        ctx.stroke();
      }
    }
    ctx.fillStyle = speckHex;
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 160; i++) {
      const rx = (i * 73) % 256;
      const ry = (i * 131) % 256;
      ctx.beginPath();
      ctx.arc(rx, ry, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tagInteractiveTree(obj: THREE.Object3D, partId: string, out: THREE.Object3D[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.partId = partId;
      out.push(child);
    }
  });
}

function setGroupHighlight(group: THREE.Object3D | undefined, active: boolean) {
  if (!group) return;
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) {
      if (mesh.userData.baseEmissive === undefined) {
        mesh.userData.baseEmissive = mesh.material.emissive.getHex();
        mesh.userData.baseEmissiveIntensity = mesh.material.emissiveIntensity;
      }
      if (active) {
        mesh.material.emissive.setHex(0xffd7a8);
        mesh.material.emissiveIntensity = Math.max(mesh.userData.baseEmissiveIntensity as number, 0.22);
      } else {
        mesh.material.emissive.setHex(mesh.userData.baseEmissive as number);
        mesh.material.emissiveIntensity = mesh.userData.baseEmissiveIntensity as number;
      }
    }
  });
}

function buildPlateWedge(
  startAngle: number,
  endAngle: number,
  radius: number,
  height: number,
  color: number,
  disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture>
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.absarc(0, 0, radius, startAngle, endAngle, false);
  shape.closePath();

  const geo = trackGeo(
    disposables,
    new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 })
  );
  geo.rotateX(-Math.PI / 2);

  const mat = trackMat(
    disposables,
    new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.02 })
  );
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

function createChickenSkinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#E39A44');
    grad.addColorStop(0.5, '#C9752B');
    grad.addColorStop(1, '#A5561C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    // Crispy roasted caramel patches
    for (let i = 0; i < 42; i++) {
      const rx = (i * 59) % 256;
      const ry = (i * 97) % 256;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 40, 14, 0.34)' : 'rgba(246, 196, 114, 0.28)';
      ctx.beginPath();
      ctx.ellipse(rx, ry, 10 + (i % 12), 5 + (i % 8), (i * 0.4) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fine herb/pepper flecks
    for (let i = 0; i < 90; i++) {
      const rx = (i * 83) % 256;
      const ry = (i * 47) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(54, 72, 32, 0.42)' : 'rgba(65, 28, 12, 0.45)';
      ctx.fillRect(rx, ry, 3, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrangeSliceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 128;
    const cy = 128;
    ctx.fillStyle = '#F78A1F';
    ctx.fillRect(0, 0, 256, 256);
    // White pith ring
    ctx.fillStyle = '#FFF5DE';
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.fill();
    // Juicy orange segments
    const segs = 10;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2 + 0.05;
      const a1 = ((i + 1) / segs) * Math.PI * 2 - 0.05;
      ctx.fillStyle = i % 2 === 0 ? '#FF9824' : '#F88218';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 102, a0, a1);
      ctx.closePath();
      ctx.fill();
      // Highlight vesicles
      const am = (a0 + a1) / 2;
      ctx.fillStyle = 'rgba(255, 224, 150, 0.35)';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(am) * 58, cy + Math.sin(am) * 58, 22, 7, am, 0, Math.PI * 2);
      ctx.fill();
    }
    // Center pith dot
    ctx.fillStyle = '#FFF8E7';
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWatermelonFleshTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#E83647');
    grad.addColorStop(0.75, '#F04E5C');
    grad.addColorStop(1, '#F7A1A7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    // Subtle juicy sparkle speckles
    ctx.fillStyle = 'rgba(255, 210, 215, 0.25)';
    for (let i = 0; i < 80; i++) {
      ctx.beginPath();
      ctx.arc((i * 67) % 256, (i * 113) % 240, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dark teardrop seeds
    const seeds = [
      [88, 95], [128, 72], [166, 98], [72, 150], [116, 138], [154, 152], [186, 146], [100, 190], [146, 192],
    ];
    ctx.fillStyle = '#2B1B18';
    for (const [sx, sy] of seeds) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 6, 10, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLeafVeinTexture(baseHex: string, veinHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = veinHex;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 256);
    ctx.lineTo(128, 12);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let y = 220; y >= 40; y -= 34) {
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(80, y - 16, 24, y - 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(176, y - 16, 232, y - 34);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* =========================================================================
 * MODULE 1: 3D NUTRITION GUIDE (Bright Cartoon-Realistic Malaysian Food Plate)
 *   - Carbs (Top-Left): Fluffy white steamed rice mound with 140+ real grains
 *   - Protein (Top-Right): Golden roasted chicken drumstick + breast slices
 *   - Vegetables (Bottom-Left): Bok choy leaves, clustered broccoli & green beans
 *   - Fruits (Bottom-Right): Watermelon wedge, orange slice, papaya & grapes
 * ========================================================================= */
export function buildNutritionPlateScene(): SceneBuildResult {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const partGroups = new Map<string, THREE.Object3D>();
  const basePositions = new Map<string, THREE.Vector3>();
  const disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture> = [];

  // Warm woven wood dining mat
  const woodTex = createWoodCanvasTexture('#E0BF93', '#BA8F5D');
  disposables.push(woodTex);
  const matMesh = new THREE.Mesh(
    trackGeo(disposables, new THREE.CylinderGeometry(2.68, 2.75, 0.12, 56)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78, metalness: 0.02 }))
  );
  matMesh.position.y = -0.14;
  matMesh.receiveShadow = true;
  root.add(matMesh);

  // Large glossy white rimmed ceramic plate
  const platePts = [
    new THREE.Vector2(0, 0.02),
    new THREE.Vector2(1.66, 0.02),
    new THREE.Vector2(1.86, 0.12),
    new THREE.Vector2(2.24, 0.27),
    new THREE.Vector2(2.34, 0.32),
    new THREE.Vector2(2.32, 0.2),
    new THREE.Vector2(1.88, 0.02),
    new THREE.Vector2(1.58, -0.08),
    new THREE.Vector2(0, -0.08),
  ];
  const plate = new THREE.Mesh(
    trackGeo(disposables, new THREE.LatheGeometry(platePts, 64)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0.03 }))
  );
  plate.castShadow = true;
  plate.receiveShadow = true;
  root.add(plate);

  // Cheerful terracotta decorative rim ring
  const rimRing = new THREE.Mesh(
    trackGeo(disposables, new THREE.TorusGeometry(2.24, 0.032, 14, 72)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xd96b4d, roughness: 0.3, metalness: 0.05 }))
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.29;
  root.add(rimRing);

  // Clean raised ceramic cross dividers clearly separating all 4 food groups
  const divMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xf1e8d9, roughness: 0.28 }));
  const divX = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(3.64, 0.1, 0.06)), divMat);
  divX.position.y = 0.09;
  root.add(divX);
  const divZ = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.06, 0.1, 3.64)), divMat);
  divZ.position.y = 0.09;
  root.add(divZ);

  /* -----------------------------------------------------------------------
   * 1. RICE / CARBOHYDRATES (Top-Left Quadrant: x < 0, z < 0)
   *    Unmistakable fluffy pearly white steamed rice dome with 140+ real grains
   * ----------------------------------------------------------------------- */
  const carbsGroup = new THREE.Group();
  carbsGroup.add(buildPlateWedge(Math.PI / 2 + 0.04, Math.PI - 0.04, 1.72, 0.045, 0xfaf2dd, disposables));

  const riceTex = createOrganicSpeckleTexture('#FFFFFF', '#ECE5D5');
  disposables.push(riceTex);
  const riceBase = new THREE.Mesh(
    trackGeo(disposables, new THREE.SphereGeometry(0.68, 32, 22, 0, Math.PI * 2, 0, Math.PI / 2)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ map: riceTex, color: 0xffffff, roughness: 0.82 }))
  );
  riceBase.scale.set(1.06, 0.82, 1.02);
  riceBase.position.set(-0.74, 0.06, -0.72);
  riceBase.castShadow = true;
  riceBase.receiveShadow = true;
  carbsGroup.add(riceBase);

  // 140 individual 3D plump white rice grains via InstancedMesh
  const grainGeo = trackGeo(disposables, new THREE.CapsuleGeometry(0.036, 0.088, 5, 8));
  const grainMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xfffef9, roughness: 0.68 }));
  const grainCount = 140;
  const grainsMesh = new THREE.InstancedMesh(grainGeo, grainMat, grainCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < grainCount; i++) {
    // Golden-angle Fibonacci spiral distribution over hemisphere dome
    const t = (i + 0.5) / grainCount;
    const phi = Math.acos(1 - t * 0.92);
    const theta = i * 2.3999632;
    const rx = Math.sin(phi) * Math.cos(theta) * 0.72;
    const rz = Math.sin(phi) * Math.sin(theta) * 0.69;
    const ry = Math.cos(phi) * 0.56;
    dummy.position.set(-0.74 + rx, 0.06 + ry, -0.72 + rz);
    dummy.rotation.set(
      Math.PI / 2 + Math.sin(i * 1.7) * 0.45,
      theta + Math.cos(i * 2.3) * 0.6,
      Math.sin(i * 0.9) * 0.5
    );
    const s = 0.85 + (i % 4) * 0.1;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    grainsMesh.setMatrixAt(i, dummy.matrix);
  }
  grainsMesh.instanceMatrix.needsUpdate = true;
  grainsMesh.castShadow = true;
  carbsGroup.add(grainsMesh);

  partGroups.set('carbs', carbsGroup);
  basePositions.set('carbs', carbsGroup.position.clone());
  tagInteractiveTree(carbsGroup, 'carbs', interactables);
  root.add(carbsGroup);

  /* -----------------------------------------------------------------------
   * 2. PROTEIN / COOKED CHICKEN (Top-Right Quadrant: x > 0, z < 0)
   *    Iconic golden roasted chicken drumstick + protruding bone + 2 juicy slices
   * ----------------------------------------------------------------------- */
  const proteinGroup = new THREE.Group();
  proteinGroup.add(buildPlateWedge(0.04, Math.PI / 2 - 0.04, 1.72, 0.045, 0xfbe5d9, disposables));

  const chickenSkinTex = createChickenSkinTexture();
  disposables.push(chickenSkinTex);
  const chickenSkinMat = trackMat(
    disposables,
    new THREE.MeshStandardMaterial({ map: chickenSkinTex, roughness: 0.36, metalness: 0.04 })
  );
  const chickenMeatMat = trackMat(
    disposables,
    new THREE.MeshStandardMaterial({ color: 0xf4e4c9, roughness: 0.62 })
  );
  const boneMat = trackMat(
    disposables,
    new THREE.MeshStandardMaterial({ color: 0xfbf5e6, roughness: 0.45 })
  );

  // Iconic cartoon-realistic roasted chicken drumstick
  const drumstick = new THREE.Group();
  const drumProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.085, 0.02),
    new THREE.Vector2(0.11, 0.16),
    new THREE.Vector2(0.18, 0.28),
    new THREE.Vector2(0.28, 0.44),
    new THREE.Vector2(0.32, 0.62),
    new THREE.Vector2(0.29, 0.78),
    new THREE.Vector2(0.21, 0.9),
    new THREE.Vector2(0.08, 0.96),
    new THREE.Vector2(0.0, 0.97),
  ];
  const meatGeo = trackGeo(disposables, new THREE.LatheGeometry(drumProfile, 28));
  const meatMesh = new THREE.Mesh(meatGeo, chickenSkinMat);
  meatMesh.scale.set(1.05, 1.0, 0.92);
  meatMesh.castShadow = true;
  meatMesh.receiveShadow = true;
  drumstick.add(meatMesh);

  // Cut meat ring cuff at narrow end where bone exits
  const cuff = new THREE.Mesh(trackGeo(disposables, new THREE.TorusGeometry(0.095, 0.022, 10, 20)), chickenMeatMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.y = 0.03;
  drumstick.add(cuff);

  // Ivory chicken bone shaft + twin realistic rounded knobs
  const boneShaft = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.056, 0.068, 0.42, 16)), boneMat);
  boneShaft.position.y = -0.18;
  boneShaft.castShadow = true;
  drumstick.add(boneShaft);
  [-0.065, 0.065].forEach((bx) => {
    const knob = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.082, 14, 12)), boneMat);
    knob.position.set(bx, -0.39, 0);
    knob.castShadow = true;
    drumstick.add(knob);
  });

  // Lay drumstick clearly across top-right quadrant
  drumstick.rotation.set(Math.PI / 2 - 0.14, 0, -0.82);
  drumstick.position.set(0.56, 0.34, -0.6);
  proteinGroup.add(drumstick);

  // Two juicy roasted chicken breast slices tucked beside the drumstick
  const grillMarkMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x6f3214, roughness: 0.7 }));
  [
    { x: 0.92, z: -0.96, ry: 0.55 },
    { x: 0.44, z: -1.16, ry: 0.35 },
  ].forEach(({ x, z, ry }) => {
    const slice = new THREE.Group();
    const body = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.56, 0.15, 0.32)), chickenMeatMat);
    body.castShadow = true;
    body.receiveShadow = true;
    slice.add(body);
    // Golden seared skin cap on top
    const topSkin = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.56, 0.04, 0.32)), chickenSkinMat);
    topSkin.position.y = 0.08;
    slice.add(topSkin);
    // Subtle dark seared grill stripes
    [-0.14, 0, 0.14].forEach((gx) => {
      const mark = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.032, 0.012, 0.28)), grillMarkMat);
      mark.position.set(gx, 0.105, 0);
      mark.rotation.y = 0.25;
      slice.add(mark);
    });
    slice.position.set(x, 0.14, z);
    slice.rotation.y = ry;
    proteinGroup.add(slice);
  });

  partGroups.set('protein', proteinGroup);
  basePositions.set('protein', proteinGroup.position.clone());
  tagInteractiveTree(proteinGroup, 'protein', interactables);
  root.add(proteinGroup);

  /* -----------------------------------------------------------------------
   * 3. GREEN VEGETABLES (Bottom-Left Quadrant: x < 0, z > 0)
   *    Realistic bok choy stalks, multi-sphere clustered broccoli & green beans
   * ----------------------------------------------------------------------- */
  const vegGroup = new THREE.Group();
  vegGroup.add(buildPlateWedge(Math.PI + 0.04, (Math.PI * 3) / 2 - 0.04, 1.72, 0.045, 0xe1f0d8, disposables));

  const leafTex = createLeafVeinTexture('#3A8F3D', '#79C46C');
  disposables.push(leafTex);
  const bokLeafMat = trackMat(
    disposables,
    new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.45, side: THREE.DoubleSide })
  );
  const bokStemMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xcbe6b8, roughness: 0.38 }));

  // 2 sculpted Bok Choy (Sawi) stalks with crisp pale-jade stems & veined leaves
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(-0.26, 0.14, -0.34, 0.48, -0.14, 0.72);
  leafShape.bezierCurveTo(-0.04, 0.82, 0.04, 0.82, 0.14, 0.72);
  leafShape.bezierCurveTo(0.34, 0.48, 0.26, 0.14, 0, 0);
  const bokLeafGeo = trackGeo(
    disposables,
    new THREE.ExtrudeGeometry(leafShape, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 })
  );
  [
    { x: -0.98, z: 0.52, ry: -0.75, scale: 0.92 },
    { x: -0.44, z: 0.96, ry: -0.35, scale: 0.84 },
  ].forEach(({ x, z, ry, scale }) => {
    const bok = new THREE.Group();
    const bulb = new THREE.Mesh(trackGeo(disposables, new THREE.CapsuleGeometry(0.11, 0.28, 6, 12)), bokStemMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.scale.set(1.1, 1.0, 0.65);
    bulb.castShadow = true;
    bok.add(bulb);
    [-0.18, 0, 0.18].forEach((spread, idx) => {
      const blade = new THREE.Mesh(bokLeafGeo, bokLeafMat);
      blade.rotation.set(-Math.PI / 2 + 0.28 + idx * 0.08, spread * 1.4, spread * 0.6);
      blade.position.set(spread * 0.35, 0.04 + idx * 0.03, 0.1);
      blade.castShadow = true;
      bok.add(blade);
    });
    bok.scale.setScalar(scale);
    bok.position.set(x, 0.16, z);
    bok.rotation.y = ry;
    vegGroup.add(bok);
  });

  // 3 unmistakable multi-sphere clustered Broccoli florets
  const brocStemMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x7cb85a, roughness: 0.65 }));
  const brocFloretMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x2f7531, roughness: 0.82 }));
  const brocLightMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x469641, roughness: 0.78 }));
  const budOffsets: Array<[number, number, number, number]> = [
    [0, 0.08, 0, 0.11],
    [0.11, 0.03, 0.03, 0.095],
    [-0.11, 0.04, 0.02, 0.095],
    [0.03, 0.04, 0.11, 0.09],
    [-0.04, 0.03, -0.11, 0.095],
    [0.09, 0.02, -0.09, 0.08],
    [-0.09, 0.02, 0.09, 0.085],
    [0.06, 0.1, 0.05, 0.08],
    [-0.06, 0.09, -0.05, 0.08],
  ];
  [
    { x: -0.42, z: 0.44, rz: 0.18, rx: 0.1 },
    { x: -0.94, z: 0.94, rz: -0.22, rx: 0.18 },
    { x: -0.62, z: 1.24, rz: 0.14, rx: -0.14 },
  ].forEach(({ x, z, rx, rz }) => {
    const broc = new THREE.Group();
    const stalk = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.065, 0.09, 0.3, 12)), brocStemMat);
    stalk.position.y = 0.15;
    stalk.castShadow = true;
    broc.add(stalk);
    const crown = new THREE.Group();
    crown.position.y = 0.3;
    budOffsets.forEach(([bx, by, bz, r], idx) => {
      const bud = new THREE.Mesh(
        trackGeo(disposables, new THREE.SphereGeometry(r, 12, 10)),
        idx % 2 === 0 ? brocFloretMat : brocLightMat
      );
      bud.position.set(bx, by, bz);
      bud.castShadow = true;
      crown.add(bud);
    });
    broc.add(crown);
    broc.position.set(x, 0.07, z);
    broc.rotation.set(rx, 0.4, rz);
    vegGroup.add(broc);
  });

  // 3 crisp glossy green bean pods (Kacang Buncis)
  const beanMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x5ca844, roughness: 0.38 }));
  [
    { x: -0.22, z: 0.72, ry: 0.4 },
    { x: -0.18, z: 0.88, ry: 0.25 },
    { x: -1.16, z: 0.26, ry: 1.1 },
  ].forEach(({ x, z, ry }) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.02, 0.03),
      new THREE.Vector3(0, 0.05, -0.02),
      new THREE.Vector3(0.34, 0.02, 0.02),
    ]);
    const bean = new THREE.Mesh(trackGeo(disposables, new THREE.TubeGeometry(curve, 14, 0.042, 8, false)), beanMat);
    bean.position.set(x, 0.1, z);
    bean.rotation.y = ry;
    bean.castShadow = true;
    vegGroup.add(bean);
  });

  partGroups.set('vegetables', vegGroup);
  basePositions.set('vegetables', vegGroup.position.clone());
  tagInteractiveTree(vegGroup, 'vegetables', interactables);
  root.add(vegGroup);

  /* -----------------------------------------------------------------------
   * 4. COLORFUL FRESH FRUITS (Bottom-Right Quadrant: x > 0, z > 0)
   *    Watermelon wedge, juicy orange half-slice, papaya/mango & glossy grapes
   * ----------------------------------------------------------------------- */
  const fruitGroup = new THREE.Group();
  fruitGroup.add(buildPlateWedge((Math.PI * 3) / 2 + 0.04, Math.PI * 2 - 0.04, 1.72, 0.045, 0xffe9dc, disposables));

  // Watermelon triangular wedge with green rind, white pith, red flesh & dark seeds
  const wmTex = createWatermelonFleshTexture();
  disposables.push(wmTex);
  const wmGroup = new THREE.Group();
  const wmShape = new THREE.Shape();
  wmShape.moveTo(0, 0.56);
  wmShape.lineTo(-0.46, -0.18);
  wmShape.quadraticCurveTo(0, -0.34, 0.46, -0.18);
  wmShape.closePath();
  const wmFlesh = new THREE.Mesh(
    trackGeo(disposables, new THREE.ExtrudeGeometry(wmShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 })),
    [
      trackMat(disposables, new THREE.MeshStandardMaterial({ map: wmTex, roughness: 0.32 })),
      trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xe83b4a, roughness: 0.34 })),
    ]
  );
  wmFlesh.position.z = -0.1;
  wmFlesh.castShadow = true;
  wmGroup.add(wmFlesh);

  // White pith + glossy dark green outer rind curve along bottom arc
  const rindCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.48, -0.19, 0),
    new THREE.Vector3(0, -0.31, 0),
    new THREE.Vector3(0.48, -0.19, 0),
  ]);
  const pith = new THREE.Mesh(
    trackGeo(disposables, new THREE.TubeGeometry(rindCurve, 20, 0.115, 10, false)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xf4f9e2, roughness: 0.55 }))
  );
  pith.position.y = -0.02;
  wmGroup.add(pith);
  const outerRind = new THREE.Mesh(
    trackGeo(disposables, new THREE.TubeGeometry(rindCurve, 20, 0.125, 10, false)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x2a7a34, roughness: 0.36 }))
  );
  outerRind.position.y = -0.08;
  outerRind.castShadow = true;
  wmGroup.add(outerRind);
  wmGroup.position.set(0.76, 0.34, 0.54);
  wmGroup.rotation.set(-0.24, -0.58, 0.06);
  fruitGroup.add(wmGroup);

  // Juicy bright orange half-wheel slice
  const orangeTex = createOrangeSliceTexture();
  disposables.push(orangeTex);
  const orangeDisc = new THREE.Mesh(
    trackGeo(disposables, new THREE.CylinderGeometry(0.36, 0.36, 0.09, 28, 1, false, 0, Math.PI)),
    [
      trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xf38118, roughness: 0.42 })),
      trackMat(disposables, new THREE.MeshStandardMaterial({ map: orangeTex, roughness: 0.25 })),
      trackMat(disposables, new THREE.MeshStandardMaterial({ map: orangeTex, roughness: 0.25 })),
    ]
  );
  orangeDisc.rotation.set(0.18, 0.9, Math.PI / 2);
  orangeDisc.position.set(0.46, 0.26, 0.98);
  orangeDisc.castShadow = true;
  fruitGroup.add(orangeDisc);

  // Bright ripe papaya / mango crescent wedge
  const mangoShape = new THREE.Shape();
  mangoShape.absarc(0, 0, 0.34, 0, Math.PI, false);
  mangoShape.quadraticCurveTo(0, -0.08, 0.34, 0);
  const mangoWedge = new THREE.Mesh(
    trackGeo(disposables, new THREE.ExtrudeGeometry(mangoShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3 })),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xffa62b, roughness: 0.34 }))
  );
  mangoWedge.rotation.set(Math.PI / 2 - 0.3, -0.4, 0.2);
  mangoWedge.position.set(1.06, 0.22, 0.88);
  mangoWedge.castShadow = true;
  fruitGroup.add(mangoWedge);

  // Glossy cluster of purple-red grapes with tiny green stem
  const grapeMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x7b2d6f, roughness: 0.18, metalness: 0.05 }));
  const grapeCoords: Array<[number, number, number]> = [
    [0.34, 0.16, 0.46],
    [0.48, 0.16, 0.42],
    [0.38, 0.16, 0.62],
    [0.52, 0.16, 0.58],
    [0.26, 0.16, 0.56],
    [0.42, 0.27, 0.51],
  ];
  grapeCoords.forEach(([gx, gy, gz]) => {
    const g = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.1, 16, 14)), grapeMat);
    g.position.set(gx, gy, gz);
    g.castShadow = true;
    fruitGroup.add(g);
  });
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, 0.35, 0.51),
    new THREE.Vector3(0.4, 0.46, 0.48),
    new THREE.Vector3(0.32, 0.5, 0.44),
  ]);
  const grapeStem = new THREE.Mesh(
    trackGeo(disposables, new THREE.TubeGeometry(stemCurve, 10, 0.014, 6, false)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x4f7835, roughness: 0.7 }))
  );
  fruitGroup.add(grapeStem);

  partGroups.set('fruits', fruitGroup);
  basePositions.set('fruits', fruitGroup.position.clone());
  tagInteractiveTree(fruitGroup, 'fruits', interactables);
  root.add(fruitGroup);

  return {
    root,
    interactables,
    partGroups,
    basePositions,
    disposables,
    animate: (elapsed, selectedId) => {
      partGroups.forEach((grp, id) => {
        const base = basePositions.get(id);
        const active = id === selectedId;
        if (base) {
          const targetY = active ? base.y + 0.16 + Math.sin(elapsed * 3) * 0.03 : base.y;
          grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, 0.12);
        }
        setGroupHighlight(grp, active);
      });
    },
  };
}

/* =========================================================================
 * MODULE 2: 3D POSTPARTUM BODY EDUCATION (Respectful, Non-Graphic Mannequin)
 * ========================================================================= */
export function buildPostpartumBodyScene(): SceneBuildResult {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const partGroups = new Map<string, THREE.Object3D>();
  const basePositions = new Map<string, THREE.Vector3>();
  const disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture> = [];

  const woodTex = createWoodCanvasTexture('#E0C6A6', '#BD9D77');
  disposables.push(woodTex);

  // Clean cream-wood pedestal base
  const baseDisc = new THREE.Mesh(
    trackGeo(disposables, new THREE.CylinderGeometry(1.3, 1.42, 0.2, 48)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }))
  );
  baseDisc.position.y = -1.78;
  baseDisc.receiveShadow = true;
  root.add(baseDisc);

  // Smooth stylized respectful ceramic educational torso shell (translucent matte cream)
  const torsoPts = [
    new THREE.Vector2(0.01, -1.68),
    new THREE.Vector2(0.58, -1.62),
    new THREE.Vector2(0.92, -1.25),
    new THREE.Vector2(0.96, -0.78),
    new THREE.Vector2(0.76, -0.15),
    new THREE.Vector2(0.84, 0.45),
    new THREE.Vector2(0.98, 1.05),
    new THREE.Vector2(0.78, 1.42),
    new THREE.Vector2(0.32, 1.56),
    new THREE.Vector2(0.28, 1.92),
    new THREE.Vector2(0.01, 1.95),
  ];
  const shellGeo = trackGeo(disposables, new THREE.LatheGeometry(torsoPts, 48));
  shellGeo.scale(1.12, 1.0, 0.68);
  const shellMat = trackMat(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: 0xfbf1e6,
      roughness: 0.48,
      metalness: 0.0,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    })
  );
  const shell = new THREE.Mesh(shellGeo, shellMat);
  root.add(shell);

  // Gentle stylized head silhouette sphere for friendly educational context
  const headMesh = new THREE.Mesh(
    trackGeo(disposables, new THREE.SphereGeometry(0.42, 32, 24)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xf4e3d4, roughness: 0.65, transparent: true, opacity: 0.72 }))
  );
  headMesh.position.set(0, 2.26, 0);
  headMesh.scale.set(0.92, 1.08, 0.92);
  root.add(headMesh);

  // --- Zone 1: UTERUS (Involution teardrop chamber) ---
  const uterusGroup = new THREE.Group();
  const uMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xd97370, roughness: 0.42, emissive: 0x5c1a1a, emissiveIntensity: 0.1 }));
  const uMain = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.34, 24, 20)), uMat);
  uMain.scale.set(0.95, 1.15, 0.75);
  uMain.position.set(0, -0.78, 0.12);
  uterusGroup.add(uMain);
  // Subtle rounded symmetrical support horns
  [-1, 1].forEach((dir) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.24, -0.56, 0.1),
      new THREE.Vector3(dir * 0.52, -0.5, 0.06),
      new THREE.Vector3(dir * 0.6, -0.62, 0.02),
    ]);
    const tube = new THREE.Mesh(trackGeo(disposables, new THREE.TubeGeometry(curve, 14, 0.045, 10, false)), uMat);
    uterusGroup.add(tube);
  });
  partGroups.set('uterus', uterusGroup);
  basePositions.set('uterus', uterusGroup.position.clone());
  tagInteractiveTree(uterusGroup, 'uterus', interactables);
  root.add(uterusGroup);

  // --- Zone 2: PELVIC FLOOR (Gentle curved supportive hammock) ---
  const pelvicGroup = new THREE.Group();
  const pMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x4e9b84, roughness: 0.48 }));
  const pelvicBowl = new THREE.Mesh(
    trackGeo(disposables, new THREE.TorusGeometry(0.58, 0.095, 16, 40)),
    pMat
  );
  pelvicBowl.rotation.x = Math.PI / 2;
  pelvicBowl.scale.set(1.12, 0.76, 1.0);
  pelvicBowl.position.set(0, -1.3, 0);
  pelvicGroup.add(pelvicBowl);
  const pelvicSling = new THREE.Mesh(
    trackGeo(disposables, new THREE.SphereGeometry(0.54, 24, 14, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x6ab39b, roughness: 0.52, side: THREE.DoubleSide }))
  );
  pelvicSling.scale.set(1.06, 0.48, 0.72);
  pelvicSling.position.set(0, -1.24, 0);
  pelvicGroup.add(pelvicSling);
  partGroups.set('pelvicFloor', pelvicGroup);
  basePositions.set('pelvicFloor', pelvicGroup.position.clone());
  tagInteractiveTree(pelvicGroup, 'pelvicFloor', interactables);
  root.add(pelvicGroup);

  // --- Zone 3: CORE & ABDOMEN (Layered gentle butter-gold recovery bands) ---
  const coreGroup = new THREE.Group();
  const cMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xe2ba54, roughness: 0.45 }));
  [-0.18, 0.04, 0.26].forEach((y, i) => {
    const band = new THREE.Mesh(trackGeo(disposables, new THREE.TorusGeometry(0.56 - i * 0.02, 0.055, 12, 36, Math.PI * 0.9)), cMat);
    band.rotation.set(Math.PI / 2, 0, -Math.PI * 0.95);
    band.scale.set(1.1, 0.72, 1.0);
    band.position.set(0, y, 0.02);
    coreGroup.add(band);
  });
  partGroups.set('coreAbdomen', coreGroup);
  basePositions.set('coreAbdomen', coreGroup.position.clone());
  tagInteractiveTree(coreGroup, 'coreAbdomen', interactables);
  root.add(coreGroup);

  // --- Zone 4: BREAST MILK / LACTATION SUPPORT (Respectful stylized upper chest contours) ---
  const breastGroup = new THREE.Group();
  const bMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xeba180, roughness: 0.46 }));
  [-0.4, 0.4].forEach((x) => {
    const zone = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.28, 22, 18)), bMat);
    zone.scale.set(1.0, 0.9, 0.72);
    zone.position.set(x, 0.86, 0.36);
    breastGroup.add(zone);
  });
  partGroups.set('breastMilk', breastGroup);
  basePositions.set('breastMilk', breastGroup.position.clone());
  tagInteractiveTree(breastGroup, 'breastMilk', interactables);
  root.add(breastGroup);

  // --- Zone 5: SPINE & POSTURE (Curved wooden-cream vertebrae column on back) ---
  const spineGroup = new THREE.Group();
  const sMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xbe956d, roughness: 0.5 }));
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const y = -1.12 + t * 2.45;
    const zCurve = -0.34 - Math.sin(t * Math.PI) * 0.08 + Math.sin(t * Math.PI * 2) * 0.04;
    const node = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.11, 0.12, 0.14, 16)), sMat);
    node.position.set(0, y, zCurve);
    spineGroup.add(node);
  }
  partGroups.set('spinePosture', spineGroup);
  basePositions.set('spinePosture', spineGroup.position.clone());
  tagInteractiveTree(spineGroup, 'spinePosture', interactables);
  root.add(spineGroup);

  return {
    root,
    interactables,
    partGroups,
    basePositions,
    disposables,
    animate: (elapsed, selectedId) => {
      // Subtle gentle breathing motion on the whole torso
      shell.scale.set(
        1.12 + Math.sin(elapsed * 1.4) * 0.012,
        1.0,
        0.68 + Math.sin(elapsed * 1.4) * 0.016
      );
      partGroups.forEach((grp, id) => {
        const active = id === selectedId;
        const pulse = active ? 1.07 + Math.sin(elapsed * 3.5) * 0.04 : 1.0;
        grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, pulse, 0.15));
        setGroupHighlight(grp, active);
      });
    },
  };
}

/* =========================================================================
 * MODULE 3: 3D TRADITIONAL HERBS EXPLORER (5 Composite Malaysian Herbs)
 * ========================================================================= */
export function buildHerbScene(herbId: HerbId): SceneBuildResult {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const partGroups = new Map<string, THREE.Object3D>();
  const basePositions = new Map<string, THREE.Vector3>();
  const disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture> = [];

  const woodTex = createWoodCanvasTexture('#DCB98E', '#B48B5B');
  disposables.push(woodTex);

  // Botanical wooden display coaster
  const coaster = new THREE.Mesh(
    trackGeo(disposables, new THREE.CylinderGeometry(1.9, 2.0, 0.18, 48)),
    trackMat(disposables, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 }))
  );
  coaster.position.y = -0.1;
  coaster.receiveShadow = true;
  root.add(coaster);

  const herbGroup = new THREE.Group();
  partGroups.set(herbId, herbGroup);
  basePositions.set(herbId, herbGroup.position.clone());

  if (herbId === 'ginger') {
    const skinTex = createOrganicSpeckleTexture('#CCA068', '#9D713B', true);
    disposables.push(skinTex);
    const skinMat = trackMat(disposables, new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.85 }));
    const cutMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xf4df9c, roughness: 0.45 }));

    const lobes: Array<{ p: [number, number, number]; r: number; len: number; rot: [number, number, number] }> = [
      { p: [-0.2, 0.3, 0], r: 0.34, len: 0.9, rot: [0.2, 0.1, Math.PI / 2 - 0.15] },
      { p: [0.55, 0.38, 0.14], r: 0.28, len: 0.65, rot: [0.1, -0.45, Math.PI / 2 - 0.45] },
      { p: [-0.62, 0.42, -0.22], r: 0.26, len: 0.52, rot: [-0.3, 0.4, 0.6] },
      { p: [0.12, 0.46, -0.34], r: 0.23, len: 0.5, rot: [0.7, 0.2, 0.35] },
      { p: [-0.1, 0.28, 0.42], r: 0.22, len: 0.4, rot: [-0.7, -0.2, 0.1] },
    ];
    lobes.forEach((l) => {
      const m = new THREE.Mesh(trackGeo(disposables, new THREE.CapsuleGeometry(l.r, l.len, 10, 18)), skinMat);
      m.position.set(...l.p);
      m.rotation.set(...l.rot);
      m.castShadow = true;
      herbGroup.add(m);
    });

    // Sliced ginger coins showing warm golden inside
    [[0.2, 0.1, 0.92], [0.68, 0.12, 0.85], [0.46, 0.22, 0.96]].forEach(([x, y, z], idx) => {
      const slice = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24)), cutMat);
      slice.position.set(x, y, z);
      slice.rotation.set(idx === 2 ? 0.55 : 0.04, idx * 0.6, idx === 2 ? -0.3 : 0);
      slice.castShadow = true;
      herbGroup.add(slice);
    });
  } else if (herbId === 'turmeric') {
    const skinTex = createOrganicSpeckleTexture('#C87924', '#8A4B10', true);
    disposables.push(skinTex);
    const skinMat = trackMat(disposables, new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.78 }));
    const cutMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xf7a214, roughness: 0.38 }));

    // Slender bright-orange turmeric rhizome fingers
    const fingers: Array<{ p: [number, number, number]; r: number; len: number; rot: [number, number, number] }> = [
      { p: [-0.25, 0.22, 0], r: 0.22, len: 1.05, rot: [0.05, 0.2, Math.PI / 2 - 0.08] },
      { p: [0.45, 0.25, -0.2], r: 0.18, len: 0.78, rot: [0.25, -0.5, Math.PI / 2 - 0.2] },
      { p: [-0.55, 0.26, 0.28], r: 0.16, len: 0.7, rot: [-0.2, 0.7, Math.PI / 2 - 0.15] },
      { p: [0.0, 0.35, -0.45], r: 0.15, len: 0.65, rot: [0.5, -0.2, 0.4] },
    ];
    fingers.forEach((f) => {
      const m = new THREE.Mesh(trackGeo(disposables, new THREE.CapsuleGeometry(f.r, f.len, 10, 16)), skinMat);
      m.position.set(...f.p);
      m.rotation.set(...f.rot);
      m.castShadow = true;
      herbGroup.add(m);
    });

    // Vibrant saffron-orange sliced disks
    [[0.4, 0.08, 0.78], [0.76, 0.1, 0.56], [0.56, 0.18, 0.68]].forEach(([x, y, z], idx) => {
      const disk = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.22, 0.22, 0.075, 22)), cutMat);
      disk.position.set(x, y, z);
      disk.rotation.set(idx === 2 ? 0.5 : 0.02, 0.3, idx === 2 ? 0.25 : 0);
      disk.castShadow = true;
      herbGroup.add(disk);
    });

    // Small sprouting turmeric leaf
    const leafMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x5d9d4e, roughness: 0.5, side: THREE.DoubleSide }));
    const shoot = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.35, 16, 12)), leafMat);
    shoot.scale.set(0.45, 0.08, 1.8);
    shoot.position.set(-0.75, 0.62, -0.35);
    shoot.rotation.set(-0.7, -0.3, 0.2);
    shoot.castShadow = true;
    herbGroup.add(shoot);
  } else if (herbId === 'lemongrass') {
    const baseMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xe9e4b9, roughness: 0.55 }));
    const stalkMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x8cb357, roughness: 0.48 }));
    const bladeMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x5d9444, roughness: 0.46, side: THREE.DoubleSide }));

    // Clustered stalks + bulbous pale base
    [[-0.22, 0, -0.1], [0.06, 0, 0.12], [0.22, 0, -0.12], [-0.08, 0, -0.22]].forEach(([x, _y, z], idx) => {
      const bulb = new THREE.Mesh(trackGeo(disposables, new THREE.CapsuleGeometry(0.14, 0.48, 8, 14)), baseMat);
      bulb.position.set(x, 0.32, z);
      bulb.rotation.set((idx - 1.5) * 0.08, 0, (idx - 1.5) * 0.09);
      bulb.castShadow = true;
      herbGroup.add(bulb);

      const upper = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.065, 0.11, 1.35, 12)), stalkMat);
      upper.position.set(x * 1.15, 1.12, z * 1.15);
      upper.rotation.set((idx - 1.5) * 0.09, 0, (idx - 1.5) * 0.1);
      upper.castShadow = true;
      herbGroup.add(upper);

      // Graceful arching blades
      for (let b = 0; b < 3; b++) {
        const ang = (idx * 1.4 + b * 2.1);
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x * 1.15, 1.65, z * 1.15),
          new THREE.Vector3(x + Math.cos(ang) * 0.42, 2.28, z + Math.sin(ang) * 0.42),
          new THREE.Vector3(x + Math.cos(ang) * 0.92, 1.95 - b * 0.15, z + Math.sin(ang) * 0.92),
        ]);
        const blade = new THREE.Mesh(trackGeo(disposables, new THREE.TubeGeometry(curve, 16, 0.032, 6, false)), bladeMat);
        blade.scale.set(1, 0.35, 1);
        blade.castShadow = true;
        herbGroup.add(blade);
      }
    });

    // Natural twine tie around stalks
    const tie = new THREE.Mesh(
      trackGeo(disposables, new THREE.TorusGeometry(0.36, 0.03, 10, 24)),
      trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0xb98c57, roughness: 0.9 }))
    );
    tie.rotation.x = Math.PI / 2;
    tie.position.y = 0.65;
    herbGroup.add(tie);
  } else if (herbId === 'pandan') {
    const leafMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x4b9445, roughness: 0.34, side: THREE.DoubleSide }));
    const darkMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x357234, roughness: 0.38, side: THREE.DoubleSide }));

    // Rosette of glossy tapered fragrant sword leaves
    const leafCount = 9;
    for (let i = 0; i < leafCount; i++) {
      const a = (i / leafCount) * Math.PI * 2;
      const tier = i % 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.06, 0.14, Math.sin(a) * 0.06),
        new THREE.Vector3(Math.cos(a) * (0.45 + tier * 0.15), 1.1 + tier * 0.25, Math.sin(a) * (0.45 + tier * 0.15)),
        new THREE.Vector3(Math.cos(a) * (1.28 + tier * 0.18), 0.72 + tier * 0.38, Math.sin(a) * (1.28 + tier * 0.18)),
      ]);
      const blade = new THREE.Mesh(
        trackGeo(disposables, new THREE.TubeGeometry(curve, 18, 0.12 - tier * 0.02, 5, false)),
        i % 2 === 0 ? leafMat : darkMat
      );
      blade.scale.set(1, 0.26, 1);
      blade.castShadow = true;
      herbGroup.add(blade);
    }

    // Iconic tied knotted pandan bundle sitting beside the rosette
    const knotMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x5aa64e, roughness: 0.36 }));
    const knot = new THREE.Mesh(trackGeo(disposables, new THREE.TorusKnotGeometry(0.24, 0.075, 48, 8, 2, 3)), knotMat);
    knot.position.set(0.92, 0.26, 0.65);
    knot.rotation.set(0.8, 0.2, 0.4);
    knot.castShadow = true;
    herbGroup.add(knot);
  } else {
    // PEGAGA (Centella asiatica): slender petioles + scalloped fan/kidney leaves
    const soilMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x735238, roughness: 0.95 }));
    const mound = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.75, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2)), soilMat);
    mound.scale.set(1.15, 0.32, 1.15);
    mound.position.y = 0.0;
    herbGroup.add(mound);

    const stemMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x78ad5a, roughness: 0.6 }));
    const leafMat = trackMat(disposables, new THREE.MeshStandardMaterial({ color: 0x589c4f, roughness: 0.42, side: THREE.DoubleSide }));

    // Kidney/fan leaf shape
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(-0.36, 0.02, -0.44, 0.45, -0.18, 0.56);
    shape.quadraticCurveTo(-0.08, 0.62, 0, 0.58);
    shape.quadraticCurveTo(0.08, 0.62, 0.18, 0.56);
    shape.bezierCurveTo(0.44, 0.45, 0.36, 0.02, 0, 0);
    const leafGeo = trackGeo(disposables, new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false }));
    leafGeo.rotateX(-Math.PI / 2);

    const spots: Array<[number, number, number, number]> = [
      [0, 1.08, 0, 1.15],
      [-0.55, 0.85, 0.32, 1.0],
      [0.58, 0.92, 0.25, 0.95],
      [-0.42, 0.98, -0.48, 0.92],
      [0.44, 0.82, -0.5, 0.9],
      [0.05, 0.72, 0.64, 0.88],
      [-0.75, 0.66, -0.1, 0.82],
    ];
    spots.forEach(([x, y, z, scale], idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.25, 0.15, z * 0.25),
        new THREE.Vector3(x * 0.68, y * 0.65, z * 0.68),
        new THREE.Vector3(x, y, z),
      ]);
      const stem = new THREE.Mesh(trackGeo(disposables, new THREE.TubeGeometry(curve, 12, 0.026, 6, false)), stemMat);
      stem.castShadow = true;
      herbGroup.add(stem);

      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.setScalar(scale);
      leaf.position.set(x, y, z);
      leaf.rotation.set(0.18 + (idx % 2) * 0.12, Math.atan2(x, z) + Math.PI, (idx - 3) * 0.08);
      leaf.castShadow = true;
      herbGroup.add(leaf);
    });
  }

  tagInteractiveTree(herbGroup, herbId, interactables);
  root.add(herbGroup);

  return {
    root,
    interactables,
    partGroups,
    basePositions,
    disposables,
    animate: (elapsed, selectedId) => {
      herbGroup.position.y = Math.sin(elapsed * 1.6) * 0.045;
      setGroupHighlight(herbGroup, selectedId === herbId);
    },
  };
}
