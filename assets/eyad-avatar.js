/* ==========================================================================
   EYAX249® — Eyad's 3D character in three.js
   assets/models/eyad-avatar.glb: textured model generated from Eyad's front
   portrait render, then rigged in Blender (spine, neck, head and the free
   arm), full-resolution 4096px texture, no compression.
   Live behaviour (all three.js):
     - head and eyes follow the cursor, the eyes blink
     - "wave" stance raises the free hand and really waves
     - the material stays opaque (dithered fade at the hem), so the back of
       the body never shows through the front while it turns
   ========================================================================== */
import { GLTFLoader } from './vendor/GLTFLoader.js';

const MODEL_URL = new URL('./models/eyad-avatar.glb?v=3', import.meta.url).href;
/* Shown in the model's place while it downloads, and kept if it never arrives. */
const POSTER_URL = new URL('./pixar3d/growth_0.webp', import.meta.url).href;
const POSTER_ASPECT = 864 / 1152;
const FEET_Y = -1.62;   /* a little below the pedestal top (-1.44): the faded hem sits in its glow */
const HEIGHT = 2.62;    /* rendered height of the character */

/* Eye geometry in model space (metres, glTF axes), measured on the texture. */
const EYES = {
  ellL: [-0.02803, 0.88394, 0.02284, 0.01009], irisL: [-0.02431, 0.88340, 0.0101],
  ellR: [ 0.05697, 0.88341, 0.02178, 0.01009], irisR: [ 0.05750, 0.88309, 0.0101],
};
const EYE_CENTER = [0.0145, 0.8835, 0.062];

