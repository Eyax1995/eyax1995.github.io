/* ==========================================================================
   EYAX249® — Eyad's 3D character, built entirely in three.js
   No images and no imported model: every part (head, curly hair, glasses,
   face, blazer, shirt, hands, tablet) is three.js geometry and material.
   Proportions are stylised (large head, slim body) and follow the
   reference portraits: curly black hair, round dark glasses, mustache and
   goatee, warm brown skin, navy blazer, open white shirt.
   ========================================================================== */

export function buildEyadAvatar(THREE) {
  const group = new THREE.Group();
  group.name = 'EyadAvatar';
  /* Slightly smaller than life on the stage; feet stay on the pedestal (y = -1.44). */
  const S = 0.88;
  group.scale.setScalar(S);
  group.position.y = -1.44 * (1 - S);

  /* ---------- deterministic random, so the hair is identical on every load ---------- */
  let seed = 249;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  /* ---------- materials ---------- */
  const M = {
    skin:   new THREE.MeshStandardMaterial({ color: 0x8b5a3c, roughness: 0.55, metalness: 0.0 }),
    skinDk: new THREE.MeshStandardMaterial({ color: 0x6f4530, roughness: 0.6 }),
    hair:   new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: 0.78, metalness: 0.05 }),
    blazer: new THREE.MeshStandardMaterial({ color: 0x1d2a45, roughness: 0.72, metalness: 0.04 }),
    lapel:  new THREE.MeshStandardMaterial({ color: 0x18233b, roughness: 0.55, metalness: 0.06 }),
    shirt:  new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.62 }),
    pants:  new THREE.MeshStandardMaterial({ color: 0x182037, roughness: 0.75 }),
    shoe:   new THREE.MeshStandardMaterial({ color: 0x141010, roughness: 0.32, metalness: 0.1 }),
    frame:  new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.3, metalness: 0.6 }),
    lens:   new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0.0, transmission: 0.0, transparent: true, opacity: 0.16 }),
    eyeW:   new THREE.MeshStandardMaterial({ color: 0xf7f3ee, roughness: 0.25 }),
    iris:   new THREE.MeshStandardMaterial({ color: 0x1e120b, roughness: 0.2 }),
    glint:  new THREE.MeshBasicMaterial({ color: 0xffffff }),
    lip:    new THREE.MeshStandardMaterial({ color: 0x5a3123, roughness: 0.5 }),
    teeth:  new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.3 }),
    silver: new THREE.MeshStandardMaterial({ color: 0xc9ccd2, roughness: 0.22, metalness: 0.9 }),
    button: new THREE.MeshStandardMaterial({ color: 0x0f1626, roughness: 0.35, metalness: 0.2 }),
    device: new THREE.MeshStandardMaterial({ color: 0x23262d, roughness: 0.35, metalness: 0.55 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x0b1220, emissive: 0x1c2a44, emissiveIntensity: 0.8, roughness: 0.2 }),
    holo:   new THREE.MeshStandardMaterial({ color: 0xf5d48a, emissive: 0xf0be60, emissiveIntensity: 1.6, roughness: 0.2, transparent: true, opacity: 0.92 })
  };

  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  /* ==========================================================================
     BODY  (feet at y = -1.44 so the shoes rest on the pedestal)
     ========================================================================== */
  const body = new THREE.Group();
  group.add(body);

  /* Torso profile: radius by height, revolved and flattened front to back. */
  const TORSO = [
    [0.000, -0.44], [0.270, -0.42], [0.285, -0.25], [0.275, -0.05],
    [0.300, 0.20], [0.360, 0.44], [0.378, 0.555], [0.330, 0.635],
    [0.200, 0.690], [0.105, 0.712], [0.000, 0.716]
  ];
  const DEPTH = 0.60;
  const torsoR = (y) => {
    for (let i = 0; i < TORSO.length - 1; i++) {
      const [r0, y0] = TORSO[i], [r1, y1] = TORSO[i + 1];
      if (y >= y0 && y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
    }
    return 0;
  };
  const torsoGeo = new THREE.LatheGeometry(TORSO.map(([r, y]) => new THREE.Vector2(r, y)), 56);
  const torso = add(body, torsoGeo, M.blazer);
  torso.scale.z = DEPTH;

  /* A curved patch that hugs the torso front: halfWidth(y) is its half angle. */
  function torsoPatch(y0, y1, halfAngle, centerAngle, lift, mat) {
    const segU = 18, segV = 24;
    const pos = [], idx = [];
    for (let j = 0; j <= segV; j++) {
      const y = y0 + (y1 - y0) * (j / segV);
      const ha = halfAngle(y), ca = centerAngle ? centerAngle(y) : 0;
      const r = torsoR(y) * lift;
      for (let i = 0; i <= segU; i++) {
        const phi = ca + ha * (i / segU * 2 - 1);
        pos.push(r * Math.sin(phi), y, r * Math.cos(phi) * DEPTH);
      }
    }
    for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i, b = a + segU + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return add(body, g, mat);
  }

  /* Open white shirt: a V that narrows to the first button. */
  const vTop = 0.665, vBottom = 0.06;
  const vHalf = (y) => 0.02 + 0.40 * Math.pow(Math.max(0, (y - vBottom) / (vTop - vBottom)), 1.15);
  torsoPatch(vBottom, vTop, vHalf, null, 1.012, M.shirt);

  /* Lapels on each side of the V. */
  [-1, 1].forEach((s) => {
    const lapW = (y) => 0.05 + 0.09 * Math.sin(Math.PI * Math.min(1, (y - vBottom) / (0.60 - vBottom)));
    torsoPatch(vBottom - 0.02, 0.66, (y) => lapW(y) * 0.5, (y) => s * (vHalf(y) + lapW(y) * 0.5), 1.02, M.lapel);
  });

  /* Blazer buttons and pocket square line. */
  add(body, new THREE.SphereGeometry(0.018, 14, 10), M.button, 0, 0.0, torsoR(0.0) * DEPTH + 0.005);
  add(body, new THREE.SphereGeometry(0.018, 14, 10), M.button, 0, -0.17, torsoR(-0.17) * DEPTH + 0.005);
  const pocket = add(body, new THREE.BoxGeometry(0.12, 0.012, 0.01), M.lapel, 0.17, 0.40, 0);
  pocket.position.z = Math.cos(Math.asin(0.17 / torsoR(0.40))) * torsoR(0.40) * DEPTH + 0.004;

  /* Neck and open collar. */
  add(body, new THREE.CylinderGeometry(0.085, 0.095, 0.18, 24), M.skin, 0, 0.75, 0.005);
  [-1, 1].forEach((s) => {
    const c = add(body, new THREE.BoxGeometry(0.11, 0.07, 0.012), M.shirt, s * 0.078, 0.695, 0.118);
    c.rotation.set(-0.35, s * 0.55, s * -0.55);
  });

  /* Hips and legs. */
  const hips = add(body, new THREE.SphereGeometry(0.27, 32, 20), M.pants, 0, -0.44, 0);
  hips.scale.set(1.0, 0.45, DEPTH * 1.15);
  [-1, 1].forEach((s) => {
    add(body, new THREE.CapsuleGeometry(0.108, 0.86, 8, 20), M.pants, s * 0.125, -0.92, 0);
    const shoe = add(body, new THREE.CapsuleGeometry(0.075, 0.13, 8, 16), M.shoe, s * 0.13, -1.39, 0.05);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.05, 1, 0.75);
  });

  /* ==========================================================================
     HEAD  (pivot at the top of the neck so it can turn to follow the cursor)
     ========================================================================== */
  const head = new THREE.Group();
  head.position.set(0, 0.80, 0.015);
  group.add(head);

  const HC = { y: 0.27, rx: 0.222, ry: 0.268, rz: 0.236 };
  const JW = { y: 0.155, z: 0.028, rx: 0.176, ry: 0.150, rz: 0.180 };
  add(head, new THREE.SphereGeometry(1, 48, 36), M.skin, 0, HC.y, 0).scale.set(HC.rx, HC.ry, HC.rz);
  add(head, new THREE.SphereGeometry(1, 40, 28), M.skin, 0, JW.y, JW.z).scale.set(JW.rx, JW.ry, JW.rz);

  /* z of the face surface at (x, y), used to seat the features on the curve. */
  const faceZ = (x, y) => {
    const h = 1 - (x / HC.rx) ** 2 - ((y - HC.y) / HC.ry) ** 2;
    const j = 1 - (x / JW.rx) ** 2 - ((y - JW.y) / JW.ry) ** 2;
    return Math.max(h > 0 ? HC.rz * Math.sqrt(h) : 0, j > 0 ? JW.z + JW.rz * Math.sqrt(j) : 0);
  };

  /* Ears. */
  [-1, 1].forEach((s) => {
    const e = add(head, new THREE.SphereGeometry(0.056, 20, 14), M.skin, s * 0.214, 0.255, -0.01);
    e.scale.set(0.42, 1, 0.78);
  });

  /* Nose. */
  const nose = add(head, new THREE.SphereGeometry(0.042, 24, 16), M.skin, 0, 0.215, faceZ(0, 0.215) + 0.012);
  nose.scale.set(1.0, 0.82, 0.95);
  const bridge = add(head, new THREE.CapsuleGeometry(0.018, 0.07, 6, 12), M.skin, 0, 0.265, faceZ(0, 0.265) - 0.002);
  bridge.rotation.x = -0.25;

  /* Eyes, with a shared blink. */
  const eyes = [];
  [-1, 1].forEach((s) => {
    const x = s * 0.083, y = 0.305, z = faceZ(x, y) - 0.012;
    const eye = new THREE.Group();
    eye.position.set(x, y, z);
    head.add(eye);
    const white = add(eye, new THREE.SphereGeometry(0.031, 24, 16), M.eyeW);
    white.scale.set(1.15, 1, 0.55);
    const iris = add(eye, new THREE.CircleGeometry(0.0175, 24), M.iris, 0, -0.002, 0.0172);
    iris.lookAt(new THREE.Vector3(x * 0.2, y, 2));
    add(eye, new THREE.SphereGeometry(0.0055, 10, 8), M.glint, 0.007, 0.008, 0.0185);
    eyes.push(eye);

    const brow = add(head, new THREE.CapsuleGeometry(0.0105, 0.062, 6, 10), M.hair, s * 0.086, 0.372, faceZ(s * 0.086, 0.372) + 0.006);
    brow.rotation.z = Math.PI / 2 + s * 0.12;
  });

  /* Round dark glasses. */
  [-1, 1].forEach((s) => {
    const x = s * 0.083, y = 0.302, z = faceZ(x, y) + 0.040;
    const rim = add(head, new THREE.TorusGeometry(0.066, 0.0085, 12, 44), M.frame, x, y, z);
    rim.rotation.y = s * 0.12;
    const lens = add(head, new THREE.CircleGeometry(0.064, 36), M.lens, x, y, z - 0.002);
    lens.rotation.y = s * 0.12;
    const arm = add(head, new THREE.CylinderGeometry(0.006, 0.006, 0.23, 8), M.frame, s * 0.192, y + 0.01, z - 0.12);
    arm.rotation.x = Math.PI / 2;
    arm.rotation.z = s * 0.05;
  });
  const bridgeG = add(head, new THREE.TorusGeometry(0.022, 0.006, 8, 16, Math.PI), M.frame, 0, 0.314, faceZ(0, 0.30) + 0.044);
  bridgeG.rotation.z = 0;

  /* Smile, teeth, mustache and goatee. */
  const mouthY = 0.128, mouthZ = faceZ(0, 0.128) - 0.004;
  const teeth = add(head, new THREE.CircleGeometry(0.058, 28, Math.PI, Math.PI), M.teeth, 0, mouthY + 0.012, mouthZ + 0.004);
  teeth.scale.set(1, 0.46, 1);
  const smile = add(head, new THREE.TorusGeometry(0.058, 0.0085, 10, 32, Math.PI), M.lip, 0, mouthY + 0.012, mouthZ + 0.002);
  smile.rotation.z = Math.PI;
  smile.scale.set(1, 0.48, 1);
  const stache = add(head, new THREE.TorusGeometry(0.056, 0.011, 8, 28, Math.PI * 0.86), M.hair, 0, 0.152, faceZ(0, 0.16) + 0.004);
  stache.rotation.z = Math.PI * 0.07;
  stache.scale.set(1.05, 0.30, 0.6);
  const goatee = add(head, new THREE.SphereGeometry(0.042, 20, 14), M.hair, 0, 0.052, faceZ(0, 0.06) - 0.012);
  goatee.scale.set(0.95, 0.72, 0.5);

  /* Curly hair: a dark cap plus hundreds of small curls, taller on top. */
  const HB = { y: 0.305, z: -0.012, rx: 0.236, ry: 0.272, rz: 0.250 };
  const cap = add(head, new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), M.hair, 0, HB.y + 0.01, HB.z);
  cap.scale.set(HB.rx * 0.99, HB.ry * 0.98, HB.rz * 0.99);
  const curlGeo = new THREE.SphereGeometry(1, 12, 9);
  const CURLS = 760;
  const curls = new THREE.InstancedMesh(curlGeo, M.hair, CURLS);
  const dm = new THREE.Object3D();
  let placed = 0;
  for (let tries = 0; placed < CURLS && tries < CURLS * 12; tries++) {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2;
    const sq = Math.sqrt(1 - u * u);
    const d = new THREE.Vector3(sq * Math.cos(th), u, sq * Math.sin(th));
    const frontLimit = d.z > 0 ? 0.40 + d.z * 0.22 : 0.08;
    if (d.y < frontLimit) continue;
    if (Math.abs(d.x) > 0.70 && d.y < 0.28) continue;
    const lift = 1.02 + 0.26 * Math.max(0, d.y) ** 2 + rnd() * 0.05;
    dm.position.set(d.x * HB.rx * lift, HB.y + d.y * HB.ry * lift, HB.z + d.z * HB.rz * lift);
    const s = 0.030 + rnd() * 0.024;
    dm.scale.set(s, s * (0.85 + rnd() * 0.3), s);
    dm.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    dm.updateMatrix();
    curls.setMatrixAt(placed++, dm.matrix);
  }
  curls.count = placed;
  head.add(curls);

  /* ==========================================================================
     ARMS  (shoulder → elbow → hand, posed per stance)
     ========================================================================== */
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.355, 0.565, 0);
    group.add(shoulder);
    add(shoulder, new THREE.SphereGeometry(0.098, 20, 16), M.blazer, 0, -0.01, 0);
    add(shoulder, new THREE.CapsuleGeometry(0.086, 0.34, 8, 18), M.blazer, 0, -0.22, 0);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.44, 0);
    shoulder.add(elbow);
    add(elbow, new THREE.CapsuleGeometry(0.077, 0.30, 8, 18), M.blazer, 0, -0.19, 0);
    const cuff = add(elbow, new THREE.CylinderGeometry(0.066, 0.066, 0.035, 20), M.shirt, 0, -0.395, 0);
    cuff.scale.set(1, 1, 0.95);
    const hand = new THREE.Group();
    hand.position.set(0, -0.44, 0);
    elbow.add(hand);
    const palm = add(hand, new THREE.SphereGeometry(0.058, 20, 16), M.skin, 0, -0.035, 0);
    palm.scale.set(0.78, 1.15, 0.52);
    const thumb = add(hand, new THREE.CapsuleGeometry(0.017, 0.05, 6, 10), M.skin, side * -0.04, -0.02, 0.02);
    thumb.rotation.z = side * 0.6;
    return { shoulder, elbow, hand };
  }
  const R = makeArm(-1);   // his right hand, on the viewer's left
  const L = makeArm(1);    // his left hand, on the viewer's right

  /* Silver watch on the left wrist. */
  const watch = add(L.elbow, new THREE.TorusGeometry(0.07, 0.012, 10, 28), M.silver, 0, -0.36, 0);
  watch.rotation.x = Math.PI / 2;
  add(L.elbow, new THREE.CylinderGeometry(0.03, 0.03, 0.012, 20), M.silver, 0, -0.36, 0.072).rotation.x = Math.PI / 2;

  /* Tablet with a glowing growth chart, carried in the right hand. */
  const tablet = new THREE.Group();
  /* Held in front of the waist; the hands are posed to meet its edges. */
  tablet.position.set(-0.05, 0.02, 0.34);
  tablet.rotation.set(0.42, 0.12, 0.04);
  group.add(tablet);
  add(tablet, new THREE.BoxGeometry(0.36, 0.018, 0.25), M.device);
  add(tablet, new THREE.BoxGeometry(0.33, 0.004, 0.22), M.screen, 0, 0.011, 0);
  const chart = new THREE.Group();
  chart.position.set(0, 0.05, -0.02);
  tablet.add(chart);
  [0.05, 0.08, 0.06, 0.11, 0.15, 0.20].forEach((h, i) => {
    add(chart, new THREE.BoxGeometry(0.03, h, 0.012), M.holo, -0.10 + i * 0.042, h / 2, 0);
  });
  const arrowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 0.07, 0.01), new THREE.Vector3(-0.03, 0.12, 0.01),
    new THREE.Vector3(0.04, 0.15, 0.01), new THREE.Vector3(0.13, 0.25, 0.01)
  ]);
  add(chart, new THREE.TubeGeometry(arrowCurve, 24, 0.006, 8, false), M.holo);
  const tip = add(chart, new THREE.ConeGeometry(0.018, 0.045, 12), M.holo, 0.135, 0.262, 0.01);
  tip.rotation.z = -0.72;

  /* ==========================================================================
     STANCES
     ========================================================================== */
  const POSES = {
    growth: {
      R: { sx: -0.22, sz: 0.06, ex: -1.25, ez: 0.38, hx: 0.0 },
      L: { sx: -0.20, sz: -0.06, ex: -1.10, ez: -0.62, hx: 0.0 },
      tablet: 1, headTilt: 0.04
    },
    strategy: {
      R: { sx: -0.55, sz: -0.62, ex: -1.25, ez: 0.0, hx: 0.55 },
      L: { sx: 0.02, sz: 0.07, ex: -0.18, ez: 0.0, hx: 0.0 },
      tablet: 0, headTilt: -0.08
    },
    wave: {
      R: { sx: 0.02, sz: -0.07, ex: -0.18, ez: 0.0, hx: 0.0 },
      L: { sx: -0.22, sz: 1.05, ex: 0.0, ez: 1.95, hx: 0.0 },
      tablet: 0, headTilt: 0.08
    }
  };
  const cur = JSON.parse(JSON.stringify(POSES.growth));
  let stance = 'growth';
  let tabletScale = 1;

  function applyArm(arm, p) {
    arm.shoulder.rotation.set(p.sx, 0, p.sz);
    arm.elbow.rotation.set(p.ex, 0, p.ez);
    arm.hand.rotation.set(p.hx, 0, 0);
  }

  /* ==========================================================================
     LIGHTING FOR THE CHARACTER
     ========================================================================== */
  const lights = new THREE.Group();
  const hemi = new THREE.HemisphereLight(0xfff3e4, 0x1a1c24, 0.55);
  const key = new THREE.DirectionalLight(0xffefdc, 1.35);
  key.position.set(2.2, 3.2, 3.6);
  const fill = new THREE.DirectionalLight(0xbfd0ff, 0.45);
  fill.position.set(-3.0, 1.2, 2.0);
  const rim = new THREE.DirectionalLight(0xf2cfa0, 1.6);
  rim.position.set(-1.6, 2.4, -3.2);
  const rim2 = new THREE.DirectionalLight(0xf2cfa0, 1.1);
  rim2.position.set(2.2, 1.6, -3.0);
  lights.add(hemi, key, fill, rim, rim2);

  /* ==========================================================================
     PUBLIC API
     ========================================================================== */
  let blinkT = 2.4;

  function update(t, dt, opt = {}) {
    if (opt.stance && opt.stance !== stance) stance = opt.stance;
    const target = POSES[stance] || POSES.growth;
    const k = 1 - Math.exp(-7 * dt);
    ['R', 'L'].forEach((side) => {
      Object.keys(target[side]).forEach((p) => { cur[side][p] += (target[side][p] - cur[side][p]) * k; });
    });
    cur.headTilt += (target.headTilt - cur.headTilt) * k;
    tabletScale += (target.tablet - tabletScale) * k;

    const r = { ...cur.R }, l = { ...cur.L };
    if (stance === 'wave' && !opt.reduced) l.ez += Math.sin(t * 7.0) * 0.32;
    if (!opt.reduced) {
      const sway = Math.sin(t * 2.0) * 0.02;
      r.sz -= sway; l.sz += sway;
    }
    applyArm(R, r);
    applyArm(L, l);
    tablet.scale.setScalar(Math.max(0.001, tabletScale));
    tablet.visible = tabletScale > 0.02;
    chart.position.y = 0.05 + (opt.reduced ? 0 : Math.sin(t * 2.2) * 0.008);

    const lx = opt.lookX || 0, ly = opt.lookY || 0;
    head.rotation.y += ((lx * 0.45) - head.rotation.y) * k;
    head.rotation.x += ((ly * 0.22) - head.rotation.x) * k;
    head.rotation.z += ((cur.headTilt - lx * 0.06) - head.rotation.z) * k;
    body.scale.set(1, 1 + (opt.reduced ? 0 : Math.sin(t * 2.0) * 0.006), 1);

    blinkT -= dt;
    let lid = 1;
    if (blinkT < 0.12) lid = Math.max(0.08, Math.abs(blinkT - 0.06) / 0.06);
    if (blinkT < 0) blinkT = 2.6 + Math.random() * 2.8;
    eyes.forEach((e) => { e.scale.y = lid; });
  }

  function setRim(color, strength) {
    rim.color.setHex(color);
    rim2.color.setHex(color);
    rim.intensity = 1.0 + strength * 3.0;
    rim2.intensity = 0.7 + strength * 2.0;
  }

  function setFlash(v) {
    M.holo.emissiveIntensity = 1.6 + v * 1.4;
    key.intensity = 1.35 + v * 0.5;
  }

  function setHolo(color) {
    M.holo.color.setHex(color);
    M.holo.emissive.setHex(color);
  }

  applyArm(R, cur.R);
  applyArm(L, cur.L);

  return { group, lights, update, setRim, setFlash, setHolo };
}
