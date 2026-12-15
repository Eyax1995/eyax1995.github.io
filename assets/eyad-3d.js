/* ==========================================================================
   EYAX249® — Ultra-Crisp Studio Pixar 3D Interactive Turntable & Game Engine
   - Zero-distortion, razor-sharp Pixar feature-film character rendering
     (no bumpy normal-map lumps, no nose/glasses warp, true skin & white-shirt colors)
   - Custom GLSL Studio Silhouette-Rim Shader: preserves 100% crisp Pixar face & shirt
     clarity while painting sleek Studio / Cyber / Gold rim light strictly along edges
   - Smooth 360° Interactive Turntable (Front 0° -> +90° Profile -> 180° Back -> -90° Profile)
     via drag/touch/WASD/arrows/Auto-Spin + 3 Pixar Stances (Growth / Strategy / Wave)
   - Aspect-ratio-aware framing so curly hair crown never touches navbar and tablet
     never overlaps hero buttons on square or widescreen displays
   - Real 3D WebGL2 holographic pedestal, orbiting 3D golden rings, rising growth sparks,
     volumetric dust particles, raycast click shockwave pulse, and 60 FPS performance
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';

export function mountEyad3D(canvas, callbacks = {}) {
  if (!canvas) return null;

  const assetBase = callbacks.assetBase || './assets/pixar3d/';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Renderer ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable:', err);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.NoToneMapping; // Preserves exact Pixar studio grading & crisp pure white shirt!
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  /* ---------- Scene & Camera ---------- */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080b);

  const camera = new THREE.PerspectiveCamera(31, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.25, 6.2);

  /* ---------- 3D Lights (Strictly for 3D Holographic Props & Pedestal) ---------- */
  const propAmb = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(propAmb);
  const propKey = new THREE.DirectionalLight(0xfff4e0, 2.2);
  propKey.position.set(3, 4, 4);
  scene.add(propKey);

  const LIGHTING_THEMES = {
    studio: {
      bg: 0x07080b,
      rim: 0xf2cfa0, rimStrength: 0.22,
      hudRing: 0xd4af7a,
      holo: 0xf0c97e,
      aura: 0xd4af7a, auraInt: 0.22
    },
    cyber: {
      bg: 0x040914,
      rim: 0x22d3ee, rimStrength: 0.42,
      hudRing: 0x22d3ee,
      holo: 0x38f2d8,
      aura: 0x0ea5e9, auraInt: 0.34
    },
    gold: {
      bg: 0x0a0704,
      rim: 0xf5b841, rimStrength: 0.38,
      hudRing: 0xf5b841,
      holo: 0xffd275,
      aura: 0xd99b26, auraInt: 0.32
    }
  };

  /* ---------- World Stage Root ---------- */
  const worldStage = new THREE.Group();
  scene.add(worldStage);

  /* ---------- Holographic Game Lobby Pedestal ---------- */
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.y = -1.30;
  worldStage.add(pedestalGroup);

  const floorDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 64),
    new THREE.MeshBasicMaterial({
      color: 0x0d1017,
      transparent: true,
      opacity: 0.72
    })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  pedestalGroup.add(floorDisc);

  const hudRingMat = new THREE.MeshBasicMaterial({
    color: 0xd4af7a, transparent: true, opacity: 0.65, side: THREE.DoubleSide
  });
  const hudRing1 = new THREE.Mesh(new THREE.RingGeometry(0.90, 0.935, 96), hudRingMat);
  hudRing1.rotation.x = -Math.PI / 2;
  hudRing1.position.y = 0.008;
  pedestalGroup.add(hudRing1);

  const hudRing2Mat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.22, side: THREE.DoubleSide
  });
  const hudRing2 = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.195, 96), hudRing2Mat);
  hudRing2.rotation.x = -Math.PI / 2;
  hudRing2.position.y = 0.006;
  pedestalGroup.add(hudRing2);

  const ticksGroup = new THREE.Group();
  ticksGroup.position.y = 0.01;
  const tickGeo = new THREE.PlaneGeometry(0.022, 0.1);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tMesh = new THREE.Mesh(tickGeo, i % 6 === 0 ? hudRingMat : hudRing2Mat);
    tMesh.rotation.x = -Math.PI / 2;
    tMesh.rotation.z = -a;
    tMesh.position.set(Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05);
    ticksGroup.add(tMesh);
  }
  pedestalGroup.add(ticksGroup);

  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xe8c794, transparent: true, opacity: 0, side: THREE.DoubleSide
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.50, 64), pulseMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.016;
  pedestalGroup.add(pulseRing);

  /* ==========================================================================
     ULTRA-CRISP PIXAR 3D CHARACTER + EDGE-ONLY STUDIO RIM SHADER
     ========================================================================== */
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');

  const VIEWS = ['growth_0', 'growth_r90', 'growth_back', 'growth_l90', 'strategy_0', 'wave_0'];
  const texCache = {};
  let loadedCount = 0;

  VIEWS.forEach((key) => {
    const tex = texLoader.load(`${assetBase}${key}.webp`, () => {
      loadedCount++;
      if (key === 'growth_0' && callbacks.onModelLoaded) callbacks.onModelLoaded();
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texCache[key] = tex;
  });

  const charGeo = new THREE.PlaneGeometry(2.40, 3.20, 1, 1);

  const characterRig = new THREE.Group();
  characterRig.position.set(0, 0.14, 0);
  worldStage.add(characterRig);

  /* Custom Studio Shader: 100% razor-sharp un-warped Pixar texture + clean edge-only rim glow */
  function createCrispLayer(renderOrder) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: texCache.growth_0 },
        uOpacity: { value: renderOrder === 2 ? 1.0 : 0.0 },
        uRimColor: { value: new THREE.Color(0xf2cfa0) },
        uRimStrength: { value: 0.22 },
        uLightDir: { value: new THREE.Vector2(0.0, 0.2) },
        uFlash: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uOpacity;
        uniform vec3 uRimColor;
        uniform float uRimStrength;
        uniform vec2 uLightDir;
        uniform float uFlash;
        varying vec2 vUv;

        void main() {
          vec4 c = texture2D(uMap, vUv);
          if (c.a < 0.015) discard;

          // Sample neighbor alpha strictly to find outer silhouette rim (never touches inner face!)
          vec2 px = vec2(0.0045, 0.0034);
          float aL = texture2D(uMap, vUv - vec2(px.x, 0.0)).a;
          float aR = texture2D(uMap, vUv + vec2(px.x, 0.0)).a;
          float aU = texture2D(uMap, vUv + vec2(0.0, px.y)).a;
          float aD = texture2D(uMap, vUv - vec2(0.0, px.y)).a;
          float edge = clamp(1.0 - min(min(aL, aR), min(aU, aD)), 0.0, 1.0);

          // Directional rim bias driven subtly by live cursor position
          vec2 grad = normalize(vec2(aR - aL, aU - aD) + 1e-4);
          float dirBias = 0.55 + 0.45 * clamp(dot(-grad, normalize(uLightDir + vec2(0.001, 0.4))), 0.0, 1.0);

          // Subtle crisp specular highlight on silhouette edge only — face & white shirt stay 100% pure!
          vec3 col = c.rgb + uRimColor * (edge * dirBias * (uRimStrength + uFlash * 0.45));
          col = clamp(col, 0.0, 1.0);
          gl_FragColor = vec4(col, c.a * uOpacity);
          #include <colorspace_fragment>
        }
      `
    });
    const mesh = new THREE.Mesh(charGeo, mat);
    mesh.renderOrder = renderOrder;
    return { mesh, mat, key: 'growth_0' };
  }

  const layerA = createCrispLayer(2);
  const layerB = createCrispLayer(1);
  characterRig.add(layerB.mesh);
  characterRig.add(layerA.mesh);

  function bindLayer(layer, key) {
    if (layer.key === key || !texCache[key]) return;
    layer.key = key;
    layer.mat.uniforms.uMap.value = texCache[key];
  }

  /* Soft Radial Studio Backlight Glow behind Character */
  const auraMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(0xd4af7a) },
      uIntensity: { value: 0.22 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        float d = length((vUv - vec2(0.5, 0.46)) * vec2(1.15, 0.92));
        float glow = smoothstep(0.62, 0.06, d) * uIntensity;
        gl_FragColor = vec4(uColor, glow);
      }
    `
  });
  const auraPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.8), auraMat);
  auraPlane.position.set(0, 0.20, -0.45);
  worldStage.add(auraPlane);

  /* ==========================================================================
     REAL-TIME 3D INTERACTIVE HOLOGRAPHIC PROPS (ORBITING IN 3D SPACE!)
     ========================================================================== */
  const metalGoldMat = new THREE.MeshStandardMaterial({
    color: 0xecc77c,
    roughness: 0.18,
    metalness: 0.94,
    emissive: 0x6b4712,
    emissiveIntensity: 0.35
  });

  const holoMat = new THREE.MeshStandardMaterial({
    color: 0xf5d48a,
    emissive: 0xf0be60,
    emissiveIntensity: 1.75,
    roughness: 0.15,
    metalness: 0.3,
    transparent: true,
    opacity: 0.92
  });

  /* Real 3D Holographic Orbiting Rings for Strategy Stance */
  const strategyFx = new THREE.Group();
  strategyFx.position.set(-0.72, 0.46, 0.32);
  strategyFx.scale.setScalar(0.001);
  characterRig.add(strategyFx);

  const orbRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.007, 12, 48), holoMat);
  const orbRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.005, 10, 48), metalGoldMat);
  strategyFx.add(orbRing1, orbRing2);

  const orbSats = [];
  for (let i = 0; i < 4; i++) {
    const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), holoMat);
    strategyFx.add(sat);
    orbSats.push(sat);
  }

  /* Real 3D Rising Energy Sparks for Growth Stance */
  const sparkCount = 26;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkPhase = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3 + 0] = -0.54 + (Math.random() - 0.5) * 0.48;
    sparkPos[i * 3 + 1] = -0.18 + Math.random() * 0.62;
    sparkPos[i * 3 + 2] = 0.24 + (Math.random() - 0.5) * 0.22;
    sparkPhase[i] = Math.random() * Math.PI * 2;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xf5d48a, size: 0.034, transparent: true, opacity: 0.82, depthWrite: false
  });
  const growthSparks = new THREE.Points(sparkGeo, sparkMat);
  characterRig.add(growthSparks);

  /* Floating 3D Volumetric Spatial Dust Particles */
  const pCount = 150;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3 + 0] = (Math.random() - 0.5) * 9;
    pPos[i * 3 + 1] = Math.random() * 4.6 - 1.5;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 6.5 - 0.2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xe8d5b5, size: 0.026, transparent: true, opacity: 0.52, depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ==========================================================================
     RESPONSIVE ASPECT-AWARE LAYOUT + GAME CONTROLS & ANIMATION LOOP
     ========================================================================== */
  const state = {
    stance: 'growth',
    theme: 'studio',
    autoSpin: false,
    orbitYaw: 0,
    targetYaw: 0,
    orbitPitch: 0.02,
    targetPitch: 0.02,
    zoom: 6.2,
    targetZoom: 6.2,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    stageX: 0,
    targetStageX: 0,
    stageScale: 0.90,
    targetStageScale: 0.90,
    pulseT: 0,
    bounceT: 0,
    stanceBlend: 1.0,
    prevFrontKey: 'growth_0',
    heroVisible: true,
    tabHidden: false
  };

  function computeLayout() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;
    if (w < 768) {
      return { x: 0, scale: 0.78 };
    }
    const dirSign = document.documentElement.dir === 'rtl' ? -1 : 1;
    // Scale gracefully on square/narrow desktop viewports so hair clears navbar & tablet clears hero buttons
    const xOffset = clamp(aspect * 0.72, 0.78, 1.24) * dirSign;
    const sc = clamp(0.70 + (aspect - 0.9) * 0.28, 0.76, 0.94);
    return { x: xOffset, scale: sc };
  }

  const initLayout = computeLayout();
  state.stageX = state.targetStageX = initLayout.x;
  state.stageScale = state.targetStageScale = initLayout.scale;
  worldStage.position.x = state.stageX;
  worldStage.scale.setScalar(state.stageScale);

  function applyTheme(name) {
    const th = LIGHTING_THEMES[name] || LIGHTING_THEMES.studio;
    state.theme = name;
    scene.background.setHex(th.bg);
    [layerA, layerB].forEach((l) => {
      l.mat.uniforms.uRimColor.value.setHex(th.rim);
      l.mat.uniforms.uRimStrength.value = th.rimStrength;
    });
    hudRingMat.color.setHex(th.hudRing);
    pulseMat.color.setHex(th.hudRing);
    holoMat.color.setHex(th.holo);
    holoMat.emissive.setHex(th.holo);
    sparkMat.color.setHex(th.holo);
    pMat.color.setHex(th.holo);
    auraMat.uniforms.uColor.value.setHex(th.aura);
    auraMat.uniforms.uIntensity.value = th.auraInt;
  }

  function triggerPulse() {
    state.pulseT = 1.0;
    state.bounceT = 1.0;
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = false, moved = false, startX = 0, startY = 0, downYaw = 0, downPitch = 0;

  window.addEventListener('pointermove', (e) => {
    state.pointerX = clamp((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
    state.pointerY = clamp((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
    if (dragging) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 5) moved = true;
      state.targetYaw = downYaw + dx * 0.0095;
      state.targetPitch = clamp(downPitch + dy * 0.0040, -0.18, 0.28);
    }
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; moved = false;
    startX = e.clientX; startY = e.clientY;
    downYaw = state.targetYaw; downPitch = state.targetPitch;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = 'grab';
    if (!moved && e) {
      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.intersectObject(layerA.mesh, false).length > 0) {
        triggerPulse();
        if (callbacks.onCharacterClick) callbacks.onCharacterClick();
      }
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', () => { dragging = false; canvas.style.cursor = 'grab'; });

  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    keys[e.key.toLowerCase()] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    const l = computeLayout();
    state.targetStageX = l.x;
    state.targetStageScale = l.scale;
  });

  const heroEl = document.getElementById('hero');
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => { state.heroVisible = es[0].isIntersecting; }, { rootMargin: '120px' }).observe(heroEl);
  }
  document.addEventListener('visibilitychange', () => { state.tabHidden = document.hidden; });

  function getFrontKeyForStance(stance) {
    if (stance === 'strategy') return 'strategy_0';
    if (stance === 'wave') return 'wave_0';
    return 'growth_0';
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  function updateTurntableFrames(yaw, dt) {
    const TAU = Math.PI * 2;
    const normYaw = ((yaw % TAU) + TAU) % TAU;
    const frontKey = getFrontKeyForStance(state.stance);

    const ring = [frontKey, 'growth_l90', 'growth_back', 'growth_r90'];
    const sector = normYaw / (Math.PI * 0.5);
    const idx0 = Math.floor(sector) % 4;
    const idx1 = (idx0 + 1) % 4;
    const frac = sector - Math.floor(sector);

    const blend = smoothstep(0.22, 0.78, frac);
    const key0 = ring[idx0];
    const key1 = ring[idx1];

    if (idx0 === 0 && blend < 0.02 && state.stanceBlend < 1.0) {
      state.stanceBlend = Math.min(1.0, state.stanceBlend + dt * 4.5);
      bindLayer(layerB, state.prevFrontKey);
      bindLayer(layerA, frontKey);
      layerA.mat.uniforms.uOpacity.value = state.stanceBlend;
      layerB.mat.uniforms.uOpacity.value = 1.0 - state.stanceBlend;
    } else {
      bindLayer(layerA, key0);
      bindLayer(layerB, key1);
      layerA.mat.uniforms.uOpacity.value = 1.0 - blend;
      layerB.mat.uniforms.uOpacity.value = blend;
    }

    const quadrantOffset = (frac > 0.5 ? frac - 1.0 : frac) * (Math.PI * 0.5);
    const localMeshYaw = clamp(quadrantOffset * 0.24, -0.22, 0.22);
    return { localMeshYaw, isNearFront: (normYaw < 0.50 || normYaw > TAU - 0.50) };
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!state.heroVisible || state.tabHidden) { clock.getDelta(); return; }

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (keys['arrowleft'] || keys['a']) state.targetYaw -= dt * 1.8;
    if (keys['arrowright'] || keys['d']) state.targetYaw += dt * 1.8;
    if (keys['arrowup'] || keys['w']) state.targetPitch = clamp(state.targetPitch + dt * 0.8, -0.18, 0.28);
    if (keys['arrowdown'] || keys['s']) state.targetPitch = clamp(state.targetPitch - dt * 0.8, -0.18, 0.28);
    if (state.autoSpin && !dragging && !reduced) state.targetYaw += dt * 0.65;

    const damp = 1 - Math.exp(-8 * dt);
    state.orbitYaw = lerp(state.orbitYaw, state.targetYaw, damp);
    state.orbitPitch = lerp(state.orbitPitch, state.targetPitch, damp);
    state.zoom = lerp(state.zoom, state.targetZoom, damp);
    state.smoothPointerX = lerp(state.smoothPointerX, state.pointerX, damp);
    state.smoothPointerY = lerp(state.smoothPointerY, state.pointerY, damp);
    state.stageX = lerp(state.stageX, state.targetStageX, 1 - Math.exp(-6 * dt));
    state.stageScale = lerp(state.stageScale, state.targetStageScale, 1 - Math.exp(-6 * dt));
    worldStage.position.x = state.stageX;
    worldStage.scale.setScalar(state.stageScale);

    const camY = 0.25 + Math.sin(state.orbitPitch) * 0.95;
    const camZ = Math.cos(state.orbitPitch) * state.zoom;
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, 0.08, 0);

    const { localMeshYaw, isNearFront } = updateTurntableFrames(state.orbitYaw, dt);
    const breathe = reduced ? 0 : Math.sin(t * 2.0);
    const bounce = state.bounceT > 0 ? Math.sin(state.bounceT * Math.PI) * 0.07 : 0;

    characterRig.position.y = 0.14 + breathe * 0.018 + bounce;
    const scalePulse = 1.0 + breathe * 0.006 + bounce * 0.16;
    characterRig.scale.set(scalePulse, scalePulse, 1.0);

    // Subtle crisp 3D perspective tilt tracking cursor (zero face distortion!)
    const lookYaw = clamp(state.smoothPointerX * 0.14 - state.stageX * 0.03, -0.18, 0.18);
    const lookPitch = clamp(state.smoothPointerY * 0.08, -0.10, 0.10);
    characterRig.rotation.y = lerp(characterRig.rotation.y, localMeshYaw + lookYaw, damp);
    characterRig.rotation.x = lerp(characterRig.rotation.x, lookPitch - state.orbitPitch * 0.20, damp);
    characterRig.rotation.z = lerp(characterRig.rotation.z, -lookYaw * 0.05 + (state.stance === 'wave' ? Math.sin(t * 3.0) * 0.012 : 0), damp);

    // Update silhouette rim direction & click flash on both shader layers
    [layerA, layerB].forEach((l) => {
      l.mat.uniforms.uLightDir.value.set(state.smoothPointerX, -state.smoothPointerY + 0.25);
      l.mat.uniforms.uFlash.value = state.pulseT;
    });

    pedestalGroup.rotation.y = state.orbitYaw;
    ticksGroup.rotation.y = t * 0.24;
    hudRing2.rotation.z = -t * 0.15;

    const showStrat = state.stance === 'strategy' && isNearFront ? 1.0 : 0.001;
    const sStrat = lerp(strategyFx.scale.x, showStrat, damp);
    strategyFx.scale.setScalar(sStrat);
    strategyFx.visible = sStrat > 0.02;
    if (strategyFx.visible) {
      strategyFx.position.y = 0.46 + Math.sin(t * 2.2) * 0.04;
      orbRing1.rotation.set(t * 1.1, t * 0.8, 0.2);
      orbRing2.rotation.set(-t * 0.7, t * 1.2, 0.6);
      orbSats.forEach((sat, idx) => {
        const a = t * 1.7 + idx * (Math.PI * 0.5);
        sat.position.set(Math.cos(a) * 0.42, Math.sin(a * 1.4) * 0.14, Math.sin(a) * 0.42);
        sat.rotation.set(t * 2.1, t * 1.6, 0);
      });
    }

    growthSparks.visible = state.stance === 'growth' && isNearFront && !reduced;
    if (growthSparks.visible) {
      const posAttr = sparkGeo.attributes.position;
      for (let i = 0; i < sparkCount; i++) {
        let y = posAttr.getY(i) + dt * 0.26;
        if (y > 0.54) y = -0.20;
        posAttr.setY(i, y);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(t * 2.0 + sparkPhase[i]) * dt * 0.035);
      }
      posAttr.needsUpdate = true;
    }

    if (state.pulseT > 0) {
      state.pulseT = Math.max(0, state.pulseT - dt * 1.45);
      const p = 1 - state.pulseT;
      pulseRing.scale.setScalar(1 + p * 3.5);
      pulseMat.opacity = state.pulseT * 0.88;
    }
    if (state.bounceT > 0) state.bounceT = Math.max(0, state.bounceT - dt * 2.2);

    if (!reduced) {
      particles.rotation.y = t * 0.035;
      particles.position.y = Math.sin(t * 0.4) * 0.08;
    }

    renderer.render(scene, camera);
  }

  animate();

  return {
    setStance(s) {
      if (state.stance !== s) {
        state.prevFrontKey = getFrontKeyForStance(state.stance);
        state.stance = s;
        state.stanceBlend = 0.0;
      }
      const TAU = Math.PI * 2;
      state.targetYaw = Math.round(state.targetYaw / TAU) * TAU;
      triggerPulse();
    },
    setTheme(name) { applyTheme(name); triggerPulse(); },
    toggleSpin() { state.autoSpin = !state.autoSpin; return state.autoSpin; },
    zoomBy(delta) { state.targetZoom = clamp(state.targetZoom + delta, 4.2, 7.6); },
    resetCamera() {
      state.targetYaw = 0; state.targetPitch = 0.02; state.targetZoom = 6.2; state.autoSpin = false;
      triggerPulse();
    },
    updateLayout() {
      const l = computeLayout();
      state.targetStageX = l.x;
      state.targetStageScale = l.scale;
    },
    triggerPulse,
    isLoaded() { return loadedCount >= 1; }
  };
}