export function buildEyadAvatar(THREE, { onReady } = {}) {
  const group = new THREE.Group();
  group.name = 'EyadAvatar';
  const body = new THREE.Group();          /* whole-body motion, pivot at the feet */
  body.position.y = FEET_Y;
  group.add(body);

  const U = {
    uNode:  { value: new THREE.Matrix4() },
    uEllL:  { value: new THREE.Vector4(...EYES.ellL) },
    uEllR:  { value: new THREE.Vector4(...EYES.ellR) },
    uIrisL: { value: new THREE.Vector3(...EYES.irisL) },
    uIrisR: { value: new THREE.Vector3(...EYES.irisR) },
    uLook:  { value: new THREE.Vector2() },
    uBlink: { value: 0 },
    uFade:  { value: new THREE.Vector2(0.015, 0.17) },
    uFlash: { value: 0 },
  };

  let model = null, bones = {}, rest = {}, eyeLocal = null, eyeAxes = null;
  const mats = [];

  /* placeholder: the character's front render, standing on the pedestal */
  let poster = null;
  new THREE.TextureLoader().load(POSTER_URL, (tex) => {
    if (model) { tex.dispose(); return; }
    tex.colorSpace = THREE.SRGBColorSpace;
    poster = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    poster.center.set(0.5, 0);
    poster.scale.set(HEIGHT * 1.08 * POSTER_ASPECT, HEIGHT * 1.08, 1);
    poster.position.y = FEET_Y;
    group.add(poster);
  });
  function dropPoster() {
    if (!poster) return;
    group.remove(poster);
    poster.material.map.dispose(); poster.material.dispose();
    poster = null;
  }

  new GLTFLoader().load(MODEL_URL, (gltf) => {
    model = gltf.scene;
    model.updateMatrixWorld(true);
    model.traverse((o) => {
      if (o.isBone) { bones[o.name] = o; rest[o.name] = o.quaternion.clone(); }
      if (!o.isMesh) return;
      o.frustumCulled = false;
      U.uNode.value.copy(o.matrixWorld);      /* mesh space -> model space, captured in rest pose */
      const m = o.material;
      if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 8; }
      m.roughness = 0.68; m.metalness = 0.0;
      if ('specularIntensity' in m) m.specularIntensity = 0.4;
      m.transparent = false; m.depthWrite = true; m.alphaHash = true; m.side = THREE.FrontSide;
      m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); patchShader(sh); };
      m.customProgramCacheKey = () => 'eyad-avatar-v2';
      mats.push(m);
    });

    /* size and place on the pedestal */
    const box = new THREE.Box3().setFromObject(model);
    const s = HEIGHT / (box.max.y - box.min.y);
    model.scale.setScalar(s);
    model.position.set(0, -box.min.y * s, -((box.min.z + box.max.z) / 2) * s);
    body.add(model);
    model.updateMatrixWorld(true);

    /* eye frame in head-bone space, for gaze */
    const head = bones.head;
    if (head) {
      const w = (x, y, z) => model.localToWorld(new THREE.Vector3(x, y, z));
      const c = w(...EYE_CENTER);
      eyeLocal = head.worldToLocal(c.clone());
      const ax = (x, y, z) => head.worldToLocal(w(EYE_CENTER[0] + x, EYE_CENTER[1] + y, EYE_CENTER[2] + z)).sub(eyeLocal).normalize();
      eyeAxes = { right: ax(1, 0, 0), up: ax(0, 1, 0), fwd: ax(0, 0, 1) };
    }
    dropPoster();
    if (onReady) onReady();
  }, undefined, (err) => { console.warn('[eyad-avatar] model failed to load, keeping the poster', err); });

  function patchShader(sh) {
    sh.vertexShader = 'uniform mat4 uNode;\nvarying vec3 vMP;\nvarying float vPY;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vMP = (uNode * vec4(position, 1.0)).xyz;')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n vPY = (uNode * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = `
uniform vec4 uEllL, uEllR; uniform vec3 uIrisL, uIrisR; uniform vec2 uLook, uFade; uniform float uBlink, uFlash;
varying vec3 vMP; varying float vPY;
vec3 toS(vec3 c){ return pow(max(c, 0.0), vec3(1.0/2.2)); }
vec3 toL(vec3 c){ return pow(max(c, 0.0), vec3(2.2)); }
vec3 eye(vec3 cs, vec2 p, vec4 ell, vec3 iris){
  vec2 e = (p - ell.xy) / ell.zw; float ee = dot(e, e);
  if (ee > 1.25) return cs;
  float mx = max(cs.r, max(cs.g, cs.b)), mn = min(cs.r, min(cs.g, cs.b));
  bool scl = mx > 0.48 && (mx - mn) / mx < 0.3;
  float d0 = length(p - iris.xy) / iris.z;
  if (!(scl || (d0 < 0.97 && ee < 1.0))) return cs;
  vec2 cn = iris.xy + uLook * vec2(ell.z * 0.45, ell.w * 0.40);
  float dn = length(p - cn) / iris.z;
  float aa = max(fwidth(dn), 0.02);
  vec3 col = vec3(0.86, 0.83, 0.78) * (0.80 + 0.20 * smoothstep(0.9, -0.5, e.y));
  vec3 ir = mix(vec3(0.36, 0.19, 0.10), vec3(0.15, 0.08, 0.05), smoothstep(0.5, 1.0, dn));
  ir = mix(vec3(0.03, 0.025, 0.02), ir, smoothstep(0.42 - aa, 0.42 + aa, dn));
  col = mix(ir, col, smoothstep(1.0 - aa, 1.0 + aa, dn));
  float hl = length(p - (cn + iris.z * vec2(-0.30, 0.33))) / iris.z;
  col = mix(vec3(0.97), col, smoothstep(0.15, 0.22, hl));
  float lid = ell.y + ell.w * (1.05 - 2.3 * uBlink);
  if (p.y > lid) col = vec3(0.47, 0.28, 0.18);
  else col = mix(vec3(0.07, 0.04, 0.03), col, smoothstep(0.0, ell.w * 0.18, lid - p.y) * step(0.02, uBlink) + (1.0 - step(0.02, uBlink)));
  return col;
}
` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (vMP.z > 0.02 && vMP.y > 0.86 && vMP.y < 0.91) {
    vec3 cs = toS(diffuseColor.rgb);
    cs = eye(cs, vMP.xy, uEllL, uIrisL);
    cs = eye(cs, vMP.xy, uEllR, uIrisR);
    diffuseColor.rgb = toL(cs);
  }
  diffuseColor.a *= smoothstep(uFade.x, uFade.y, vPY);
  diffuseColor.rgb += vec3(0.12, 0.09, 0.05) * uFlash * diffuseColor.rgb;`);
  }

  /* ---------- lighting for the character ---------- */
  const lights = new THREE.Group();
  const hemi = new THREE.HemisphereLight(0xfff3e4, 0x1a1c24, 0.85);
  const key = new THREE.DirectionalLight(0xffefdc, 1.7);
  key.position.set(2.2, 3.2, 3.6);
  const fill = new THREE.DirectionalLight(0xdfe6ff, 0.7);
  fill.position.set(-3.0, 1.2, 2.6);
  const rim = new THREE.DirectionalLight(0xf2cfa0, 1.6);
  rim.position.set(-1.6, 2.4, -3.2);
  const rim2 = new THREE.DirectionalLight(0xf2cfa0, 1.1);
  rim2.position.set(2.2, 1.6, -3.0);
  lights.add(hemi, key, fill, rim, rim2);

  /* ---------- posing helpers ---------- */
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
  const _mq = new THREE.Quaternion();
  const aimed = {};
  /* rotation that makes bone b point along `dir` (model space), as a local quaternion */
  function aimQuat(b, dir) {
    b.quaternion.copy(rest[b.name]); b.updateMatrixWorld(true);
    const wq = b.getWorldQuaternion(_q);
    const cur = _v.set(0, 1, 0).applyQuaternion(wq);
    model.getWorldQuaternion(_mq);
    const want = _v2.copy(dir).normalize().applyQuaternion(_mq);
    const d = _q2.setFromUnitVectors(cur, want);
    const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    return pq.multiply(d.multiply(wq.clone()));
  }
  function blendBone(name, target, w) {
    const b = bones[name]; if (!b) return;
    b.quaternion.copy(rest[name]).slerp(target, w);
    b.updateMatrixWorld(true);
  }

  let stance = 'growth';
  let wave = 0;           /* 0..1 blend of the wave pose */
  let blinkT = 2.2, blink = 0;
  const gaze = new THREE.Vector2(), headTurn = new THREE.Vector2();
  const ray = new THREE.Raycaster(), target = new THREE.Vector3();

  function update(t, dt, opt = {}) {
    if (opt.stance) stance = opt.stance;
    const still = opt.reduced;
    const k = 1 - Math.exp(-5 * dt);

    body.rotation.x = still ? 0 : Math.sin(t * 1.6) * 0.004;
    body.scale.set(1, 1 + (still ? 0 : Math.sin(t * 2.0) * 0.005), 1);
    if (!model) return;

    /* ---- where is the cursor, seen from the eyes ---- */
    let lx = 0, ly = 0, hasTarget = false;
    const head = bones.head;
    if (opt.camera && opt.pointer && head && eyeLocal) {
      ray.setFromCamera(opt.pointer, opt.camera);
      const eyeW = head.localToWorld(eyeLocal.clone());
      const dist = opt.camera.position.distanceTo(eyeW) * 0.9;
      target.copy(ray.ray.origin).addScaledVector(ray.ray.direction, dist);
      const d = head.worldToLocal(target.clone()).sub(eyeLocal);
      const f = d.dot(eyeAxes.fwd);
      if (f > 0.05) {
        lx = THREE.MathUtils.clamp(d.dot(eyeAxes.right) / f, -1.6, 1.6);
        ly = THREE.MathUtils.clamp(d.dot(eyeAxes.up) / f, -1.2, 1.2);
        hasTarget = true;
      }
    }

    /* ---- head follows (limited), eyes do the rest ---- */
    const htx = hasTarget ? THREE.MathUtils.clamp(lx * 0.35, -0.42, 0.42) : 0;
    const hty = hasTarget ? THREE.MathUtils.clamp(ly * 0.25, -0.22, 0.22) : 0;
    headTurn.x += (htx - headTurn.x) * k * 0.8;
    headTurn.y += (hty - headTurn.y) * k * 0.8;
    if (bones.neck) {
      bones.neck.quaternion.copy(rest.neck).multiply(_q.setFromEuler(new THREE.Euler(-headTurn.y * 0.35, headTurn.x * 0.35, 0)));
    }
    if (head) {
      const idle = still ? 0 : Math.sin(t * 0.7) * 0.02;
      head.quaternion.copy(rest.head).multiply(_q.setFromEuler(new THREE.Euler(-headTurn.y * 0.65, headTurn.x * 0.65 + idle, (stance === 'strategy' ? 0.05 : 0))));
    }
    model.updateMatrixWorld(true);
    /* recompute what the eyes still need after the head turn */
    const ex = hasTarget ? THREE.MathUtils.clamp(lx - headTurn.x * 1.6, -1, 1) : 0;
    const ey = hasTarget ? THREE.MathUtils.clamp(ly - headTurn.y * 2.0, -1, 1) : 0;
    gaze.x += (ex - gaze.x) * Math.min(1, dt * 14);
    gaze.y += (ey - gaze.y) * Math.min(1, dt * 14);
    U.uLook.value.copy(gaze);

    /* ---- blink ---- */
    blinkT -= dt;
    if (blinkT < 0) { blink = 1; blinkT = 2.4 + Math.random() * 3.2; }
    blink = Math.max(0, blink - dt * 7);
    U.uBlink.value = still ? 0 : Math.sin(Math.min(1, blink) * Math.PI) ;

    /* ---- the wave ---- */
    const wantWave = stance === 'wave' ? 1 : 0;
    wave += (wantWave - wave) * (1 - Math.exp(-4 * dt));
    if (bones.upperarmR && wave > 0.001) {
      const sw = still ? 0 : Math.sin(t * 7.5);
      blendBone('upperarmR', aimQuat(bones.upperarmR, _v.set(-0.9, -0.28, 0.28)), wave);
      blendBone('forearmR', aimQuat(bones.forearmR, new THREE.Vector3(-0.18 + 0.30 * sw, 1, 0.12)), wave);
      blendBone('handR', aimQuat(bones.handR, new THREE.Vector3(-0.12 + 0.55 * sw, 1, 0.06)), wave);
    } else if (bones.upperarmR) {
      ['upperarmR', 'forearmR', 'handR'].forEach((n) => bones[n].quaternion.copy(rest[n]));
    }
  }

  function setRim(color, strength) {
    rim.color.setHex(color);
    rim2.color.setHex(color);
    rim.intensity = 1.0 + strength * 3.0;
    rim2.intensity = 0.7 + strength * 2.0;
  }
  function setFlash(v) { U.uFlash.value = v; key.intensity = 1.7 + v * 0.6; }
  function setHolo() { /* the scene's rings and sparks carry the theme colour */ }

  return { group, lights, update, setRim, setFlash, setHolo };
}
