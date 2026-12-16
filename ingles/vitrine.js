/* Vitrine 3D do avatar: ilhazinha com luz dourada, giro com o dedo, prova de peças e miniaturas 3D. */
import * as THREE from 'three';
import {loadAssets, makeChar, lookOf} from './cidade.js';
import {EffectComposer} from './vendor/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './vendor/postprocessing/UnrealBloomPass.js';
import {OutputPass} from './vendor/postprocessing/OutputPass.js';

const fm = c => new THREE.MeshStandardMaterial({color: c, flatShading: true, roughness: 0.9});
const add = (p, geo, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, typeof c === 'string' ? fm(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
function lights(scene, shadow) {
  scene.add(new THREE.HemisphereLight('#ffe7c4', '#5d7d3a', 1.1));
  const sun = new THREE.DirectionalLight('#ffc98c', 3); sun.position.set(6, 9, 7); scene.add(sun);
  if (shadow) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -6, right: 6, top: 8, bottom: -4, near: 1, far: 30}); sun.shadow.bias = -0.0005; }
  const rim = new THREE.DirectionalLight('#9fd3ff', 1.2); rim.position.set(-6, 5, -6); scene.add(rim);
}

export async function studio(el, opt = {}) {
  await loadAssets(opt.onProgress);
  const W = el.clientWidth || 360, H = el.clientHeight || 300;
  const r = new THREE.WebGLRenderer({antialias: true, alpha: true}); r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); r.setSize(W, H);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(r.domElement);
  const scene = new THREE.Scene();
  { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#7cc0ea'); g.addColorStop(0.55, '#f8dcae'); g.addColorStop(1, '#f2ab6c'); x.fillStyle = g; x.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  lights(scene, true);
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 100); cam.position.set(0, 4.2, 15); cam.lookAt(0, 2.1, 0);
  // ilhazinha
  const isl = new THREE.Group(); scene.add(isl);
  add(isl, new THREE.CylinderGeometry(3.6, 2.6, 1.6, 10, 1), [fm('#9a6a3f'), fm('#7fbf55'), fm('#7a5233')], 0, -0.8, 0);
  const rock = new THREE.DodecahedronGeometry(0.5, 0);
  [[2.6, 0.9, 0.9], [-2.7, -0.6, 0.7], [1.2, -2.6, 0.5]].forEach(([x, z, s]) => add(isl, rock, '#b0a89c', x, 0.15, z).scale.setScalar(s));
  const tr = (x, z, c, pine) => { add(isl, new THREE.CylinderGeometry(0.12, 0.18, 1.2, 6), '#7a5233', x, 0.6, z); if (pine) { add(isl, new THREE.ConeGeometry(0.9, 1.4, 7), c, x, 1.6, z); add(isl, new THREE.ConeGeometry(0.65, 1.1, 7), c, x, 2.3, z); } else { add(isl, new THREE.IcosahedronGeometry(0.9, 0), c, x, 1.9, z); add(isl, new THREE.IcosahedronGeometry(0.6, 0), c, x + 0.4, 2.5, z + 0.2); } };
  tr(-2.4, -1.8, '#f08a24'); tr(2.3, -2, '#3fa548', true); tr(-1, -2.9, '#f5b82e');
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), fm('#ffffff'), 60), o = new THREE.Object3D(), col = new THREE.Color();
  for (let q = 0; q < 60; q++) { const a = q * 2.4, d = 1.4 + (q * 37 % 17) / 9; o.position.set(Math.cos(a) * d, 0.12, Math.sin(a) * d); o.updateMatrix(); fl.setMatrixAt(q, o.matrix); fl.setColorAt(q, col.set(['#e53935', '#fdd835', '#ffffff', '#ab47bc', '#ff7043'][q % 5])); }
  scene.add(fl);
  // personagem
  let ch = null, key = '', yaw = 0.35, vy = 0;
  function show(av) { const k = JSON.stringify(av); if (k === key) return; key = k; const c = makeChar(lookOf(av)); c.o.rotation.y = yaw; if (ch) scene.remove(ch.o); ch = c; scene.add(c.o); }
  show(opt.av || {});
  // arrastar pra girar
  let px = null;
  r.domElement.addEventListener('pointerdown', e => { px = e.clientX; vy = 0; });
  r.domElement.addEventListener('pointermove', e => { if (px == null) return; const d = (e.clientX - px) * 0.012; px = e.clientX; yaw += d; vy = d; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => r.domElement.addEventListener(ev, () => { px = null; }));
  r.domElement.style.touchAction = 'pan-y';
  const comp = new EffectComposer(r); comp.addPass(new RenderPass(scene, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.5, 0.85)); comp.addPass(new OutputPass());
  const clock = new THREE.Clock(); let alive = true, t = 0;
  (function loop() { if (!alive) return; requestAnimationFrame(loop); if (!el.offsetParent) { clock.getDelta(); return; } const dt = Math.min(clock.getDelta(), 0.05); t += dt;
    if (px == null) { yaw += vy; vy *= 0.92; if (Math.abs(vy) < 0.0005) yaw += (0.35 + Math.sin(t * 0.4) * 0.25 - yaw) * 0.01; }
    if (ch) { ch.o.rotation.y = yaw; ch.mixer.update(dt); } isl.rotation.y = yaw * 0.25; comp.render(); })();
  new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setSize(w, h); comp.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }).observe(el);

  // miniaturas 3D no mesmo motor (sem abrir outro contexto WebGL)
  const TS = 160, rt = new THREE.WebGLRenderTarget(TS, TS, {samples: 4}); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const ts = new THREE.Scene(); lights(ts, false); const tc = new THREE.PerspectiveCamera(26, 1, 0.5, 100); tc.position.set(0, 3, 13); tc.lookAt(0, 2.15, 0);
  const buf = new Uint8Array(TS * TS * 4), cv = document.createElement('canvas'); cv.width = cv.height = TS; const cx = cv.getContext('2d'), img = cx.createImageData(TS, TS);
  const cache = new Map(); let queue = Promise.resolve();
  const FR = {head: [3.9, 4.6, 3.75], body: [2.15, 13, 3]}, HEAD = {hair: 1, hairc: 1, face: 1, hat: 1, glasses: 1, skin: 1};
  function thumb(av, slot) {
    const fr = HEAD[slot] ? FR.head : slot === 'bottom' || slot === 'shoes' || slot === 'body' || slot === 'bg' ? FR.body : [2.7, 8.5, 3.1];
    const k = JSON.stringify(av) + fr; if (cache.has(k)) return cache.get(k);
    const p = queue = queue.then(() => new Promise(ok => requestAnimationFrame(() => { try {
      const c = makeChar(lookOf(av)); c.o.rotation.y = 0.45; c.mixer.update(0.4); ts.add(c.o); tc.position.set(0, fr[2], fr[1]); tc.lookAt(0, fr[0], 0);
      r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.render(ts, tc); r.readRenderTargetPixels(rt, 0, 0, TS, TS, buf); r.setRenderTarget(null);
      for (let y = 0; y < TS; y++) img.data.set(buf.subarray((TS - 1 - y) * TS * 4, (TS - y) * TS * 4), y * TS * 4);
      cx.putImageData(img, 0, 0); ts.remove(c.o); ok(cv.toDataURL('image/png')); } catch (e) { ok(''); } })));
    cache.set(k, p); return p;
  }
  return {
    show, thumb,
    cheer() { if (!ch) return; ch.cur = null; ch.play('Cheer', 0.15); },
    destroy() { alive = false; r.dispose(); rt.dispose(); el.innerHTML = ''; }};
}
