/* ==========================================================================
   EYAX249® — Real-Time WebGL2 Three.js 3D Video-Game Character Engine (v2 Sculpted)
   Features:
   - Procedural HDR Studio Environment Reflections (PMREMGenerator)
   - Anatomically seamless sculpted 3D character of Eyad Al-Mughira:
     tapered curly hair crown, sleek reflective round glasses, natural Pixar eyes
     with real-time gaze tracking & blinking, flush sculpted smile/mustache/goatee,
     tailored midnight-navy blazer overlapping trousers with zero joint gaps
   - 3 Real-time Game Stances:
     1) Growth — outward-facing glowing 3D holographic bar-chart & rising arrow tablet
     2) Strategy — levitating counter-rotating 3D golden astrolabe/gyroscope
     3) Wave — clear outward friendly greeting wave with zero glasses clipping
   - Full 360° damped camera orbit (drag/touch/WASD/arrows), zoom, raycast click pulse,
     and 3 dramatic real-time lighting themes (Studio / Cyber / Gold)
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
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  /* ---------- Scene & Camera ---------- */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080a);
  scene.fog = new THREE.FogExp2(0x07080a, 0.048);

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.95, 6.1);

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
    addLightPanel(0xfff4e4, 2.8, [0, 6, 3], [Math.PI / 2.4, 0, 0]);
    addLightPanel(0xe8c793, 2.4, [6, 2.5, 2], [0, -Math.PI / 2.2, 0]);
    addLightPanel(0x7ca6d8, 2.0, [-6, 3, -1], [0, Math.PI / 2.1, 0]);
    addLightPanel(0xffffff, 1.4, [0, 1, -6], [0, 0, 0]);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }
  scene.environment = buildStudioEnv();

  /* ---------- Dynamic Multi-Light Game Studio Rig ---------- */
  const hemiLight = new THREE.HemisphereLight(0xdce6f5, 0x1a1512, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dd, 2.7);
  keyLight.position.set(3.2, 4.8, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.camera.bottom = -1.8;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.SpotLight(0xd4af7a, 24, 15, Math.PI / 3.8, 0.65, 1.1);
  rimLight.position.set(-2.6, 3.2, -2.4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x88b4e8, 5.5, 13);
  fillLight.position.set(2.8, 1.6, -1.5);
  scene.add(fillLight);

  const cursorLight = new THREE.PointLight(0xe8c794, 6.0, 10);
  cursorLight.position.set(0, 1.8, 2.8);
  scene.add(cursorLight);

  const LIGHTING_THEMES = {
    studio: {
      bg: 0x07080a, hemiSky: 0xdce6f5,
      key: 0xfff2e0, keyInt: 2.7,
      rim: 0xd4af7a, rimInt: 24,
      fill: 0x7ea8dc, fillInt: 5.5,
      cursor: 0xf0d2a2,
      hudRing: 0xd4af7a,
      holo: 0xf0c97e
    },
    cyber: {
      bg: 0x040914, hemiSky: 0x7dd3fc,
      key: 0xd8f3ff, keyInt: 2.5,
      rim: 0x22d3ee, rimInt: 42,
      fill: 0x38bdf8, fillInt: 12.0,
      cursor: 0x2dd4bf,
      hudRing: 0x22d3ee,
      holo: 0x38f2d8
    },
    gold: {
      bg: 0x0a0704, hemiSky: 0xffe4b5,
      key: 0xffdfaa, keyInt: 3.1,
      rim: 0xf5b841, rimInt: 38,
      fill: 0xd98a2b, fillInt: 10.0,
      cursor: 0xffd275,
      hudRing: 0xf5b841,
      holo: 0xffd275
    }
  };

  /* ---------- Procedural High-Res Iris Texture ---------- */
  function createIrisTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const cx = 128, cy = 128;

    const sg = ctx.createRadialGradient(cx, cy, 38, cx, cy, 128);
    sg.addColorStop(0, '#ffffff');
    sg.addColorStop(0.75, '#efebe5');
    sg.addColorStop(1, '#c8beb4');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, 256, 256);

    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#1b110b';
    ctx.fill();

    const ig = ctx.createRadialGradient(cx, cy, 14, cx, cy, 44);
    ig.addColorStop(0, '#5e341c');
    ig.addColorStop(0.55, '#3b1e10');
    ig.addColorStop(1, '#1a0d07');
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fillStyle = ig;
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      ctx.rotate(a);
      ctx.strokeStyle = i % 2 ? 'rgba(165, 102, 56, 0.28)' : 'rgba(18, 9, 5, 0.34)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(42, 0);
      ctx.stroke();
      ctx.rotate(-a);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#070505';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx - 11, cy - 12, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 10, cy + 9, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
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
    clearcoat: 0.05,
    clearcoatRoughness: 0.55
  });

  const lipMat = new THREE.MeshPhysicalMaterial({
    color: 0x6f4030,
    roughness: 0.44,
    sheen: 0.28,
    sheenColor: new THREE.Color(0xb87860)
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x16110f,
    roughness: 0.72,
    metalness: 0.04,
    sheen: 0.52,
    sheenRoughness: 0.52,
    sheenColor: new THREE.Color(0x4a3a2f)
  });

  const blazerMat = new THREE.MeshPhysicalMaterial({
    color: 0x182338,
    roughness: 0.72,
    metalness: 0.08,
    sheen: 0.68,
    sheenRoughness: 0.58,
    sheenColor: new THREE.Color(0x476191)
  });

  const lapelMat = new THREE.MeshPhysicalMaterial({
    color: 0x121b2c,
    roughness: 0.62,
    metalness: 0.1,
    sheen: 0.55,
    sheenColor: new THREE.Color(0x3a527d)
  });

  const shirtMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b2f37,
    roughness: 0.8,
    metalness: 0.05,
    sheen: 0.35,
    sheenColor: new THREE.Color(0x525866)
  });

  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: 0x121928,
    roughness: 0.78,
    metalness: 0.06,
    sheen: 0.38,
    sheenColor: new THREE.Color(0x2d3f63)
  });

  const glassesFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c20,
    roughness: 0.22,
    metalness: 0.76
  });

  const glassesLensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.2,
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
     BUILD SEAMLESS ARTICULATED 3D CHARACTER OF EYAD AL-MUGHIRA
     ========================================================================== */
  const character = new THREE.Group();
  character.position.y = -0.80;
  worldStage.add(character);

  /* --- Seamless Pelvis + Tailored Trousers + Executive Shoes --- */
  const hips = new THREE.Group();
  hips.position.y = 0.96;
  character.add(hips);

  // Pelvis block seamlessly bridges torso & thighs with zero gap at any angle
  const pelvisBlock = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 20), pantsMat);
  pelvisBlock.scale.set(1.06, 0.65, 0.72);
  pelvisBlock.position.set(0, -0.02, 0);
  pelvisBlock.castShadow = true;
  hips.add(pelvisBlock);

  [-0.125, 0.125].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.70, 12, 24), pantsMat);
    leg.position.set(lx, -0.44, 0);
    leg.castShadow = true;
    leg.receiveShadow = true;
    hips.add(leg);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.15, 10, 18), glassesFrameMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.05, 1.0, 0.62);
    shoe.position.set(lx, -0.90, 0.07);
    shoe.castShadow = true;
    hips.add(shoe);
  });

  /* --- Spine & Seamless Tailored Executive Torso --- */
  const torso = new THREE.Group();
  torso.position.y = -0.04; // Overlaps pelvis cleanly — zero air gap!
  hips.add(torso);

  const torsoPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.295, 0.02),
    new THREE.Vector2(0.285, 0.16),
    new THREE.Vector2(0.27, 0.34),
    new THREE.Vector2(0.32, 0.60),
    new THREE.Vector2(0.365, 0.84),
    new THREE.Vector2(0.34, 0.96),
    new THREE.Vector2(0.18, 1.04),
    new THREE.Vector2(0.01, 1.05)
  ];
  const jacketBody = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 44), blazerMat);
  jacketBody.scale.set(1.06, 1.0, 0.66);
  jacketBody.castShadow = true;
  jacketBody.receiveShadow = true;
  torso.add(jacketBody);

  // Smooth tailored shoulder caps fused into blazer shoulders
  [-1, 1].forEach((side) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 18), blazerMat);
    cap.scale.set(1.05, 0.95, 0.92);
    cap.position.set(side * 0.335, 0.89, 0);
    cap.castShadow = true;
    torso.add(cap);
  });

  // Charcoal shirt V-front & smooth collar wrap around neck base
  const shirtFront = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.48, 28), shirtMat);
  shirtFront.rotation.x = Math.PI;
  shirtFront.scale.set(1.0, 1.0, 0.5);
  shirtFront.position.set(0, 0.83, 0.16);
  torso.add(shirtFront);

  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.11, 28), shirtMat);
  collarRing.position.set(0, 1.03, 0.01);
  torso.add(collarRing);

  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.44, 0.032), lapelMat);
    lapel.position.set(side * 0.125, 0.78, 0.212);
    lapel.rotation.set(-0.07, side * 0.26, -side * 0.21);
    lapel.castShadow = true;
    torso.add(lapel);
  });

  [0.44, 0.29].forEach((by) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.012, 16), glassesFrameMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0.014, by, 0.205);
    torso.add(btn);
  });
  const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.02, 0.016), metalGoldMat);
  pocketSquare.position.set(0.215, 0.75, 0.21);
  pocketSquare.rotation.set(0, 0.22, 0.08);
  torso.add(pocketSquare);

  /* --- Seamless Neck & Refined Stylized Pixar Head --- */
  const neck = new THREE.Group();
  neck.position.set(0, 1.04, 0.01);
  torso.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.122, 0.26, 26), skinMat);
  neckMesh.position.y = 0.09;
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.35, 0.015);
  neck.add(head);

  const headGeo = new THREE.SphereGeometry(0.355, 64, 48);
  const posAttr = headGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);
    y *= 1.13;
    if (y < 0) {
      const t = clamp(-y / 0.40, 0, 1);
      x *= 1.0 - t * 0.28;
      z *= 1.0 - t * 0.14;
      if (z > 0 && t > 0.45) z += (t - 0.45) * 0.04;
    }
    if (y > -0.10 && y < 0.06 && z > 0.15) x *= 1.03;
    if (y > 0.04 && y < 0.13 && z > 0.22) z += 0.012;
    posAttr.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();

  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 18), skinMat);
    ear.scale.set(0.48, 1.12, 0.72);
    ear.position.set(side * 0.342, 0.0, -0.02);
    ear.rotation.y = side * 0.2;
    ear.castShadow = true;
    head.add(ear);
  });

  // Sculpted Nose
  const noseGroup = new THREE.Group();
  noseGroup.position.set(0, -0.025, 0.335);
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.075, 10, 16), skinMat);
  noseBridge.rotation.x = -0.22;
  noseBridge.position.y = 0.02;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.039, 18, 16), skinMat);
  noseTip.scale.set(1.16, 0.82, 0.9);
  noseTip.position.set(0, -0.028, 0.018);
  noseGroup.add(noseBridge, noseTip);
  head.add(noseGroup);

  // Natural Pixar Eyes (properly seated, wide-awake resting lids, smooth blink)
  const irisTex = createIrisTexture();
  const eyeBallMat = new THREE.MeshPhysicalMaterial({
    map: irisTex, roughness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.02
  });

  const eyes = [];
  const lids = [];
  const brows = [];
  [-1, 1].forEach((side) => {
    const socket = new THREE.Group();
    socket.position.set(side * 0.118, 0.052, 0.292);
    head.add(socket);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.056, 28, 24), eyeBallMat);
    eyeball.rotation.y = -Math.PI / 2;
    const eyePivot = new THREE.Group();
    eyePivot.add(eyeball);
    socket.add(eyePivot);
    eyes.push(eyePivot);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.060, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
      skinMat
    );
    lid.rotation.x = -1.16; // Wide awake natural resting position
    socket.add(lid);
    lids.push(lid);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.088, 8, 14), hairMat);
    brow.rotation.z = Math.PI / 2 - side * 0.12;
    brow.position.set(side * 0.12, 0.145, 0.322);
    head.add(brow);
    brows.push(brow);
  });

  // Flush Sculpted Smile, Mustache & Chin Beard
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.085, -0.122, 0.312),
    new THREE.Vector3(-0.04, -0.146, 0.335),
    new THREE.Vector3(0, -0.152, 0.340),
    new THREE.Vector3(0.04, -0.146, 0.335),
    new THREE.Vector3(0.085, -0.122, 0.312)
  ]);
  const smileLip = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 24, 0.013, 10, false), lipMat);
  head.add(smileLip);

  const teethCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.062, -0.126, 0.320),
    new THREE.Vector3(0, -0.140, 0.338),
    new THREE.Vector3(0.062, -0.126, 0.320)
  ]);
  const smileTeeth = new THREE.Mesh(
    new THREE.TubeGeometry(teethCurve, 20, 0.011, 8, false),
    new THREE.MeshPhysicalMaterial({ color: 0xfaf7f2, roughness: 0.2, clearcoat: 0.7 })
  );
  head.add(smileTeeth);

  const stacheCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.088, -0.114, 0.318),
    new THREE.Vector3(-0.036, -0.098, 0.342),
    new THREE.Vector3(0, -0.096, 0.346),
    new THREE.Vector3(0.036, -0.098, 0.342),
    new THREE.Vector3(0.088, -0.114, 0.318)
  ]);
  const mustache = new THREE.Mesh(new THREE.TubeGeometry(stacheCurve, 24, 0.011, 10, false), hairMat);
  head.add(mustache);

  const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 14), hairMat);
  goatee.scale.set(1.12, 0.48, 0.56);
  goatee.position.set(0, -0.245, 0.265);
  head.add(goatee);

  // Sleek Round Dark-Rimmed Eyeglasses (positioned squarely over eyes)
  const glasses = new THREE.Group();
  glasses.position.set(0, 0.052, 0.362);
  head.add(glasses);

  [-1, 1].forEach((side) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.0095, 16, 42), glassesFrameMat);
    rim.position.set(side * 0.122, 0, 0);
    rim.castShadow = true;
    glasses.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.096, 32), glassesLensMat);
    lens.position.set(side * 0.122, 0, 0.003);
    glasses.add(lens);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.013, 0.38), glassesFrameMat);
    arm.position.set(side * 0.228, 0.012, -0.185);
    arm.rotation.y = side * 0.05;
    glasses.add(arm);
  });

  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0075, 10, 20, Math.PI), glassesFrameMat);
  bridge.position.set(0, 0.008, 0.002);
  glasses.add(bridge);

  // Dense, Tightly Tapered 3D Curly Hair Crown (148 crisp tight curls)
  const hairGroup = new THREE.Group();
  head.add(hairGroup);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.365, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hairCap.position.set(0, 0.07, -0.018);
  hairCap.rotation.x = -0.16;
  hairCap.scale.set(0.98, 1.05, 1.0);
  hairGroup.add(hairCap);

  let seed = 2491995;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  const curlGeo = new THREE.TorusGeometry(0.031, 0.017, 8, 14);
  const puffGeo = new THREE.SphereGeometry(0.038, 12, 10);
  for (let i = 0; i < 148; i++) {
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(1 - v * 0.64);
    const r = 0.355 + rand() * 0.048;

    let x = r * Math.sin(phi) * Math.cos(theta) * 0.94;
    let y = r * Math.cos(phi) * 0.95 + 0.145;
    let z = r * Math.sin(phi) * Math.sin(theta) * 0.94 - 0.015;

    if (z > 0.18 && y < 0.30) {
      y -= 0.025;
      z += 0.022;
    }

    const mesh = new THREE.Mesh(i % 2 === 0 ? curlGeo : puffGeo, hairMat);
    const s = 0.72 + rand() * 0.45;
    mesh.scale.setScalar(s);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    mesh.castShadow = true;
    hairGroup.add(mesh);
  }

  /* --- Seamless Articulated Arms + Watch + Stylized Hands --- */
  function createArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.345, 0.89, 0.0);
    torso.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.30, 10, 20), blazerMat);
    upperArm.position.y = -0.17;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.35;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.27, 10, 20), blazerMat);
    forearm.position.y = -0.15;
    forearm.castShadow = true;
    elbow.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.060, 0.042, 20), shirtMat);
    cuff.position.y = -0.305;
    elbow.add(cuff);

    const hand = new THREE.Group();
    hand.position.y = -0.35;
    elbow.add(hand);

    if (side === 1) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 10, 24), metalSilverMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.032;
      hand.add(band);

      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 20), metalSilverMat);
      dial.rotation.z = Math.PI / 2;
      dial.position.set(0.062, 0.032, 0.01);
      hand.add(dial);
    }

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 16), skinMat);
    palm.scale.set(0.88, 1.12, 0.62);
    palm.position.y = -0.045;
    palm.castShadow = true;
    hand.add(palm);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.048, 6, 10), skinMat);
      finger.position.set((f - 1.5) * 0.024, -0.115, 0.008);
      finger.rotation.x = 0.14;
      hand.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.042, 6, 10), skinMat);
    thumb.position.set(-side * 0.058, -0.052, 0.022);
    thumb.rotation.z = side * 0.62;
    hand.add(thumb);

    return { shoulder, elbow, hand };
  }

  const armR = createArm(-1); // Character's right arm
  const armL = createArm(1);  // Character's left arm (wears silver watch)

  /* ==========================================================================
     INTERACTIVE 3D PROPS (Outward-Facing Glowing Holographic Chart & Golden Gyro)
     ========================================================================== */

  /* Prop 1: Sleek Holographic Growth Tablet — anchored cleanly in front of left hand facing camera! */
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

  // Glowing 3D Bar Chart + Rising Arrow projecting UPWARD & OUTWARD directly toward the viewer!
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

    // Idle breathing
    const breathe = reduced ? 0 : Math.sin(t * 2.0);
    torso.position.y = -0.04 + breathe * 0.012;
    torso.rotation.x = breathe * 0.015;
    torso.rotation.y = state.smoothPointerX * 0.14;

    // Head & Eye Look-At Tracking
    const lookYaw = clamp(state.smoothPointerX * 0.52 - (state.stageX * 0.12), -0.62, 0.62);
    const lookPitch = clamp(state.smoothPointerY * 0.30, -0.32, 0.32);
    const nodOffset = state.nodT > 0 ? Math.sin(state.nodT * Math.PI * 2) * 0.16 : 0;
    head.rotation.y = lerp(head.rotation.y, lookYaw, damp);
    head.rotation.x = lerp(head.rotation.x, lookPitch + nodOffset, damp);
    head.rotation.z = lerp(head.rotation.z, -lookYaw * 0.1, damp);

    eyes.forEach((ep) => {
      ep.rotation.y = clamp(lookYaw * 0.35, -0.25, 0.25);
      ep.rotation.x = clamp(lookPitch * 0.32, -0.18, 0.18);
    });

    if (!reduced) {
      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.blinkAmount += dt * 16;
        const b = Math.sin(clamp(state.blinkAmount, 0, Math.PI));
        lids.forEach((lid) => { lid.rotation.x = -1.16 + b * 1.25; });
        if (state.blinkAmount >= Math.PI) {
          state.blinkAmount = 0;
          state.blinkTimer = 2.6 + Math.random() * 3.0;
        }
      }
    }

    const browLift = (state.stance === 'wave' ? 0.014 : 0) + (state.nodT > 0 ? 0.018 * state.nodT : 0);
    brows.forEach((b) => { b.position.y = lerp(b.position.y, 0.145 + browLift, damp); });

    /* --- Refined Skeletal Stance Poses (Zero Clipping!) --- */
    let lShX = -0.42, lShZ = 0.08,  lElX = -0.82;
    let rShX = 0.06,  rShZ = -0.08, rElX = -0.20, rElZ = 0;
    let tabScale = 1.0, astroScale = 0.001;

    if (state.stance === 'growth') {
      // Left hand gently supports the floating glowing holographic growth tablet
      lShX = -0.44 + Math.sin(t * 1.6) * 0.025;
      lShZ = 0.06;
      lElX = -0.86;
      rShX = 0.08 + Math.sin(t * 1.4 + 1) * 0.025;
      rShZ = -0.08;
      rElX = -0.24;
      tabScale = 1.0;
      astroScale = 0.001;
    } else if (state.stance === 'strategy') {
      // Right arm gestures cleanly outward toward levitating golden gyroscope
      rShX = -0.78 + Math.sin(t * 2.0) * 0.04;
      rShZ = -0.36;
      rElX = -0.72;
      lShX = -0.12;
      lShZ = 0.10;
      lElX = -0.36;
      tabScale = 0.001;
      astroScale = 1.0;
    } else if (state.stance === 'wave') {
      // Clean outward greeting wave well clear of glasses & face!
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

    armL.shoulder.rotation.x = lerp(armL.shoulder.rotation.x, lShX, damp);
    armL.shoulder.rotation.z = lerp(armL.shoulder.rotation.z, lShZ, damp);
    armL.elbow.rotation.x    = lerp(armL.elbow.rotation.x, lElX, damp);

    armR.shoulder.rotation.x = lerp(armR.shoulder.rotation.x, rShX, damp);
    armR.shoulder.rotation.z = lerp(armR.shoulder.rotation.z, rShZ, damp);
    armR.elbow.rotation.x    = lerp(armR.elbow.rotation.x, rElX, damp);
    armR.elbow.rotation.z    = lerp(armR.elbow.rotation.z, rElZ, damp);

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
    triggerPulse
  };
}
