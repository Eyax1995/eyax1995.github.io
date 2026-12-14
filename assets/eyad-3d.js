/* ==========================================================================
   EYAX249® — Real-Time WebGL2 Three.js 3D Video-Game Character Engine
   Features:
   - Procedural HDR Studio Environment Reflections (PMREMGenerator)
   - Vertex-sculpted stylized 3D character of Eyad Al-Mughira (curly hair crown,
     reflective round glasses, procedural iris eyes, real-time blinking eyelids,
     animated brows/smile, sculpted tailored navy blazer, charcoal shirt, silver watch)
   - Hierarchical skeletal rig with 3 real-time animation stances:
     1) Growth (interactive glowing 3D holographic bar-chart tablet)
     2) Strategy (levitating counter-rotating 3D golden astrolabe/gyroscope)
     3) Wave (friendly animated greeting wave + happy expression)
   - True 360° damped camera orbit (drag / touch / arrow keys & WASD) + zoom controls
   - Real-time 3D cursor eye/head/body look-at tracking + dynamic orbiting rim light
   - Raycast click-on-character reaction (happy nod + 3D holographic shockwave pulse)
   - 3 real-time lighting themes (Studio / Cyber / Gold) + RTL/LTR stage shift
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';

export function mountEyad3D(canvas, callbacks = {}) {
  if (!canvas) return null;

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
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  /* ---------- Scene & Camera ---------- */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080a);
  scene.fog = new THREE.FogExp2(0x07080a, 0.055);

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 1.48, 5.4);

  /* ---------- Procedural HDR Studio Environment (Reflections on Glasses & Metal) ---------- */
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
    addLightPanel(0xfff4e4, 2.6, [0, 6, 3], [Math.PI / 2.4, 0, 0]);
    addLightPanel(0xe8c793, 2.2, [6, 2.5, 2], [0, -Math.PI / 2.2, 0]);
    addLightPanel(0x7ca6d8, 1.8, [-6, 3, -1], [0, Math.PI / 2.1, 0]);
    addLightPanel(0xffffff, 1.2, [0, 1, -6], [0, 0, 0]);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }
  scene.environment = buildStudioEnv();

  /* ---------- Dynamic Multi-Light Game Studio Rig ---------- */
  const hemiLight = new THREE.HemisphereLight(0xdce6f5, 0x1a1512, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dd, 2.6);
  keyLight.position.set(3.2, 4.8, 4.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.camera.bottom = -1.6;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.SpotLight(0xd4af7a, 18, 14, Math.PI / 4, 0.65, 1.2);
  rimLight.position.set(-2.8, 3.4, -2.6);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x88b4e8, 4.5, 12);
  fillLight.position.set(2.8, 1.8, -1.8);
  scene.add(fillLight);

  /* Cursor-reactive dynamic rim light */
  const cursorLight = new THREE.PointLight(0xe8c794, 5.5, 9);
  cursorLight.position.set(0, 2.0, 2.6);
  scene.add(cursorLight);

  const LIGHTING_THEMES = {
    studio: {
      bg: 0x07080a,
      key: 0xfff2e0, keyInt: 2.6,
      rim: 0xd4af7a, rimInt: 20,
      fill: 0x7ea8dc, fillInt: 4.5,
      cursor: 0xf0d2a2,
      hudRing: 0xd4af7a,
      holo: 0xe8c78a
    },
    cyber: {
      bg: 0x05080f,
      key: 0xe6f7ff, keyInt: 2.4,
      rim: 0x38bdf8, rimInt: 28,
      fill: 0xf59e0b, fillInt: 6.5,
      cursor: 0x5eead4,
      hudRing: 0x38bdf8,
      holo: 0x5eead4
    },
    gold: {
      bg: 0x090705,
      key: 0xffe4b8, keyInt: 2.9,
      rim: 0xf5c06b, rimInt: 26,
      fill: 0xc98a42, fillInt: 5.2,
      cursor: 0xffd78c,
      hudRing: 0xf5c06b,
      holo: 0xffd78c
    }
  };

  /* ---------- Procedural High-Res Iris & Skin Textures ---------- */
  function createIrisTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f6f4f0';
    ctx.fillRect(0, 0, 256, 256);

    const cx = 128, cy = 128;
    // Soft sclera vignette
    const sg = ctx.createRadialGradient(cx, cy, 44, cx, cy, 128);
    sg.addColorStop(0, '#ffffff');
    sg.addColorStop(0.75, '#ece8e2');
    sg.addColorStop(1, '#c8beb4');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, 256, 256);

    // Dark limbal ring
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fillStyle = '#1b110b';
    ctx.fill();

    // Rich warm dark-brown iris
    const ig = ctx.createRadialGradient(cx, cy, 18, cx, cy, 52);
    ig.addColorStop(0, '#5a321b');
    ig.addColorStop(0.55, '#3b1e10');
    ig.addColorStop(1, '#1d0f08');
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fillStyle = ig;
    ctx.fill();

    // Fine iris fibers
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      ctx.rotate(a);
      ctx.strokeStyle = i % 2 ? 'rgba(155, 95, 52, 0.28)' : 'rgba(20, 10, 5, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(49, 0);
      ctx.stroke();
      ctx.rotate(-a);
    }
    ctx.restore();

    // Deep pupil
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#070505';
    ctx.fill();

    // Dual Pixar specular catchlights
    ctx.beginPath();
    ctx.arc(cx - 14, cy - 15, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 12, cy + 12, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ---------- Materials ---------- */
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0x9b6545,
    roughness: 0.48,
    metalness: 0.0,
    sheen: 0.48,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(0xe6a57a),
    clearcoat: 0.06,
    clearcoatRoughness: 0.55
  });

  const lipMat = new THREE.MeshPhysicalMaterial({
    color: 0x734433,
    roughness: 0.42,
    sheen: 0.3,
    sheenColor: new THREE.Color(0xb87860)
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x171210,
    roughness: 0.72,
    metalness: 0.05,
    sheen: 0.55,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0x4b3b30)
  });

  const blazerMat = new THREE.MeshPhysicalMaterial({
    color: 0x172134,
    roughness: 0.78,
    metalness: 0.06,
    sheen: 0.6,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0x3a4f78)
  });

  const lapelMat = new THREE.MeshPhysicalMaterial({
    color: 0x121b2c,
    roughness: 0.68,
    metalness: 0.08,
    sheen: 0.5,
    sheenColor: new THREE.Color(0x324669)
  });

  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b2f36,
    roughness: 0.82,
    metalness: 0.04,
    sheen: 0.35,
    sheenColor: new THREE.Color(0x525866)
  });

  const glassesFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1c1e22,
    roughness: 0.24,
    metalness: 0.72
  });

  const glassesLensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.04,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0
  });

  const metalSilverMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    roughness: 0.18,
    metalness: 0.94
  });

  const metalGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe6c17a,
    roughness: 0.2,
    metalness: 0.92,
    emissive: 0x5c3e12,
    emissiveIntensity: 0.22
  });

  const holoMat = new THREE.MeshStandardMaterial({
    color: 0xf4d38d,
    emissive: 0xe5b865,
    emissiveIntensity: 1.35,
    roughness: 0.15,
    metalness: 0.3,
    transparent: true,
    opacity: 0.9
  });

  /* ---------- World Root (shifts X smoothly for RTL vs LTR) ---------- */
  const worldStage = new THREE.Group();
  scene.add(worldStage);

  /* ---------- Holographic Game Lobby Pedestal ---------- */
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.y = -0.98;
  worldStage.add(pedestalGroup);

  const shadowFloor = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      roughness: 0.42,
      metalness: 0.38
    })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.receiveShadow = true;
  pedestalGroup.add(shadowFloor);

  const hudRingMat = new THREE.MeshBasicMaterial({
    color: 0xd4af7a,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide
  });
  const hudRing1 = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.095, 96), hudRingMat);
  hudRing1.rotation.x = -Math.PI / 2;
  hudRing1.position.y = 0.008;
  pedestalGroup.add(hudRing1);

  const hudRing2Mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide
  });
  const hudRing2 = new THREE.Mesh(new THREE.RingGeometry(1.36, 1.375, 96), hudRing2Mat);
  hudRing2.rotation.x = -Math.PI / 2;
  hudRing2.position.y = 0.006;
  pedestalGroup.add(hudRing2);

  // Dashed radar ticks around pedestal
  const ticksGroup = new THREE.Group();
  ticksGroup.position.y = 0.01;
  const tickGeo = new THREE.PlaneGeometry(0.025, 0.11);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tMesh = new THREE.Mesh(tickGeo, i % 6 === 0 ? hudRingMat : hudRing2Mat);
    tMesh.rotation.x = -Math.PI / 2;
    tMesh.rotation.z = -a;
    tMesh.position.set(Math.sin(a) * 1.22, 0, Math.cos(a) * 1.22);
    ticksGroup.add(tMesh);
  }
  pedestalGroup.add(ticksGroup);

  // Interactive click shockwave ring
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xe8c794,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 64), pulseMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.015;
  pedestalGroup.add(pulseRing);

  /* ==========================================================================
     BUILD ARTICULATED 3D CHARACTER OF EYAD AL-MUGHIRA
     ========================================================================== */
  const character = new THREE.Group();
  character.position.y = -0.96;
  worldStage.add(character);

  /* --- Lower Body / Sculpted Tailored Trousers Base (clean silhouette to pedestal) --- */
  const hips = new THREE.Group();
  hips.position.y = 1.05;
  character.add(hips);

  const pantsMat = new THREE.MeshPhysicalMaterial({ color: 0x121928, roughness: 0.8, sheen: 0.35 });
  [-0.145, 0.145].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.72, 12, 24), pantsMat);
    leg.position.set(lx, -0.45, 0);
    leg.castShadow = true;
    leg.receiveShadow = true;
    hips.add(leg);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 10, 18), glassesFrameMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.05, 1.0, 0.65);
    shoe.position.set(lx, -0.94, 0.08);
    shoe.castShadow = true;
    hips.add(shoe);
  });

  /* --- Spine & Tailored Executive Torso --- */
  const torso = new THREE.Group();
  torso.position.y = 0.12;
  hips.add(torso);

  // Sculpted tapered jacket torso via LatheGeometry (sleek athletic executive V-taper)
  const torsoPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.29, 0.02),
    new THREE.Vector2(0.27, 0.18),
    new THREE.Vector2(0.31, 0.44),
    new THREE.Vector2(0.37, 0.72),
    new THREE.Vector2(0.35, 0.86),
    new THREE.Vector2(0.20, 0.94),
    new THREE.Vector2(0.01, 0.95)
  ];
  const jacketBody = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 40), blazerMat);
  jacketBody.scale.set(1.08, 1.0, 0.66);
  jacketBody.castShadow = true;
  jacketBody.receiveShadow = true;
  torso.add(jacketBody);

  // Charcoal collared shirt V-front inset
  const shirtFront = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 28), shirtMat);
  shirtFront.rotation.x = Math.PI;
  shirtFront.scale.set(1.0, 1.0, 0.48);
  shirtFront.position.set(0, 0.74, 0.165);
  torso.add(shirtFront);

  // Crisp shirt collar wings
  [-1, 1].forEach((side) => {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.03), shirtMat);
    collar.position.set(side * 0.078, 0.96, 0.115);
    collar.rotation.set(0.2, -side * 0.42, side * 0.25);
    torso.add(collar);
  });

  // Sculpted blazer lapels (left & right)
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 0.035), lapelMat);
    lapel.position.set(side * 0.13, 0.69, 0.215);
    lapel.rotation.set(-0.08, side * 0.28, -side * 0.22);
    lapel.castShadow = true;
    torso.add(lapel);
  });

  // Jacket buttons + champagne-gold pocket square
  [0.36, 0.21].forEach((by) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 16), glassesFrameMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0.015, by, 0.215);
    torso.add(btn);
  });
  const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.016), metalGoldMat);
  pocketSquare.position.set(0.22, 0.66, 0.215);
  pocketSquare.rotation.set(0, 0.22, 0.08);
  torso.add(pocketSquare);

  /* --- Neck & Sculpted Stylized Head --- */
  const neck = new THREE.Group();
  neck.position.set(0, 0.94, 0.01);
  torso.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.24, 24), skinMat);
  neckMesh.position.y = 0.08;
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.36, 0.02);
  neck.add(head);

  // Vertex-sculpted Pixar/Executive Head
  const headGeo = new THREE.SphereGeometry(0.365, 64, 48);
  const posAttr = headGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);

    // Slight executive oval elongation
    y *= 1.13;
    // Taper lower jaw & chin gracefully
    if (y < 0) {
      const t = clamp(-y / 0.41, 0, 1);
      x *= 1.0 - t * 0.28;
      z *= 1.0 - t * 0.14;
      if (z > 0 && t > 0.45) z += (t - 0.45) * 0.045; // sculpted chin
    }
    // Gentle cheek definition
    if (y > -0.12 && y < 0.06 && z > 0.15) {
      x *= 1.035;
    }
    // Slight brow contour
    if (y > 0.04 && y < 0.13 && z > 0.22) {
      z += 0.014;
    }
    posAttr.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();

  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Sculpted Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 18), skinMat);
    ear.scale.set(0.5, 1.15, 0.72);
    ear.position.set(side * 0.355, -0.01, -0.02);
    ear.rotation.y = side * 0.22;
    ear.castShadow = true;
    head.add(ear);
  });

  // Sculpted Nose
  const noseGroup = new THREE.Group();
  noseGroup.position.set(0, -0.03, 0.35);
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.033, 0.08, 10, 16), skinMat);
  noseBridge.rotation.x = -0.22;
  noseBridge.position.y = 0.02;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 16), skinMat);
  noseTip.scale.set(1.18, 0.85, 0.95);
  noseTip.position.set(0, -0.032, 0.02);
  noseGroup.add(noseBridge, noseTip);
  head.add(noseGroup);

  // Expressive Eyes + Independent Gaze + Blinking Eyelids
  const irisTex = createIrisTexture();
  const eyeBallMat = new THREE.MeshPhysicalMaterial({
    map: irisTex,
    roughness: 0.05,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02
  });

  const eyes = [];
  const lids = [];
  const brows = [];
  [-1, 1].forEach((side) => {
    const socket = new THREE.Group();
    socket.position.set(side * 0.125, 0.042, 0.312);
    head.add(socket);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.068, 28, 24), eyeBallMat);
    // Align texture center (+X/+Z) forward to +Z
    eyeball.rotation.y = -Math.PI / 2;
    const eyePivot = new THREE.Group();
    eyePivot.add(eyeball);
    socket.add(eyePivot);
    eyes.push(eyePivot);

    // Upper blinking eyelid
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.073, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      skinMat
    );
    lid.rotation.x = -0.78;
    socket.add(lid);
    lids.push(lid);

    // Expressive dark eyebrow
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.095, 8, 14), hairMat);
    brow.rotation.z = Math.PI / 2 - side * 0.12;
    brow.position.set(side * 0.128, 0.142, 0.338);
    head.add(brow);
    brows.push(brow);
  });

  // Warm Smile, Teeth & Signature Mustache + Chin Beard
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.155, 0.328);
  head.add(mouthGroup);

  const smileTeeth = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.02, 12, 24, Math.PI * 0.85),
    new THREE.MeshPhysicalMaterial({ color: 0xfaf7f2, roughness: 0.18, clearcoat: 0.8 })
  );
  smileTeeth.rotation.z = Math.PI * 1.075;
  smileTeeth.position.set(0, 0.036, 0.008);
  mouthGroup.add(smileTeeth);

  const lowerLip = new THREE.Mesh(
    new THREE.TorusGeometry(0.078, 0.018, 12, 24, Math.PI * 0.8),
    lipMat
  );
  lowerLip.rotation.z = Math.PI * 1.1;
  lowerLip.position.set(0, 0.018, 0.015);
  mouthGroup.add(lowerLip);

  // Neat sculpted mustache
  const mustache = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.013, 10, 22, Math.PI * 0.72),
    hairMat
  );
  mustache.rotation.z = Math.PI * 0.14;
  mustache.position.set(0, 0.018, 0.026);
  mouthGroup.add(mustache);

  // Neat chin beard / goatee
  const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 14), hairMat);
  goatee.scale.set(1.15, 0.58, 0.65);
  goatee.position.set(0, -0.105, -0.018);
  mouthGroup.add(goatee);

  // Signature Round Dark-Rimmed Eyeglasses with Reflective Lenses
  const glasses = new THREE.Group();
  glasses.position.set(0, 0.042, 0.388);
  head.add(glasses);

  [-1, 1].forEach((side) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.0125, 16, 40), glassesFrameMat);
    rim.position.set(side * 0.132, 0, 0);
    rim.castShadow = true;
    glasses.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.108, 32), glassesLensMat);
    lens.position.set(side * 0.132, 0, 0.004);
    glasses.add(lens);

    // Temple arm back to ear
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.016, 0.42), glassesFrameMat);
    arm.position.set(side * 0.252, 0.014, -0.2);
    arm.rotation.y = side * 0.04;
    glasses.add(arm);
  });

  // Nose bridge
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 10, 20, Math.PI), glassesFrameMat);
  bridge.position.set(0, 0.008, 0.003);
  glasses.add(bridge);

  // Signature 3D Curly Hair Crown (96 deterministically seeded curls!)
  const hairGroup = new THREE.Group();
  head.add(hairGroup);

  // Base dark fade skull cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.376, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.055, -0.018);
  hairCap.rotation.x = -0.18;
  hairCap.scale.set(0.99, 1.05, 1.01);
  hairGroup.add(hairCap);

  // Deterministic PRNG for curly crown volume
  let seed = 2491995;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  const curlGeo = new THREE.TorusGeometry(0.042, 0.022, 8, 14);
  const puffGeo = new THREE.SphereGeometry(0.052, 12, 10);
  for (let i = 0; i < 96; i++) {
    // Fibonacci hemisphere distribution across top crown & front hairline
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(1 - v * 0.72); // upper crown dome
    const r = 0.375 + rand() * 0.065;

    let x = r * Math.sin(phi) * Math.cos(theta) * 0.96;
    let y = r * Math.cos(phi) * 0.98 + 0.145;
    let z = r * Math.sin(phi) * Math.sin(theta) * 0.95 - 0.015;

    // Slight hanging curls on forehead hairline
    if (z > 0.2 && y < 0.32) {
      y -= 0.04;
      z += 0.03;
    }

    const mesh = new THREE.Mesh(i % 2 === 0 ? curlGeo : puffGeo, hairMat);
    const s = 0.78 + rand() * 0.55;
    mesh.scale.setScalar(s);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    mesh.castShadow = true;
    hairGroup.add(mesh);
  }

  /* --- Articulated Left & Right Arms + Silver Watch + Stylized Hands --- */
  function createArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.42, 0.80, 0.0);
    torso.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.32, 10, 20), blazerMat);
    upperArm.position.y = -0.17;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.37;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.29, 10, 20), blazerMat);
    forearm.position.y = -0.16;
    forearm.castShadow = true;
    elbow.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.065, 0.045, 20), shirtMat);
    cuff.position.y = -0.325;
    elbow.add(cuff);

    const hand = new THREE.Group();
    hand.position.y = -0.37;
    elbow.add(hand);

    // Silver wristwatch on left wrist (side === 1 in viewer-right / character-left)
    if (side === 1) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 10, 24), metalSilverMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.035;
      hand.add(band);

      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 20), metalSilverMat);
      dial.rotation.z = Math.PI / 2;
      dial.position.set(0.068, 0.035, 0.012);
      hand.add(dial);
    }

    // Stylized Pixar palm + sculpted thumb/fingers
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 16), skinMat);
    palm.scale.set(0.9, 1.15, 0.65);
    palm.position.y = -0.05;
    palm.castShadow = true;
    hand.add(palm);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.055, 6, 10), skinMat);
      finger.position.set((f - 1.5) * 0.028, -0.13, 0.008);
      finger.rotation.x = 0.14;
      hand.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.048, 6, 10), skinMat);
    thumb.position.set(-side * 0.068, -0.06, 0.025);
    thumb.rotation.z = side * 0.65;
    hand.add(thumb);

    return { shoulder, elbow, hand };
  }

  const armR = createArm(-1); // Character's right arm
  const armL = createArm(1);  // Character's left arm (wears silver watch)

  /* ==========================================================================
     INTERACTIVE 3D VIDEO-GAME PROPS (Holographic Growth Tablet & Golden Astrolabe)
     ========================================================================== */

  /* Prop 1: Sleek 3D Tablet + Animated Glowing Holographic Growth Chart */
  const tabletProp = new THREE.Group();
  tabletProp.position.set(0.02, -0.12, 0.18);
  tabletProp.rotation.set(-0.65, 0.25, 0.18);
  armL.hand.add(tabletProp);

  const tabletBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.022, 0.34), metalSilverMat);
  tabletBody.castShadow = true;
  tabletProp.add(tabletBody);

  const tabletScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.30),
    new THREE.MeshBasicMaterial({ color: 0x161922 })
  );
  tabletScreen.rotation.x = -Math.PI / 2;
  tabletScreen.position.y = 0.012;
  tabletProp.add(tabletScreen);

  const holoChartGroup = new THREE.Group();
  holoChartGroup.position.set(0, 0.04, 0);
  tabletProp.add(holoChartGroup);

  const holoBars = [];
  const barHeights = [0.09, 0.15, 0.13, 0.22, 0.31];
  barHeights.forEach((bh, idx) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.042, bh, 0.042), holoMat);
    bar.position.set((idx - 2) * 0.068, bh / 2, 0);
    holoChartGroup.add(bar);
    holoBars.push({ mesh: bar, baseH: bh, phase: idx * 0.7 });
  });

  // Glowing rising trend line / arrow above bars
  const arrowPoints = [
    new THREE.Vector3(-0.16, 0.14, 0.04),
    new THREE.Vector3(-0.06, 0.22, 0.04),
    new THREE.Vector3(0.04, 0.20, 0.04),
    new THREE.Vector3(0.16, 0.36, 0.04)
  ];
  const arrowCurve = new THREE.CatmullRomCurve3(arrowPoints);
  const arrowTube = new THREE.Mesh(new THREE.TubeGeometry(arrowCurve, 24, 0.01, 8, false), holoMat);
  holoChartGroup.add(arrowTube);

  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.07, 12), holoMat);
  arrowHead.position.set(0.17, 0.37, 0.04);
  arrowHead.rotation.z = -0.62;
  holoChartGroup.add(arrowHead);

  const holoLight = new THREE.PointLight(0xe8c78a, 2.2, 2.2);
  holoLight.position.set(0, 0.28, 0.06);
  holoChartGroup.add(holoLight);

  /* Prop 2: Floating 3D Golden Strategic Astrolabe / Gyroscope (Strategy Stance) */
  const astroProp = new THREE.Group();
  astroProp.position.set(-0.78, 1.56, 0.42);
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
    color: 0xe8d5b5,
    size: 0.026,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ==========================================================================
     INTERACTIVE GAME STATE, CONTROLS, RAYCASTING & ANIMATION LOOP
     ========================================================================== */
  const state = {
    stance: 'growth',       // 'growth' | 'strategy' | 'wave'
    theme: 'studio',        // 'studio' | 'cyber' | 'gold'
    autoSpin: false,
    orbitYaw: 0,
    targetYaw: 0,
    orbitPitch: 0.06,
    targetPitch: 0.06,
    zoom: 5.4,
    targetZoom: 5.4,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    stageX: 0,
    targetStageX: 0,
    pulseT: 0,
    nodT: 0,
    blinkTimer: 2.6,
    blinkAmount: 0,
    heroVisible: true,
    tabHidden: false
  };

  function computeStageX() {
    const isDesktop = window.innerWidth >= 768;
    if (!isDesktop) return 0;
    const isRtl = document.documentElement.dir === 'rtl';
    return isRtl ? -1.05 : 1.05;
  }
  state.stageX = state.targetStageX = computeStageX();
  worldStage.position.x = state.stageX;

  function applyTheme(name) {
    const th = LIGHTING_THEMES[name] || LIGHTING_THEMES.studio;
    state.theme = name;
    scene.background.setHex(th.bg);
    scene.fog.color.setHex(th.bg);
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

  /* --- Pointer & Touch Orbit + Raycast Click on Character --- */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = false, moved = false, startX = 0, startY = 0, downYaw = 0, downPitch = 0;

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    state.pointerX = clamp(nx, -1, 1);
    state.pointerY = clamp(ny, -1, 1);

    if (dragging) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 5) moved = true;
      state.targetYaw = downYaw + dx * 0.0095;
      state.targetPitch = clamp(downPitch + dy * 0.0055, -0.32, 0.48);
    }
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    downYaw = state.targetYaw;
    downPitch = state.targetPitch;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = 'grab';
    if (!moved && e) {
      // Raycast check: did user click directly on Eyad's 3D character?
      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(character.children, true);
      if (hits.length > 0) {
        triggerPulse();
        if (callbacks.onCharacterClick) callbacks.onCharacterClick();
      }
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', () => { dragging = false; canvas.style.cursor = 'grab'; });

  /* Keyboard Video-Game Camera Controls (Arrow keys / A / D) */
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    keys[e.key.toLowerCase()] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  /* Resize & Scroll Visibility */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    state.targetStageX = computeStageX();
  });

  const heroEl = document.getElementById('hero');
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => {
      state.heroVisible = es[0].isIntersecting;
    }, { rootMargin: '120px' }).observe(heroEl);
  }
  document.addEventListener('visibilitychange', () => { state.tabHidden = document.hidden; });

  /* ---------- 60fps Video-Game Animation Loop ---------- */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!state.heroVisible || state.tabHidden) {
      clock.getDelta();
      return;
    }

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Keyboard orbit
    if (keys['arrowleft'] || keys['a']) state.targetYaw -= dt * 1.9;
    if (keys['arrowright'] || keys['d']) state.targetYaw += dt * 1.9;
    if (keys['arrowup'] || keys['w']) state.targetPitch = clamp(state.targetPitch + dt * 1.1, -0.32, 0.48);
    if (keys['arrowdown'] || keys['s']) state.targetPitch = clamp(state.targetPitch - dt * 1.1, -0.32, 0.48);

    if (state.autoSpin && !dragging && !reduced) {
      state.targetYaw += dt * 0.55;
    }

    // Damped spring smoothing
    const damp = 1 - Math.exp(-8 * dt);
    state.orbitYaw = lerp(state.orbitYaw, state.targetYaw, damp);
    state.orbitPitch = lerp(state.orbitPitch, state.targetPitch, damp);
    state.zoom = lerp(state.zoom, state.targetZoom, damp);
    state.smoothPointerX = lerp(state.smoothPointerX, state.pointerX, damp);
    state.smoothPointerY = lerp(state.smoothPointerY, state.pointerY, damp);
    state.stageX = lerp(state.stageX, state.targetStageX, 1 - Math.exp(-6 * dt));
    worldStage.position.x = state.stageX;

    // Orbit character smoothly & elevate camera slightly for heroic proportions
    worldStage.rotation.y = state.orbitYaw;
    const camY = 1.44 + Math.sin(state.orbitPitch) * 1.65;
    const camZ = Math.cos(state.orbitPitch) * state.zoom;
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, 0.85, 0);

    // Cursor-reactive orbiting rim light
    cursorLight.position.set(
      state.stageX + state.smoothPointerX * 2.6,
      1.7 - state.smoothPointerY * 1.2,
      2.6
    );

    /* --- Natural Idle Breathing & Weight Shift --- */
    const breathe = reduced ? 0 : Math.sin(t * 2.1);
    torso.position.y = 0.12 + breathe * 0.014;
    torso.rotation.x = breathe * 0.018;
    torso.rotation.y = state.smoothPointerX * 0.14;

    /* --- Real-Time Head & Eye Look-At Tracking --- */
    const lookYaw = clamp(state.smoothPointerX * 0.55 - (state.stageX * 0.14), -0.65, 0.65);
    const lookPitch = clamp(state.smoothPointerY * 0.34, -0.35, 0.35);
    const nodOffset = state.nodT > 0 ? Math.sin(state.nodT * Math.PI * 2) * 0.18 : 0;
    head.rotation.y = lerp(head.rotation.y, lookYaw, damp);
    head.rotation.x = lerp(head.rotation.x, lookPitch + nodOffset, damp);
    head.rotation.z = lerp(head.rotation.z, -lookYaw * 0.12, damp);

    // Eyes dart slightly further toward cursor than head
    eyes.forEach((ep) => {
      ep.rotation.y = clamp(lookYaw * 0.38, -0.28, 0.28);
      ep.rotation.x = clamp(lookPitch * 0.35, -0.2, 0.2);
    });

    // Natural Blinking Eyelids
    if (!reduced) {
      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.blinkAmount += dt * 16;
        const b = Math.sin(clamp(state.blinkAmount, 0, Math.PI));
        lids.forEach((lid) => { lid.rotation.x = -0.78 + b * 0.92; });
        if (state.blinkAmount >= Math.PI) {
          state.blinkAmount = 0;
          state.blinkTimer = 2.6 + Math.random() * 3.0;
        }
      }
    }

    // Expressive brows raise slightly on wave or click reaction
    const browLift = (state.stance === 'wave' ? 0.016 : 0) + (state.nodT > 0 ? 0.022 * state.nodT : 0);
    brows.forEach((b) => { b.position.y = lerp(b.position.y, 0.142 + browLift, damp); });

    /* --- Skeletal Stance Animations (Growth / Strategy / Wave) --- */
    let lShX = -0.58, lShZ = -0.18, lElX = -0.95;
    let rShX = 0.06,  rShZ = 0.12,  rElX = -0.22, rElZ = 0;
    let tabScale = 1.0, astroScale = 0.001;

    if (state.stance === 'growth') {
      // Left hand holds glowing holographic growth tablet; right arm confident executive pose
      lShX = -0.62 + Math.sin(t * 1.6) * 0.03;
      lShZ = -0.22;
      lElX = -0.98;
      rShX = 0.08 + Math.sin(t * 1.4 + 1) * 0.03;
      rShZ = 0.14;
      rElX = -0.26;
      tabScale = 1.0;
      astroScale = 0.001;
    } else if (state.stance === 'strategy') {
      // Right hand raised gesturing toward levitating golden 3D gyroscope; left hand relaxed
      rShX = -0.88 + Math.sin(t * 2.0) * 0.05;
      rShZ = 0.34;
      rElX = -0.78;
      lShX = -0.18;
      lShZ = -0.14;
      lElX = -0.45;
      tabScale = 0.001;
      astroScale = 1.0;
    } else if (state.stance === 'wave') {
      // Enthusiastic friendly video-game greeting wave!
      rShX = -2.25;
      rShZ = 0.55 + Math.sin(t * 7.2) * 0.12;
      rElX = -0.48;
      rElZ = Math.sin(t * 7.2) * 0.42;
      lShX = -0.24;
      lShZ = -0.15;
      lElX = -0.52;
      tabScale = 0.001;
      astroScale = 0.001;
    }

    armL.shoulder.rotation.x = lerp(armL.shoulder.rotation.x, lShX, damp);
    armL.shoulder.rotation.z = lerp(armL.shoulder.rotation.z, lShZ, damp);
    armL.elbow.rotation.x    = lerp(armL.elbow.rotation.x, lElX, damp);

    armR.shoulder.rotation.x = lerp(armR.shoulder.rotation.x, rShX, damp);
    armR.shoulder.rotation.z = lerp(armR.shoulder.rotation.z, rShZ, damp);
    armR.elbow.rotation.x    = lerp(armR.elbow.rotation.x, rElX, damp);
    armR.elbow.rotation.z    = lerp(armR.elbow.rotation.z, rElZ, damp);

    // Smooth prop transitions
    const sTab = lerp(tabletProp.scale.x, tabScale, damp);
    tabletProp.scale.setScalar(sTab);
    tabletProp.visible = sTab > 0.02;

    const sAst = lerp(astroProp.scale.x, astroScale, damp);
    astroProp.scale.setScalar(sAst);
    astroProp.visible = sAst > 0.02;

    // Animate holographic growth bars
    if (tabletProp.visible) {
      holoBars.forEach((b) => {
        const pulse = 0.85 + Math.sin(t * 2.8 + b.phase) * 0.18;
        b.mesh.scale.y = pulse;
        b.mesh.position.y = (b.baseH * pulse) / 2;
      });
      holoChartGroup.rotation.y = Math.sin(t * 1.1) * 0.18;
    }

    // Animate levitating golden strategic gyroscope
    if (astroProp.visible) {
      astroProp.position.y = 1.56 + Math.sin(t * 2.2) * 0.07;
      astroRing1.rotation.set(t * 1.1, t * 0.7, 0);
      astroRing2.rotation.set(-t * 0.8, t * 1.3, 0.5);
      astroRing3.rotation.set(0.6, -t * 0.9, t * 1.2);
      astroSatellites.forEach((sat, idx) => {
        const a = t * 1.6 + idx * ((Math.PI * 2) / 3);
        sat.position.set(Math.cos(a) * 0.36, Math.sin(a * 1.3) * 0.12, Math.sin(a) * 0.36);
        sat.rotation.set(t * 2, t * 1.5, 0);
      });
    }

    // Holographic pedestal rotation + shockwave pulse
    ticksGroup.rotation.y = t * 0.22;
    hudRing2.rotation.z = -t * 0.14;

    if (state.pulseT > 0) {
      state.pulseT = Math.max(0, state.pulseT - dt * 1.45);
      const p = 1 - state.pulseT;
      pulseRing.scale.setScalar(1 + p * 3.8);
      pulseMat.opacity = state.pulseT * 0.85;
    }
    if (state.nodT > 0) {
      state.nodT = Math.max(0, state.nodT - dt * 1.8);
    }

    // Gentle 3D spatial dust drift
    if (!reduced) {
      particles.rotation.y = t * 0.035;
      particles.position.y = Math.sin(t * 0.4) * 0.08;
    }

    renderer.render(scene, camera);
  }

  animate();

  return {
    setStance(s) {
      state.stance = s;
      triggerPulse();
    },
    setTheme(name) {
      applyTheme(name);
      triggerPulse();
    },
    toggleSpin() {
      state.autoSpin = !state.autoSpin;
      return state.autoSpin;
    },
    zoomBy(delta) {
      state.targetZoom = clamp(state.targetZoom + delta, 3.3, 7.2);
    },
    resetCamera() {
      state.targetYaw = 0;
      state.targetPitch = 0.06;
      state.targetZoom = 5.4;
      state.autoSpin = false;
      triggerPulse();
    },
    updateLayout() {
      state.targetStageX = computeStageX();
    },
    triggerPulse
  };
}
