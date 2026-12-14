/* ==========================================================================
   EYAX249® — Real-Time WebGL2 Three.js + Blender 4.0 GLB Character Engine
   Loads genuine Blender-sculpted glTF 2.0 binary (`assets/models/eyad.glb`)
   built via `scripts/build_eyad_blender.py` (`assets/models/eyad.blend`) with:
   - Procedural HDR Studio Environment Reflections (PMREMGenerator)
   - Articulated Blender node rigging (Torso, Head, Eyes, Blinking Lids,
     Expressive Brows, Shoulders, Elbows, Hands)
   - 3 Real-time Video-Game Stances:
     1) Growth — outward-facing glowing 3D holographic bar-chart & rising arrow tablet
     2) Strategy — levitating counter-rotating 3D golden astrolabe/gyroscope
     3) Wave — clear outward friendly greeting wave with zero glasses clipping
   - Full 360° damped camera orbit (drag/touch/WASD/arrows), zoom, raycast click pulse,
     and 3 dramatic real-time lighting themes (Studio / Cyber / Gold)
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

export function mountEyad3D(canvas, callbacks = {}) {
  if (!canvas) return null;

  const modelUrl = callbacks.modelUrl || './assets/models/eyad.glb';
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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  /* ---------- Scene & Camera ---------- */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080a);
  scene.fog = new THREE.FogExp2(0x07080a, 0.046);

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.92, 6.1);

  /* ---------- Procedural HDR Studio Environment ---------- */
  function buildStudioEnv() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0a0c10);

    const panelGeo = new THREE.PlaneGeometry(8, 5);
    const addLightPanel = (color, intensity, pos, rot) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide
      });
      const m = new THREE.Mesh(panelGeo, mat);
      m.position.set(...pos);
      m.rotation.set(...rot);
      envScene.add(m);
    };
    addLightPanel(0xfff4e4, 3.0, [0, 6, 3], [Math.PI / 2.4, 0, 0]);
    addLightPanel(0xe8c793, 2.5, [6, 2.5, 2], [0, -Math.PI / 2.2, 0]);
    addLightPanel(0x7ca6d8, 2.1, [-6, 3, -1], [0, Math.PI / 2.1, 0]);
    addLightPanel(0xffffff, 1.5, [0, 1, -6], [0, 0, 0]);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }
  scene.environment = buildStudioEnv();

  /* ---------- Dynamic Multi-Light Game Studio Rig ---------- */
  const hemiLight = new THREE.HemisphereLight(0xdce6f5, 0x1a1512, 0.82);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dd, 2.85);
  keyLight.position.set(3.2, 4.8, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.camera.bottom = -1.8;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const rimLight = new THREE.SpotLight(0xd4af7a, 26, 15, Math.PI / 3.8, 0.65, 1.1);
  rimLight.position.set(-2.6, 3.2, -2.4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x88b4e8, 6.2, 13);
  fillLight.position.set(2.8, 1.6, -1.5);
  scene.add(fillLight);

  const cursorLight = new THREE.PointLight(0xe8c794, 6.4, 10);
  cursorLight.position.set(0, 1.8, 2.8);
  scene.add(cursorLight);

  const LIGHTING_THEMES = {
    studio: {
      bg: 0x07080a, hemiSky: 0xdce6f5,
      key: 0xfff2e0, keyInt: 2.85,
      rim: 0xd4af7a, rimInt: 26,
      fill: 0x7ea8dc, fillInt: 6.2,
      cursor: 0xf0d2a2,
      hudRing: 0xd4af7a,
      holo: 0xf0c97e
    },
    cyber: {
      bg: 0x040914, hemiSky: 0x7dd3fc,
      key: 0xd8f3ff, keyInt: 2.6,
      rim: 0x22d3ee, rimInt: 44,
      fill: 0x38bdf8, fillInt: 12.5,
      cursor: 0x2dd4bf,
      hudRing: 0x22d3ee,
      holo: 0x38f2d8
    },
    gold: {
      bg: 0x0a0704, hemiSky: 0xffe4b5,
      key: 0xffdfaa, keyInt: 3.2,
      rim: 0xf5b841, rimInt: 40,
      fill: 0xd98a2b, fillInt: 10.5,
      cursor: 0xffd275,
      hudRing: 0xf5b841,
      holo: 0xffd275
    }
  };

  /* ---------- Shared Prop Materials ---------- */
  const metalSilverMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    roughness: 0.18,
    metalness: 0.94
  });

  const metalGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe8c37a,
    roughness: 0.2,
    metalness: 0.92,
    emissive: 0x5c3e12,
    emissiveIntensity: 0.25
  });

  const holoMat = new THREE.MeshStandardMaterial({
    color: 0xf5d48a,
    emissive: 0xf0be60,
    emissiveIntensity: 1.65,
    roughness: 0.14,
    metalness: 0.28,
    transparent: true,
    opacity: 0.94
  });

  /* ---------- World Root ---------- */
  const worldStage = new THREE.Group();
  scene.add(worldStage);

  /* ---------- Holographic Game Lobby Pedestal ---------- */
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.y = -0.82;
  worldStage.add(pedestalGroup);

  const shadowFloor = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 64),
    new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.4, metalness: 0.38 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.receiveShadow = true;
  pedestalGroup.add(shadowFloor);

  const hudRingMat = new THREE.MeshBasicMaterial({
    color: 0xd4af7a, transparent: true, opacity: 0.55, side: THREE.DoubleSide
  });
  const hudRing1 = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.015, 96), hudRingMat);
  hudRing1.rotation.x = -Math.PI / 2;
  hudRing1.position.y = 0.008;
  pedestalGroup.add(hudRing1);

  const hudRing2Mat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.18, side: THREE.DoubleSide
  });
  const hudRing2 = new THREE.Mesh(new THREE.RingGeometry(1.26, 1.275, 96), hudRing2Mat);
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
    tMesh.position.set(Math.sin(a) * 1.13, 0, Math.cos(a) * 1.13);
    ticksGroup.add(tMesh);
  }
  pedestalGroup.add(ticksGroup);

  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xe8c794, transparent: true, opacity: 0, side: THREE.DoubleSide
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 64), pulseMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.015;
  pedestalGroup.add(pulseRing);

  /* ==========================================================================
     CHARACTER CONTAINER + BLENDER 4.0 GLB LOADER & ARTICULATED RIG BINDING
     ========================================================================== */
  const character = new THREE.Group();
  character.position.y = -0.80;
  worldStage.add(character);

  const modelAnchor = new THREE.Group();
  modelAnchor.scale.setScalar(0.92);
  character.add(modelAnchor);

  const rig = {
    loaded: false,
    root: null,
    torso: null,
    torsoBaseY: -0.06,
    head: null,
    eyes: [],
    lids: [],
    brows: [],
    browBaseY: [],
    armL: { shoulder: null, elbow: null, hand: null },
    armR: { shoulder: null, elbow: null, hand: null }
  };

  const LID_OPEN_X = -0.64; // Natural relaxed Pixar upper lid framing
  const SHADOW_CASTERS = /^(Blazer_Body|Head_Mesh|Leg_|Shoe_|UpperArm_|Forearm_|Pelvis|Eyad_Hair)/;

  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    (gltf) => {
      const rootScene = gltf.scene;

      rootScene.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = SHADOW_CASTERS.test(obj.name);
          obj.receiveShadow = obj.name === 'Blazer_Body' || obj.name === 'Head_Mesh';
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            if ('envMapIntensity' in m) m.envMapIntensity = 1.15;
            if (obj.name.startsWith('GlassLens')) {
              m.transparent = true;
              m.opacity = 0.09;
              m.roughness = 0.03;
              m.metalness = 0.06;
              m.depthWrite = false;
              m.side = THREE.DoubleSide;
              if ('clearcoat' in m) m.clearcoat = 1.0;
            }
            if (obj.name.startsWith('EyeBall')) {
              m.roughness = 0.05;
              if ('clearcoat' in m) {
                m.clearcoat = 1.0;
                m.clearcoatRoughness = 0.02;
              }
            }
            m.needsUpdate = true;
          });
        }
      });

      modelAnchor.add(rootScene);

      // Bind named Blender hierarchy nodes for real-time game animation
      rig.root = rootScene.getObjectByName('Eyad_Root') || rootScene;
      rig.torso = rootScene.getObjectByName('Eyad_Torso');
      if (rig.torso) rig.torsoBaseY = rig.torso.position.y;
      rig.head = rootScene.getObjectByName('Eyad_Head');

      const eyeL = rootScene.getObjectByName('Eyad_Eye_L');
      const eyeR = rootScene.getObjectByName('Eyad_Eye_R');
      if (eyeL) rig.eyes.push(eyeL);
      if (eyeR) rig.eyes.push(eyeR);

      const lidL = rootScene.getObjectByName('Eyad_Lid_L');
      const lidR = rootScene.getObjectByName('Eyad_Lid_R');
      [lidL, lidR].forEach((lid) => {
        if (lid) {
          lid.rotation.x = LID_OPEN_X;
          rig.lids.push(lid);
        }
      });

      const browL = rootScene.getObjectByName('Eyad_Brow_L');
      const browR = rootScene.getObjectByName('Eyad_Brow_R');
      [browL, browR].forEach((b) => {
        if (b) {
          rig.brows.push(b);
          rig.browBaseY.push(b.position.y);
        }
      });

      rig.armL.shoulder = rootScene.getObjectByName('Eyad_Shoulder_L');
      rig.armL.elbow    = rootScene.getObjectByName('Eyad_Elbow_L');
      rig.armL.hand     = rootScene.getObjectByName('Eyad_Hand_L');

      rig.armR.shoulder = rootScene.getObjectByName('Eyad_Shoulder_R');
      rig.armR.elbow    = rootScene.getObjectByName('Eyad_Elbow_R');
      rig.armR.hand     = rootScene.getObjectByName('Eyad_Hand_R');

      // Apply initial stance pose immediately so there is no T-pose flash
      if (rig.armL.shoulder) { rig.armL.shoulder.rotation.set(-0.44, 0, 0.06); }
      if (rig.armL.elbow)    { rig.armL.elbow.rotation.set(-0.86, 0, 0); }
      if (rig.armR.shoulder) { rig.armR.shoulder.rotation.set(0.08, 0, -0.08); }
      if (rig.armR.elbow)    { rig.armR.elbow.rotation.set(-0.24, 0, 0); }

      rig.loaded = true;
      triggerPulse();
      if (callbacks.onModelLoaded) callbacks.onModelLoaded(gltf);
    },
    undefined,
    (err) => {
      console.error('Failed to load Blender GLB model:', modelUrl, err);
    }
  );

  /* ==========================================================================
     INTERACTIVE 3D PROPS (Outward-Facing Glowing Holographic Chart & Golden Gyro)
     ========================================================================== */

  /* Prop 1: Sleek Holographic Growth Tablet — anchored in front of left hand facing camera */
  const tabletProp = new THREE.Group();
  tabletProp.position.set(0.38, 1.24, 0.56);
  tabletProp.rotation.set(0.18, -0.24, 0.04);
  character.add(tabletProp);

  const tabletBody = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.022, 0.34), metalSilverMat);
  tabletBody.rotation.x = 0.42;
  tabletBody.castShadow = true;
  tabletProp.add(tabletBody);

  const tabletScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.29),
    new THREE.MeshBasicMaterial({ color: 0x101521 })
  );
  tabletScreen.rotation.x = -Math.PI / 2 + 0.42;
  tabletScreen.position.set(0, 0.013, 0.004);
  tabletProp.add(tabletScreen);

  const holoChartGroup = new THREE.Group();
  holoChartGroup.position.set(0, 0.07, 0.04);
  tabletProp.add(holoChartGroup);

  const holoBars = [];
  const barHeights = [0.10, 0.16, 0.14, 0.24, 0.34];
  barHeights.forEach((bh, idx) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.044, bh, 0.044), holoMat);
    bar.position.set((idx - 2) * 0.075, bh / 2, 0);
    holoChartGroup.add(bar);
    holoBars.push({ mesh: bar, baseH: bh, phase: idx * 0.7 });
  });

  const arrowPoints = [
    new THREE.Vector3(-0.17, 0.16, 0.045),
    new THREE.Vector3(-0.06, 0.25, 0.045),
    new THREE.Vector3(0.05, 0.23, 0.045),
    new THREE.Vector3(0.18, 0.41, 0.045)
  ];
  const arrowCurve = new THREE.CatmullRomCurve3(arrowPoints);
  const arrowTube = new THREE.Mesh(new THREE.TubeGeometry(arrowCurve, 24, 0.011, 8, false), holoMat);
  holoChartGroup.add(arrowTube);

  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 12), holoMat);
  arrowHead.position.set(0.19, 0.42, 0.045);
  arrowHead.rotation.z = -0.6;
  holoChartGroup.add(arrowHead);

  const holoLight = new THREE.PointLight(0xf0c97e, 3.2, 2.8);
  holoLight.position.set(0, 0.28, 0.18);
  holoChartGroup.add(holoLight);

  /* Prop 2: Floating 3D Golden Strategic Gyroscope / Astrolabe (Strategy Stance) */
  const astroProp = new THREE.Group();
  astroProp.position.set(-0.78, 1.56, 0.38);
  astroProp.scale.setScalar(0.001);
  character.add(astroProp);

  const astroCore = new THREE.Mesh(new THREE.SphereGeometry(0.085, 28, 24), metalGoldMat);
  astroProp.add(astroCore);

  const astroRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 14, 48), metalGoldMat);
  const astroRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.009, 14, 48), metalGoldMat);
  const astroRing3 = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.006, 12, 48), holoMat);
  astroProp.add(astroRing1, astroRing2, astroRing3);

  const astroSatellites = [];
  for (let s = 0; s < 3; s++) {
    const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), holoMat);
    astroProp.add(sat);
    astroSatellites.push(sat);
  }

  /* ---------- Floating 3D Volumetric Spatial Dust Particles ---------- */
  const pCount = 160;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3 + 0] = (Math.random() - 0.5) * 9;
    pPos[i * 3 + 1] = Math.random() * 4.5 - 1.1;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 0.5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xe8d5b5, size: 0.026, transparent: true, opacity: 0.55, depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ==========================================================================
     INTERACTIVE GAME STATE, CONTROLS, RAYCASTING & ANIMATION LOOP
     ========================================================================== */
  const state = {
    stance: 'growth',
    theme: 'studio',
    autoSpin: false,
    orbitYaw: 0,
    targetYaw: 0,
    orbitPitch: 0.04,
    targetPitch: 0.04,
    zoom: 6.1,
    targetZoom: 6.1,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    stageX: 0,
    targetStageX: 0,
    pulseT: 0,
    nodT: 0,
    blinkTimer: 2.8,
    blinkAmount: 0,
    heroVisible: true,
    tabHidden: false
  };

  function computeStageX() {
    if (window.innerWidth < 768) return 0;
    return document.documentElement.dir === 'rtl' ? -1.18 : 1.18;
  }
  state.stageX = state.targetStageX = computeStageX();
  worldStage.position.x = state.stageX;

  function applyTheme(name) {
    const th = LIGHTING_THEMES[name] || LIGHTING_THEMES.studio;
    state.theme = name;
    scene.background.setHex(th.bg);
    scene.fog.color.setHex(th.bg);
    hemiLight.color.setHex(th.hemiSky);
    keyLight.color.setHex(th.key); keyLight.intensity = th.keyInt;
    rimLight.color.setHex(th.rim); rimLight.intensity = th.rimInt;
    fillLight.color.setHex(th.fill); fillLight.intensity = th.fillInt;
    cursorLight.color.setHex(th.cursor);
    hudRingMat.color.setHex(th.hudRing);
    pulseMat.color.setHex(th.hudRing);
    holoMat.color.setHex(th.holo);
    holoMat.emissive.setHex(th.holo);
    holoLight.color.setHex(th.holo);
    pMat.color.setHex(th.holo);
  }

  function triggerPulse() {
    state.pulseT = 1.0;
    state.nodT = 1.0;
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
      state.targetPitch = clamp(downPitch + dy * 0.0055, -0.28, 0.45);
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
      if (raycaster.intersectObjects(character.children, true).length > 0) {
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

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!state.heroVisible || state.tabHidden) { clock.getDelta(); return; }

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (keys['arrowleft'] || keys['a']) state.targetYaw -= dt * 1.9;
    if (keys['arrowright'] || keys['d']) state.targetYaw += dt * 1.9;
    if (keys['arrowup'] || keys['w']) state.targetPitch = clamp(state.targetPitch + dt * 1.1, -0.28, 0.45);
    if (keys['arrowdown'] || keys['s']) state.targetPitch = clamp(state.targetPitch - dt * 1.1, -0.28, 0.45);
    if (state.autoSpin && !dragging && !reduced) state.targetYaw += dt * 0.55;

    const damp = 1 - Math.exp(-8 * dt);
    state.orbitYaw = lerp(state.orbitYaw, state.targetYaw, damp);
    state.orbitPitch = lerp(state.orbitPitch, state.targetPitch, damp);
    state.zoom = lerp(state.zoom, state.targetZoom, damp);
    state.smoothPointerX = lerp(state.smoothPointerX, state.pointerX, damp);
    state.smoothPointerY = lerp(state.smoothPointerY, state.pointerY, damp);
    state.stageX = lerp(state.stageX, state.targetStageX, 1 - Math.exp(-6 * dt));
    worldStage.position.x = state.stageX;

    worldStage.rotation.y = state.orbitYaw;
    const camY = 0.88 + Math.sin(state.orbitPitch) * 1.65;
    const camZ = Math.cos(state.orbitPitch) * state.zoom;
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, 0.46, 0);

    cursorLight.position.set(state.stageX + state.smoothPointerX * 2.6, 1.5 - state.smoothPointerY * 1.1, 2.8);

    // Smooth scale-in when Blender GLB loads
    if (rig.loaded) {
      const s = lerp(modelAnchor.scale.x, 1.0, damp);
      modelAnchor.scale.setScalar(s);
    }

    // Idle breathing on Blender Torso
    const breathe = reduced ? 0 : Math.sin(t * 2.0);
    if (rig.torso) {
      rig.torso.position.y = rig.torsoBaseY + breathe * 0.012;
      rig.torso.rotation.x = breathe * 0.015;
      rig.torso.rotation.y = state.smoothPointerX * 0.14;
    }

    // Head & Eye Look-At Tracking on Blender Nodes
    const lookYaw = clamp(state.smoothPointerX * 0.52 - (state.stageX * 0.12), -0.62, 0.62);
    const lookPitch = clamp(state.smoothPointerY * 0.30, -0.32, 0.32);
    const nodOffset = state.nodT > 0 ? Math.sin(state.nodT * Math.PI * 2) * 0.16 : 0;
    if (rig.head) {
      rig.head.rotation.y = lerp(rig.head.rotation.y, lookYaw, damp);
      rig.head.rotation.x = lerp(rig.head.rotation.x, lookPitch + nodOffset, damp);
      rig.head.rotation.z = lerp(rig.head.rotation.z, -lookYaw * 0.1, damp);
    }

    rig.eyes.forEach((ep) => {
      ep.rotation.y = clamp(lookYaw * 0.35, -0.25, 0.25);
      ep.rotation.x = clamp(lookPitch * 0.32, -0.18, 0.18);
    });

    if (!reduced && rig.lids.length > 0) {
      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.blinkAmount += dt * 16;
        const b = Math.sin(clamp(state.blinkAmount, 0, Math.PI));
        rig.lids.forEach((lid) => { lid.rotation.x = LID_OPEN_X + b * 1.15; });
        if (state.blinkAmount >= Math.PI) {
          state.blinkAmount = 0;
          state.blinkTimer = 2.6 + Math.random() * 3.0;
          rig.lids.forEach((lid) => { lid.rotation.x = LID_OPEN_X; });
        }
      }
    }

    const browLift = (state.stance === 'wave' ? 0.014 : 0) + (state.nodT > 0 ? 0.018 * state.nodT : 0);
    rig.brows.forEach((b, idx) => {
      b.position.y = lerp(b.position.y, rig.browBaseY[idx] + browLift, damp);
    });

    /* --- Refined Skeletal Stance Poses on Blender Arm Nodes --- */
    let lShX = -0.42, lShZ = 0.08,  lElX = -0.82;
    let rShX = 0.06,  rShZ = -0.08, rElX = -0.20, rElZ = 0;
    let tabScale = 1.0, astroScale = 0.001;

    if (state.stance === 'growth') {
      lShX = -0.44 + Math.sin(t * 1.6) * 0.025;
      lShZ = 0.06;
      lElX = -0.86;
      rShX = 0.08 + Math.sin(t * 1.4 + 1) * 0.025;
      rShZ = -0.08;
      rElX = -0.24;
      tabScale = 1.0;
      astroScale = 0.001;
    } else if (state.stance === 'strategy') {
      rShX = -0.78 + Math.sin(t * 2.0) * 0.04;
      rShZ = -0.36;
      rElX = -0.72;
      lShX = -0.12;
      lShZ = 0.10;
      lElX = -0.36;
      tabScale = 0.001;
      astroScale = 1.0;
    } else if (state.stance === 'wave') {
      rShX = -0.42;
      rShZ = -1.32 + Math.sin(t * 6.8) * 0.08;
      rElX = -0.25;
      rElZ = -0.88 + Math.sin(t * 6.8) * 0.34;
      lShX = -0.14;
      lShZ = 0.10;
      lElX = -0.34;
      tabScale = 0.001;
      astroScale = 0.001;
    }

    if (rig.armL.shoulder) {
      rig.armL.shoulder.rotation.x = lerp(rig.armL.shoulder.rotation.x, lShX, damp);
      rig.armL.shoulder.rotation.z = lerp(rig.armL.shoulder.rotation.z, lShZ, damp);
    }
    if (rig.armL.elbow) {
      rig.armL.elbow.rotation.x = lerp(rig.armL.elbow.rotation.x, lElX, damp);
    }

    if (rig.armR.shoulder) {
      rig.armR.shoulder.rotation.x = lerp(rig.armR.shoulder.rotation.x, rShX, damp);
      rig.armR.shoulder.rotation.z = lerp(rig.armR.shoulder.rotation.z, rShZ, damp);
    }
    if (rig.armR.elbow) {
      rig.armR.elbow.rotation.x = lerp(rig.armR.elbow.rotation.x, rElX, damp);
      rig.armR.elbow.rotation.z = lerp(rig.armR.elbow.rotation.z, rElZ, damp);
    }

    const sTab = lerp(tabletProp.scale.x, tabScale, damp);
    tabletProp.scale.setScalar(sTab);
    tabletProp.visible = sTab > 0.02;

    const sAst = lerp(astroProp.scale.x, astroScale, damp);
    astroProp.scale.setScalar(sAst);
    astroProp.visible = sAst > 0.02;

    if (tabletProp.visible) {
      tabletProp.position.y = 1.24 + Math.sin(t * 2.0) * 0.03;
      holoBars.forEach((b) => {
        const pulse = 0.85 + Math.sin(t * 2.8 + b.phase) * 0.18;
        b.mesh.scale.y = pulse;
        b.mesh.position.y = (b.baseH * pulse) / 2;
      });
      holoChartGroup.rotation.y = Math.sin(t * 1.1) * 0.15;
    }

    if (astroProp.visible) {
      astroProp.position.y = 1.56 + Math.sin(t * 2.2) * 0.06;
      astroRing1.rotation.set(t * 1.1, t * 0.7, 0);
      astroRing2.rotation.set(-t * 0.8, t * 1.3, 0.5);
      astroRing3.rotation.set(0.6, -t * 0.9, t * 1.2);
      astroSatellites.forEach((sat, idx) => {
        const a = t * 1.6 + idx * ((Math.PI * 2) / 3);
        sat.position.set(Math.cos(a) * 0.36, Math.sin(a * 1.3) * 0.12, Math.sin(a) * 0.36);
        sat.rotation.set(t * 2, t * 1.5, 0);
      });
    }

    ticksGroup.rotation.y = t * 0.22;
    hudRing2.rotation.z = -t * 0.14;

    if (state.pulseT > 0) {
      state.pulseT = Math.max(0, state.pulseT - dt * 1.45);
      const p = 1 - state.pulseT;
      pulseRing.scale.setScalar(1 + p * 3.8);
      pulseMat.opacity = state.pulseT * 0.85;
    }
    if (state.nodT > 0) state.nodT = Math.max(0, state.nodT - dt * 1.8);

    if (!reduced) {
      particles.rotation.y = t * 0.035;
      particles.position.y = Math.sin(t * 0.4) * 0.08;
    }

    renderer.render(scene, camera);
  }

  animate();

  return {
    setStance(s) { state.stance = s; triggerPulse(); },
    setTheme(name) { applyTheme(name); triggerPulse(); },
    toggleSpin() { state.autoSpin = !state.autoSpin; return state.autoSpin; },
    zoomBy(delta) { state.targetZoom = clamp(state.targetZoom + delta, 3.6, 7.8); },
    resetCamera() {
      state.targetYaw = 0; state.targetPitch = 0.04; state.targetZoom = 6.1; state.autoSpin = false;
      triggerPulse();
    },
    updateLayout() { state.targetStageX = computeStageX(); },
    triggerPulse,
    isLoaded() { return rig.loaded; }
  };
}
