/* ==========================================================================
   EYAX249® — Photoreal Pixar 3D Volumetric Depth + 360° Turntable Game Engine
   Real-Time WebGL2 Three.js Architecture:
   - Subdivided 3D depth-displaced mesh (displacementMap + tangent-space normalMap)
     driving photoreal Pixar feature-film character renders (tailored white shirt
     + midnight-navy blazer + curly hair + round glasses)
   - Seamless 360° Interactive Turntable (Front 0° -> +90° Profile -> 180° Back -> -90° Profile)
     with damped perspective drag/touch/WASD/Auto-Spin & smooth cross-blending
   - Real-time dynamic 3D studio lighting themes (Studio / Cyber / Gold) & cursor
     spotlight sweeping across the normal-mapped face, white shirt, and blazer
   - 3 Interactive Game Stances (Growth / Strategy / Wave) with live 3D holographic
     props (orbital golden astrolabe rings, rising growth sparks, holographic lobby pedestal)
   - Raycast click-on-character shockwave reaction, zoom, and bilingual RTL/LTR layout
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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  /* ---------- Scene & Camera ---------- */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080b);
  scene.fog = new THREE.FogExp2(0x07080b, 0.042);

  const camera = new THREE.PerspectiveCamera(31, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.32, 6.05);

  /* ---------- Dynamic Multi-Light 3D Game Studio Rig ---------- */
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.32);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.15);
  keyLight.position.set(2.8, 3.6, 4.2);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xe8c488, 14, 14);
  rimLight.position.set(-2.6, 2.2, 1.4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x7ca8e0, 6.5, 13);
  fillLight.position.set(2.8, 1.1, 1.6);
  scene.add(fillLight);

  const cursorLight = new THREE.PointLight(0xf2d3a0, 8.5, 9.5);
  cursorLight.position.set(0, 0.8, 2.6);
  scene.add(cursorLight);

  const LIGHTING_THEMES = {
    studio: {
      bg: 0x07080b,
      ambColor: 0xffffff, ambInt: 1.32,
      key: 0xfff4e6, keyInt: 1.15,
      rim: 0xe8c488, rimInt: 14,
      fill: 0x7ca8e0, fillInt: 6.5,
      cursor: 0xf2d3a0, cursorInt: 8.5,
      tint: 0xffffff,
      hudRing: 0xd4af7a,
      holo: 0xf0c97e
    },
    cyber: {
      bg: 0x040914,
      ambColor: 0xbadfff, ambInt: 1.18,
      key: 0xccf4ff, keyInt: 1.25,
      rim: 0x22d3ee, rimInt: 32,
      fill: 0x38bdf8, fillInt: 16,
      cursor: 0x2dd4bf, cursorInt: 18,
      tint: 0xdaf4ff,
      hudRing: 0x22d3ee,
      holo: 0x38f2d8
    },
    gold: {
      bg: 0x0a0704,
      ambColor: 0xffeed4, ambInt: 1.25,
      key: 0xffdfa8, keyInt: 1.45,
      rim: 0xf5b841, rimInt: 28,
      fill: 0xd98a2b, fillInt: 12,
      cursor: 0xffd275, cursorInt: 14,
      tint: 0xfff3de,
      hudRing: 0xf5b841,
      holo: 0xffd275
    }
  };

  /* ---------- World Stage Root ---------- */
  const worldStage = new THREE.Group();
  scene.add(worldStage);

  /* ---------- Holographic Game Lobby Pedestal ---------- */
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.y = -1.34;
  worldStage.add(pedestalGroup);

  const floorDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      roughness: 0.35,
      metalness: 0.45,
      transparent: true,
      opacity: 0.88
    })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  pedestalGroup.add(floorDisc);

  const hudRingMat = new THREE.MeshBasicMaterial({
    color: 0xd4af7a, transparent: true, opacity: 0.62, side: THREE.DoubleSide
  });
  const hudRing1 = new THREE.Mesh(new THREE.RingGeometry(0.92, 0.955, 96), hudRingMat);
  hudRing1.rotation.x = -Math.PI / 2;
  hudRing1.position.y = 0.008;
  pedestalGroup.add(hudRing1);

  const hudRing2Mat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.2, side: THREE.DoubleSide
  });
  const hudRing2 = new THREE.Mesh(new THREE.RingGeometry(1.22, 1.235, 96), hudRing2Mat);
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
    tMesh.position.set(Math.sin(a) * 1.08, 0, Math.cos(a) * 1.08);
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
     PHOTOREAL PIXAR 3D VOLUMETRIC DEPTH-DISPLACED CHARACTER RIG
     ========================================================================== */
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');

  const VIEWS = ['growth_0', 'growth_r90', 'growth_back', 'growth_l90', 'strategy_0', 'wave_0'];
  const texCache = {};
  let loadedCount = 0;

  function loadViewSet(key) {
    const albedo = texLoader.load(`${assetBase}${key}.webp`, () => {
      loadedCount++;
      if (key === 'growth_0' && callbacks.onModelLoaded) callbacks.onModelLoaded();
    });
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const depth = texLoader.load(`${assetBase}${key}_depth.webp`);
    const normal = texLoader.load(`${assetBase}${key}_normal.webp`);
    texCache[key] = { albedo, depth, normal };
  }
  VIEWS.forEach(loadViewSet);

  // High-resolution subdivided 3D relief plane (sculpted smoothly in Z via depth map!)
  const charGeo = new THREE.PlaneGeometry(2.58, 3.44, 72, 96);

  const characterRig = new THREE.Group();
  characterRig.position.set(0, 0.36, 0);
  worldStage.add(characterRig);

  function createVolumetricLayer(renderOrder) {
    const mat = new THREE.MeshStandardMaterial({
      map: texCache.growth_0.albedo,
      displacementMap: texCache.growth_0.depth,
      displacementScale: 0.44,
      displacementBias: -0.14,
      normalMap: texCache.growth_0.normal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.62,
      metalness: 0.04,
      transparent: true,
      opacity: renderOrder === 1 ? 1.0 : 0.0,
      depthWrite: false,
      alphaTest: 0.01,
      side: THREE.FrontSide
    });
    const mesh = new THREE.Mesh(charGeo, mat);
    mesh.renderOrder = renderOrder;
    return { mesh, mat, key: 'growth_0' };
  }

  const layerA = createVolumetricLayer(2);
  const layerB = createVolumetricLayer(1);
  characterRig.add(layerB.mesh);
  characterRig.add(layerA.mesh);

  function bindLayer(layer, key) {
    if (layer.key === key || !texCache[key]) return;
    layer.key = key;
    layer.mat.map = texCache[key].albedo;
    layer.mat.displacementMap = texCache[key].depth;
    layer.mat.normalMap = texCache[key].normal;
    layer.mat.needsUpdate = true;
  }

  // Subtle rim aura disc behind the character matching lighting theme
  const auraMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(0xd4af7a) },
      uIntensity: { value: 0.28 }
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
        float glow = smoothstep(0.62, 0.08, d) * uIntensity;
        gl_FragColor = vec4(uColor, glow);
      }
    `
  });
  const auraPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.9), auraMat);
  auraPlane.position.set(0, 0.30, -0.35);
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
  strategyFx.position.set(-0.76, 0.50, 0.38);
  strategyFx.scale.setScalar(0.001);
  characterRig.add(strategyFx);

  const orbRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.007, 12, 48), holoMat);
  const orbRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.005, 10, 48), metalGoldMat);
  strategyFx.add(orbRing1, orbRing2);

  const orbSats = [];
  for (let i = 0; i < 4; i++) {
    const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), holoMat);
    strategyFx.add(sat);
    orbSats.push(sat);
  }

  /* Real 3D Rising Energy Sparks for Growth Stance */
  const sparkCount = 28;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkPhase = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3 + 0] = -0.58 + (Math.random() - 0.5) * 0.55;
    sparkPos[i * 3 + 1] = -0.18 + Math.random() * 0.65;
    sparkPos[i * 3 + 2] = 0.28 + (Math.random() - 0.5) * 0.25;
    sparkPhase[i] = Math.random() * Math.PI * 2;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xf5d48a, size: 0.036, transparent: true, opacity: 0.85, depthWrite: false
  });
  const growthSparks = new THREE.Points(sparkGeo, sparkMat);
  characterRig.add(growthSparks);

  /* Floating 3D Volumetric Spatial Dust Particles */
  const pCount = 170;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3 + 0] = (Math.random() - 0.5) * 9;
    pPos[i * 3 + 1] = Math.random() * 4.6 - 1.5;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 6.5 - 0.2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xe8d5b5, size: 0.028, transparent: true, opacity: 0.58, depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ==========================================================================
     INTERACTIVE GAME STATE, 360° TURNTABLE BLENDING, CONTROLS & ANIMATION
     ========================================================================== */
  const state = {
    stance: 'growth',
    theme: 'studio',
    autoSpin: false,
    orbitYaw: 0,
    targetYaw: 0,
    orbitPitch: 0.03,
    targetPitch: 0.03,
    zoom: 6.05,
    targetZoom: 6.05,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    stageX: 0,
    targetStageX: 0,
    pulseT: 0,
    bounceT: 0,
    stanceBlend: 1.0,
    prevFrontKey: 'growth_0',
    heroVisible: true,
    tabHidden: false
  };

  function computeStageX() {
    if (window.innerWidth < 768) return 0;
    return document.documentElement.dir === 'rtl' ? -1.16 : 1.16;
  }
  state.stageX = state.targetStageX = computeStageX();
  worldStage.position.x = state.stageX;

  function applyTheme(name) {
    const th = LIGHTING_THEMES[name] || LIGHTING_THEMES.studio;
    state.theme = name;
    scene.background.setHex(th.bg);
    scene.fog.color.setHex(th.bg);
    ambientLight.color.setHex(th.ambColor); ambientLight.intensity = th.ambInt;
    keyLight.color.setHex(th.key); keyLight.intensity = th.keyInt;
    rimLight.color.setHex(th.rim); rimLight.intensity = th.rimInt;
    fillLight.color.setHex(th.fill); fillLight.intensity = th.fillInt;
    cursorLight.color.setHex(th.cursor); cursorLight.intensity = th.cursorInt;
    layerA.mat.color.setHex(th.tint);
    layerB.mat.color.setHex(th.tint);
    hudRingMat.color.setHex(th.hudRing);
    pulseMat.color.setHex(th.hudRing);
    holoMat.color.setHex(th.holo);
    holoMat.emissive.setHex(th.holo);
    sparkMat.color.setHex(th.holo);
    pMat.color.setHex(th.holo);
    auraMat.uniforms.uColor.value.setHex(th.hudRing);
    auraMat.uniforms.uIntensity.value = name === 'studio' ? 0.24 : 0.42;
  }

  function triggerPulse() {
    state.pulseT = 1.0;
    state.bounceT = 1.0;
  }

  /* Raycaster & Pointer Drag Orbit */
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
      state.targetPitch = clamp(downPitch + dy * 0.0045, -0.22, 0.34);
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
    state.targetStageX = computeStageX();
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

  /* Normalize angle to [0, 2π) and compute 360° turntable keyframe blend */
  function updateTurntableFrames(yaw, dt) {
    const TAU = Math.PI * 2;
    const normYaw = ((yaw % TAU) + TAU) % TAU; // 0 = front, π/2 = right-drag (faces right = l90), π = back, 3π/2 = left-drag (faces left = r90)
    const frontKey = getFrontKeyForStance(state.stance);

    // 4-quadrant 360° turntable ring: [0: front, 1: l90 (facing right), 2: back, 3: r90 (facing left)]
    const ring = [frontKey, 'growth_l90', 'growth_back', 'growth_r90'];
    const sector = (normYaw / (Math.PI * 0.5));
    const idx0 = Math.floor(sector) % 4;
    const idx1 = (idx0 + 1) % 4;
    const frac = sector - Math.floor(sector);

    // Smooth S-curve crossfade centered between quadrants while holding crisp focus near each keyframe
    const blend = smoothstep(0.18, 0.82, frac);
    const key0 = ring[idx0];
    const key1 = ring[idx1];

    // If near front (idx0===0 && frac < 0.15) and stance recently changed, crossfade cleanly between stances
    if (idx0 === 0 && blend < 0.02 && state.stanceBlend < 1.0) {
      state.stanceBlend = Math.min(1.0, state.stanceBlend + dt * 4.5);
      bindLayer(layerB, state.prevFrontKey);
      bindLayer(layerA, frontKey);
      layerA.mat.opacity = state.stanceBlend;
      layerB.mat.opacity = 1.0 - state.stanceBlend;
    } else {
      bindLayer(layerA, key0);
      bindLayer(layerB, key1);
      layerA.mat.opacity = 1.0 - blend;
      layerB.mat.opacity = blend;
    }

    // Subtle real 3D mesh tilt within each quadrant so dragging feels physically continuous in 3D!
    const quadrantOffset = (frac > 0.5 ? frac - 1.0 : frac) * (Math.PI * 0.5);
    const localMeshYaw = clamp(quadrantOffset * 0.34, -0.30, 0.30);
    return { localMeshYaw, isNearFront: (normYaw < 0.55 || normYaw > TAU - 0.55) };
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!state.heroVisible || state.tabHidden) { clock.getDelta(); return; }

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (keys['arrowleft'] || keys['a']) state.targetYaw -= dt * 1.8;
    if (keys['arrowright'] || keys['d']) state.targetYaw += dt * 1.8;
    if (keys['arrowup'] || keys['w']) state.targetPitch = clamp(state.targetPitch + dt * 0.9, -0.22, 0.34);
    if (keys['arrowdown'] || keys['s']) state.targetPitch = clamp(state.targetPitch - dt * 0.9, -0.22, 0.34);
    if (state.autoSpin && !dragging && !reduced) state.targetYaw += dt * 0.65;

    const damp = 1 - Math.exp(-8 * dt);
    state.orbitYaw = lerp(state.orbitYaw, state.targetYaw, damp);
    state.orbitPitch = lerp(state.orbitPitch, state.targetPitch, damp);
    state.zoom = lerp(state.zoom, state.targetZoom, damp);
    state.smoothPointerX = lerp(state.smoothPointerX, state.pointerX, damp);
    state.smoothPointerY = lerp(state.smoothPointerY, state.pointerY, damp);
    state.stageX = lerp(state.stageX, state.targetStageX, 1 - Math.exp(-6 * dt));
    worldStage.position.x = state.stageX;

    // Camera elevation & zoom
    const camY = 0.32 + Math.sin(state.orbitPitch) * 1.15;
    const camZ = Math.cos(state.orbitPitch) * state.zoom;
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, 0.10, 0);

    // 360° Turntable angle selection & real 3D relief rotation + cursor 3D depth parallax!
    const { localMeshYaw, isNearFront } = updateTurntableFrames(state.orbitYaw, dt);
    const breathe = reduced ? 0 : Math.sin(t * 2.0);
    const bounce = state.bounceT > 0 ? Math.sin(state.bounceT * Math.PI) * 0.08 : 0;

    characterRig.position.y = 0.16 + breathe * 0.020 + bounce;
    const scalePulse = 1.0 + breathe * 0.008 + bounce * 0.22;
    characterRig.scale.set(scalePulse, scalePulse, 1.0);

    // Interactive 3D parallax look-tilt following mouse pointer + continuous drag yaw
    const lookYaw = clamp(state.smoothPointerX * 0.24 - state.stageX * 0.05, -0.28, 0.28);
    const lookPitch = clamp(state.smoothPointerY * 0.14, -0.16, 0.16);
    characterRig.rotation.y = lerp(characterRig.rotation.y, localMeshYaw + lookYaw, damp);
    characterRig.rotation.x = lerp(characterRig.rotation.x, lookPitch - state.orbitPitch * 0.28, damp);
    characterRig.rotation.z = lerp(characterRig.rotation.z, -lookYaw * 0.07 + (state.stance === 'wave' ? Math.sin(t * 3.0) * 0.014 : 0), damp);

    // Live cursor spotlight physically illuminates the normal-mapped Pixar face & white shirt!
    cursorLight.position.set(
      state.stageX + state.smoothPointerX * 2.4,
      0.85 - state.smoothPointerY * 1.2,
      2.5
    );

    // Rotate 3D pedestal rings in sync with orbitYaw + continuous radar spin
    pedestalGroup.rotation.y = state.orbitYaw;
    ticksGroup.rotation.y = t * 0.24;
    hudRing2.rotation.z = -t * 0.15;

    // 3D Strategy Orbital Rings FX (visible when Strategy stance & facing front)
    const showStrat = state.stance === 'strategy' && isNearFront ? 1.0 : 0.001;
    const sStrat = lerp(strategyFx.scale.x, showStrat, damp);
    strategyFx.scale.setScalar(sStrat);
    strategyFx.visible = sStrat > 0.02;
    if (strategyFx.visible) {
      strategyFx.position.y = 0.50 + Math.sin(t * 2.2) * 0.04;
      orbRing1.rotation.set(t * 1.1, t * 0.8, 0.2);
      orbRing2.rotation.set(-t * 0.7, t * 1.2, 0.6);
      orbSats.forEach((sat, idx) => {
        const a = t * 1.7 + idx * (Math.PI * 0.5);
        sat.position.set(Math.cos(a) * 0.44, Math.sin(a * 1.4) * 0.14, Math.sin(a) * 0.44);
        sat.rotation.set(t * 2.1, t * 1.6, 0);
      });
    }

    // 3D Growth Rising Energy Sparks FX (visible when Growth stance & facing front)
    growthSparks.visible = state.stance === 'growth' && isNearFront && !reduced;
    if (growthSparks.visible) {
      const posAttr = sparkGeo.attributes.position;
      for (let i = 0; i < sparkCount; i++) {
        let y = posAttr.getY(i) + dt * 0.28;
        if (y > 0.56) y = -0.22;
        posAttr.setY(i, y);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(t * 2.0 + sparkPhase[i]) * dt * 0.04);
      }
      posAttr.needsUpdate = true;
    }

    // Shockwave Pulse Ring on click / stance change
    if (state.pulseT > 0) {
      state.pulseT = Math.max(0, state.pulseT - dt * 1.45);
      const p = 1 - state.pulseT;
      pulseRing.scale.setScalar(1 + p * 3.6);
      pulseMat.opacity = state.pulseT * 0.88;
    }
    if (state.bounceT > 0) {
      state.bounceT = Math.max(0, state.bounceT - dt * 2.2);
    }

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
      // Smoothly face front so the chosen stance is immediately showcased
      const TAU = Math.PI * 2;
      state.targetYaw = Math.round(state.targetYaw / TAU) * TAU;
      triggerPulse();
    },
    setTheme(name) { applyTheme(name); triggerPulse(); },
    toggleSpin() { state.autoSpin = !state.autoSpin; return state.autoSpin; },
    zoomBy(delta) { state.targetZoom = clamp(state.targetZoom + delta, 3.8, 7.2); },
    resetCamera() {
      state.targetYaw = 0; state.targetPitch = 0.03; state.targetZoom = 6.05; state.autoSpin = false;
      triggerPulse();
    },
    updateLayout() { state.targetStageX = computeStageX(); },
    triggerPulse,
    isLoaded() { return loadedCount >= 1; }
  };
}
