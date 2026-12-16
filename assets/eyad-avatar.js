/* ==========================================================================
   EYAX249® — Eyad's 3D character in three.js
   A textured 3D model (assets/models/eyad-avatar.glb, generated from Eyad's
   front portrait render) loaded with GLTFLoader and lit by three.js.
   The mesh is static, so stances are expressed by the body (lean, turn,
   bob) and by the scene effects in eyad-3d.js, not by moving the arms.
   ========================================================================== */
import { GLTFLoader } from './vendor/GLTFLoader.js';

const MODEL_URL = new URL('./models/eyad-avatar.glb?v=1', import.meta.url).href;
const FEET_Y = -1.62;   /* a little below the pedestal top (-1.44): the faded hem sits in its glow */
const HEIGHT = 2.62;    /* rendered height of the character */

export function buildEyadAvatar(THREE, { onReady } = {}) {
  const group = new THREE.Group();
  group.name = 'EyadAvatar';
  const body = new THREE.Group();          /* animated pivot at the feet */
  body.position.y = FEET_Y;
  group.add(body);

  const mats = [];
  new GLTFLoader().load(MODEL_URL, (gltf) => {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const s = HEIGHT / size.y;
    model.scale.setScalar(s);
    const c = box.getCenter(new THREE.Vector3());
    model.position.set(-c.x * s, -box.min.y * s, -c.z * s);
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = false;
      const m = o.material;
      if (m) {
        if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 4; }
        m.roughness = 0.72; m.metalness = 0.0;
        if ('specularIntensity' in m) m.specularIntensity = 0.35;
        m.emissive = new THREE.Color(0x000000);
        /* The source render is cut at the thighs: fade the lower part out
           so the figure rises from the pedestal's light instead of floating. */
        const gb = o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox);
        const y0 = gb.min.y, h = gb.max.y - gb.min.y;
        m.transparent = true;
        m.onBeforeCompile = (sh) => {
          sh.uniforms.uFade = { value: new THREE.Vector2(y0 + h * 0.02, y0 + h * 0.42) };
          sh.vertexShader = 'varying float vLocalY;\n' + sh.vertexShader.replace(
            '#include <begin_vertex>', '#include <begin_vertex>\n vLocalY = position.y;');
          sh.fragmentShader = 'uniform vec2 uFade;\nvarying float vLocalY;\n' + sh.fragmentShader.replace(
            '#include <dithering_fragment>',
            '#include <dithering_fragment>\n gl_FragColor.a *= smoothstep(uFade.x, uFade.y, vLocalY);');
        };
        mats.push(m);
      }
    });
    body.add(model);
    if (onReady) onReady();
  }, undefined, (err) => { console.warn('[eyad-avatar] model failed to load', err); });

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

  /* ---------- stance motion (body only) ---------- */
  const POSE = {
    growth:   { lean: 0.035, turn: 0.10, bob: 1.0 },
    strategy: { lean: 0.0,   turn: -0.16, bob: 0.6 },
    wave:     { lean: -0.02, turn: 0.0,  bob: 1.6 },
  };
  let stance = 'growth';
  const cur = { lean: 0, turn: 0 };
  let flash = 0;

  function update(t, dt, opt = {}) {
    if (opt.stance && POSE[opt.stance]) stance = opt.stance;
    const p = POSE[stance];
    const k = 1 - Math.exp(-5 * dt);
    cur.lean += (p.lean - cur.lean) * k;
    cur.turn += ((p.turn + (opt.lookX || 0) * 0.25) - cur.turn) * k;
    const still = opt.reduced;
    body.rotation.y = cur.turn;
    body.rotation.x = cur.lean + (still ? 0 : Math.sin(t * 1.6) * 0.006);
    body.rotation.z = still || stance !== 'wave' ? 0 : Math.sin(t * 3.2) * 0.025;
    body.scale.set(1, 1 + (still ? 0 : Math.sin(t * 2.0) * 0.006 * p.bob), 1);
  }

  function setRim(color, strength) {
    rim.color.setHex(color);
    rim2.color.setHex(color);
    rim.intensity = 1.0 + strength * 3.0;
    rim2.intensity = 0.7 + strength * 2.0;
  }

  function setFlash(v) {
    flash = v;
    key.intensity = 1.7 + v * 0.6;
    mats.forEach((m) => { m.emissive.setRGB(v * 0.12, v * 0.09, v * 0.05); });
  }

  function setHolo() { /* the scene's rings and sparks carry the theme colour */ }

  return { group, lights, update, setRim, setFlash, setHolo };
}
