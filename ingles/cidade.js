/* Cidade 3D do jogo de conversação. Modelos: KayKit (Kay Lousberg, CC0). */
import * as THREE from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import {clone as skClone} from './vendor/utils/SkeletonUtils.js';

const S = 5, T = 10;
const SKIN = ['#f6d3b3', '#e9b48a', '#b9784d', '#7c4a2d'];
const SHIRT = {camiseta: '#13a89e', polo: '#e5484d', social: '#8fb3ff', colete: '#ff8a1f', havaiana: '#e0559a', terno: '#2b3440'};
const mats = {}, mat = c => mats[c] || (mats[c] = new THREE.MeshStandardMaterial({color: c, roughness: 0.85}));
const mesh = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, typeof c === 'string' ? mat(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (a, b, h, c, x, y, z, s = 14) => mesh(new THREE.CylinderGeometry(a, b, h, s), c, x, y, z);
const sph = (r, c, x, y, z) => mesh(new THREE.SphereGeometry(r, 16, 12), c, x, y, z);

/* ---------- recolorir a textura dos personagens ---------- */
const texCache = {};
function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function rgb(h, s, l) { if (!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => v * 255); }
const isSkin = (h, s, l) => h > 0.02 && h < 0.11 && s > 0.2 && s < 0.85 && l > 0.42 && l < 0.88;
const hex2hsl = c => { const v = new THREE.Color(c); return hsl(v.r * 255, v.g * 255, v.b * 255); };
function recolor(tex, key, cloth, skin) {
  if (!tex || !tex.image) return tex; const k = tex.uuid + key; if (texCache[k]) return texCache[k];
  const img = tex.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data, ct = cloth && hex2hsl(cloth), st = skin && hex2hsl(skin);
  for (let i = 0; i < a.length; i += 4) {
    const [h, s, l] = hsl(a[i], a[i + 1], a[i + 2]); let o = null;
    if (isSkin(h, s, l)) { if (st) o = rgb(st[0], st[1], Math.min(0.95, Math.max(0.05, st[2] + (l - 0.68) * 0.8))); }
    else if (ct && l > 0.08 && l < 0.97) o = rgb(ct[0], ct[1] * 0.9, Math.min(0.92, Math.max(0.06, ct[2] + (l - 0.5) * 0.7)));
    if (o) { a[i] = o[0]; a[i + 1] = o[1]; a[i + 2] = o[2]; }
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = tex.magFilter; return (texCache[k] = t);
}

/* ---------- rótulos e placas ---------- */
function label(text, sub, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = 'rgba(255,250,240,.96)'; x.beginPath(); if (x.roundRect) x.roundRect(8, 8, 496, 120, 34); else x.rect(8, 8, 496, 120); x.fill();
  x.fillStyle = color || '#0a8f87'; x.beginPath(); x.moveTo(236, 126); x.lineTo(256, 152); x.lineTo(276, 126); x.fill();
  x.fillStyle = '#2b2118'; x.textAlign = 'center'; x.font = '900 46px Nunito, sans-serif'; x.fillText(text, 256, sub ? 66 : 84);
  if (sub) { x.fillStyle = '#7a6a58'; x.font = '700 32px Nunito, sans-serif'; x.fillText(sub, 256, 108); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, depthTest: false})); s.scale.set(6.4, 2, 1); s.renderOrder = 10; return s;
}
function badge(ch, bg) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = bg; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 8; x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 72px Nunito, sans-serif'; x.fillText(ch, 64, 89);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), depthTest: false})); s.renderOrder = 11; return s;
}
function signMesh(text, bg, w = 6) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 128); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `900 ${text.length > 12 ? 52 : 72}px Nunito, sans-serif`; x.fillText(text, 256, 88);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return mesh(new THREE.BoxGeometry(w, w / 4, 0.25), [mat(bg), mat(bg), mat(bg), mat(bg), new THREE.MeshStandardMaterial({map: t}), mat(bg)]);
}

/* ---------- mapa ---------- */
const PLACES = [
  {id: 'obra', i: -1, j: -1}, {id: 'hotel', i: 1, j: -1}, {id: 'restaurante', i: 1, j: 1}, {id: 'reuniao', i: -1, j: 1},
  {id: 'aeroporto', npc: [-47, 6.5]}, {id: 'apresentacao', npc: [47, 6.5]}];
const isRoad = (i, j) => Math.abs(i) <= 4 && Math.abs(j) <= 4 && (i === -4 || i === 0 || i === 4 || j === -4 || j === 0 || j === 4) && !(i === 0 && j === 0);

export async function init(el, opt) {
  const W = el.clientWidth || 360, H = el.clientHeight || 640;
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#5aa9e6'); g.addColorStop(0.55, '#a9d8f5'); g.addColorStop(1, '#fde7c8'); x.fillStyle = g; x.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  scene.fog = new THREE.Fog('#cfe6f2', 80, 190);
  const cam = new THREE.PerspectiveCamera(38, W / H, 0.5, 400);
  scene.add(new THREE.HemisphereLight('#dff1ff', '#6a8f4e', 1.25));
  const sun = new THREE.DirectionalLight('#fff0d8', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const files = ['cidade', 'resto', 'rogue', 'knight', 'mage', 'barbarian', 'rogue_hooded']; let done = 0; const G = {};
  await Promise.all(files.map(f => new Promise((ok, no) => loader.load(`3d/${f}.glb`, g => { G[f] = g; opt.onProgress && opt.onProgress(++done / files.length); ok(); }, undefined, no))));
  const CLIPS = G.rogue.animations;
  const piece = (lib, name) => { const c = G[lib].scene.getObjectByName(name).clone(true); c.position.set(0, 0, 0); c.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return c; };
  const city = new THREE.Group(); city.scale.setScalar(S); scene.add(city);
  const put = (lib, name, x, z, ry = 0, sc = 1, y = 0) => { const p = piece(lib, name); p.rotation.y = ry; if (lib === 'resto') { p.position.set(x, y, z); p.scale.multiplyScalar(1.6); scene.add(p); return p; } p.position.set(x / S, y / S, z / S); p.scale.multiplyScalar(sc); city.add(p); return p; };

  const ground = mesh(new THREE.PlaneGeometry(400, 400), '#86c46a'); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  const colliders = [], A = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    if (!isRoad(i, j)) continue;
    const n = isRoad(i, j - 1) || (i === 0 && j === 1), s = isRoad(i, j + 1) || (i === 0 && j === -1), e = isRoad(i + 1, j) || (j === 0 && i === -1), w = isRoad(i - 1, j) || (j === 0 && i === 1);
    const k = n + s + e + w; let name = 'road_straight', ry = 0;
    if (k === 4) name = 'road_junction';
    else if (k === 3) { name = 'road_tsplit'; ry = !w ? 0 : !n ? -Math.PI / 2 : !e ? Math.PI : Math.PI / 2; }
    else if (k === 2 && !(n && s) && !(e && w)) { name = 'road_corner'; ry = n && e ? 0 : e && s ? -Math.PI / 2 : s && w ? Math.PI : Math.PI / 2; }
    else { ry = (e || w) && !(n || s) ? Math.PI / 2 : 0; if ((i === 0 && Math.abs(j) === 2) || (j === 0 && Math.abs(i) === 2)) name = 'road_straight_crossing'; }
    put('cidade', name, i * T, j * T, ry);
  }
  put('cidade', 'base', 0, 0);
  const fountain = new THREE.Group(); fountain.add(cyl(3, 3.3, 0.8, '#d8cfbf', 0, 0.4, 0, 24), cyl(2.6, 2.6, 0.2, '#4fb3e8', 0, 0.72, 0, 24), cyl(0.35, 0.5, 2, '#d8cfbf', 0, 1.4, 0, 12), cyl(1.2, 0.8, 0.35, '#d8cfbf', 0, 2.4, 0, 16));
  const jet = sph(0.5, new THREE.MeshStandardMaterial({color: '#bfe8ff', transparent: true, opacity: 0.85}), 0, 2.9, 0); fountain.add(jet); scene.add(fountain); colliders.push([-3.4, -3.4, 3.4, 3.4]);
  [[3.9, 3.9, Math.PI / 4], [-3.9, 3.9, -Math.PI / 4], [3.9, -3.9, Math.PI * 0.75], [-3.9, -3.9, -Math.PI * 0.75]].forEach(([x, z, r]) => put('cidade', 'bench', x, z, r));
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const tree = (x, z, s = 1) => { const g = new THREE.Group(); g.add(cyl(0.2 * s, 0.3 * s, 1.6 * s, '#7a5233', 0, 0.8 * s, 0, 7), mesh(new THREE.IcosahedronGeometry(1.4 * s, 0), '#4caf50', 0, 2.4 * s, 0), mesh(new THREE.IcosahedronGeometry(1 * s, 0), '#66c26b', 0.4 * s, 3.2 * s, 0.2 * s)); g.position.set(x, 0, z); scene.add(g); };
  const fill = ['building_A', 'building_B', 'building_D', 'building_F', 'building_G', 'building_E'];
  const placeSign = (s, x, z, face, y) => { const d = new THREE.Vector3(0, 0, 5.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), face); s.position.set(x + d.x, y, z + d.z); s.rotation.y = face; scene.add(s); };
  function buildPlace(id, x, z, face) {
    if (id === 'obra') {
      put('cidade', 'base', x, z); colliders.push([x - 4.2, z - 4.2, x + 4.2, z + 4.2]);
      const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
      for (const fl of [0, 1]) { g.add(box(6, 0.25, 6, '#b9bec3', 0, 2.4 + fl * 2.4, 0)); for (const [a, b] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8], [0, -2.8], [0, 2.8]]) g.add(box(0.35, 2.4, 0.35, '#a7adb3', a, 1.2 + fl * 2.4, b)); }
      for (let q = 0; q < 4; q++) g.add(box(0.06, 5.2, 0.06, '#e0a100', -3.3, 2.6, -2.4 + q * 1.6), box(0.06, 0.06, 4.8, '#e0a100', -3.3, 1.3 + (q % 2) * 2.5, 0));
      const crane = new THREE.Group(); crane.position.set(-3.4, 0, -3.4); g.add(crane); crane.add(box(0.5, 13, 0.5, '#ffb020', 0, 6.5, 0));
      const jib = new THREE.Group(); jib.position.y = 13; crane.add(jib); jib.add(box(10, 0.4, 0.5, '#ffb020', 2.5, 0, 0), box(2.4, 0.8, 1, '#9fb2bb', -3, -0.2, 0), box(1, 1, 1, '#3d4a55', 0, 0.6, 0), box(0.04, 4, 0.04, '#1d2b33', 6, -2, 0), box(0.8, 0.5, 0.8, '#c0582b', 6, -4.2, 0));
      A.push(t => { jib.rotation.y = Math.sin(t * 0.15) * 1.3; });
      put('cidade', 'box_A', x + 2, z - 3, 0.3, 1.3); put('cidade', 'box_A', x + 3, z - 1, 1, 1.1);
      g.add(mesh(new THREE.ConeGeometry(1.2, 1, 8), '#e0c27a', 1.5, 0.5, -3));
      placeSign(signMesh('CONSTRUCTION', '#e09400', 5), x, z, face, 1.4);
    } else {
      const b = {hotel: 'building_H', restaurante: 'building_C', reuniao: 'building_E'}[id];
      put('cidade', b, x, z, face); colliders.push([x - 4.6, z - 4.6, x + 4.6, z + 4.6]);
      const s = {hotel: ['HOTEL', '#b02e2e', 4.5, 8.5], restaurante: ['RESTAURANT', '#2e7d4f', 5, 4.4], reuniao: ['ARCHITECTURE STUDIO', '#0a8f87', 6, 4.4]}[id];
      placeSign(signMesh(s[0], s[1], s[2]), x, z, face, s[3]);
    }
  }
  for (const si of [-1, 1]) for (const sj of [-1, 1]) for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) {
    const i = si * a, j = sj * b, x = i * T, z = j * T;
    const face = a === 1 && b === 1 ? (sj > 0 ? Math.PI : 0) : (b === 1 ? (sj > 0 ? Math.PI : 0) : a === 1 ? (si > 0 ? -Math.PI / 2 : Math.PI / 2) : b === 3 ? (sj > 0 ? 0 : Math.PI) : (si > 0 ? Math.PI / 2 : -Math.PI / 2));
    const P = PLACES.find(p => p.i === i && p.j === j);
    if (P) { buildPlace(P.id, x, z, face); continue; }
    if (rnd() < 0.22) { put('cidade', 'base', x, z); for (let q = 0; q < 3; q++) put('cidade', 'bush', x + (rnd() - 0.5) * 6, z + (rnd() - 0.5) * 6, rnd() * 6, 1.6); tree(x + 1, z - 1); continue; }
    put('cidade', fill[Math.floor(rnd() * fill.length)], x, z, face); colliders.push([x - 4.6, z - 4.6, x + 4.6, z + 4.6]);
  }
  // terraço do restaurante (na calçada, de frente pra praça)
  const terr = [[8, 6.3], [12.6, 6.3]];
  terr.forEach(([x, z]) => { put('resto', 'table_round_A', x, z); put('resto', 'chair_A', x - 1.5, z, Math.PI / 2); put('resto', 'chair_A', x + 1.5, z, -Math.PI / 2); });
  // aeroporto (oeste)
  { const g = new THREE.Group(); g.position.set(-64, 0, -6); scene.add(g);
    const glass = new THREE.MeshStandardMaterial({color: '#8fd0f0', roughness: 0.15, metalness: 0.3});
    g.add(box(12, 0.6, 26, '#cfd8dc', 0, 0.3, 0), mesh(new THREE.BoxGeometry(10, 5, 24), glass, 0, 3.1, 0), box(12, 0.6, 26, '#e8eef1', 0, 5.9, 0));
    for (let q = -5; q <= 5; q++) g.add(box(0.25, 5, 0.25, '#e8eef1', 5.05, 3.1, q * 2.2));
    g.add(cyl(0.9, 1.1, 14, '#e8eef1', -3, 7, -15, 12), mesh(new THREE.CylinderGeometry(2, 1.6, 2.2, 12), glass, -3, 15, -15), cyl(2.3, 2.3, 0.3, '#cfd8dc', -3, 16.2, -15, 12));
    g.add(box(12, 0.05, 90, '#47525c', -14, 0.03, 0)); for (let q = -8; q <= 8; q++) g.add(box(0.4, 0.06, 3, '#ffffff', -14, 0.06, q * 5));
    const s = signMesh('AIRPORT', '#3b6fe0', 6); s.position.set(6.2, 4.4, 0); s.rotation.y = Math.PI / 2; g.add(s);
    const pl = new THREE.Group(); g.add(pl); const bd = mesh(new THREE.CapsuleGeometry(1.1, 8, 6, 12), '#ffffff'); bd.rotation.x = Math.PI / 2;
    pl.add(bd, box(12, 0.3, 2.2, '#e5484d', 0, 0, 0.3), box(4, 0.25, 1.2, '#e5484d', 0, 0.2, 4.6), box(0.25, 2.4, 1.4, '#e5484d', 0, 1.4, 4.8));
    A.push(t => { const k = (t % 26) / 26, zz = 38 - k * 100, y = k < 0.42 ? 1.3 : 1.3 + (k - 0.42) * 70; pl.position.set(-14, y, zz); pl.rotation.set(k < 0.42 ? 0 : -0.22, Math.PI, 0); pl.visible = k < 0.96; });
    colliders.push([-70.5, -19.5, -57.5, 7.5]); }
  // arranha-céu (leste)
  { const x = 62, z = -6; for (let q = 0; q < 4; q++) put('cidade', 'building_H', x, z, Math.PI / 2, 1.6, q * 3.05 * 1.6 * S * 0.98); colliders.push([x - 8.5, z - 8.5, x + 8.5, z + 8.5]);
    const s = signMesh('TOWER', '#4b6584', 5); s.position.set(x - 8.4, 3, z); s.rotation.y = -Math.PI / 2; scene.add(s); }
  for (let q = 0; q < 70; q++) { const x = (rnd() - 0.5) * 200, z = (rnd() - 0.5) * 200; if ((Math.abs(x) < 50 && Math.abs(z) < 50) || colliders.some(r => x > r[0] - 4 && x < r[2] + 4 && z > r[1] - 4 && z < r[3] + 4) || (x < -72 && x > -86)) continue; tree(x, z, 1 + rnd() * 0.8); }
  for (const v of [-35, -25, -15, 15, 25, 35]) { put('cidade', 'streetlight', v, 5.4, Math.PI); put('cidade', 'streetlight', 5.4, v, -Math.PI / 2); }
  put('cidade', 'watertower', -30, 30, 0.4); put('cidade', 'firehydrant', 6, -14); put('cidade', 'trash_A', -6, 14);

  // personagens
  const BASES = {rogue: 'rogue', knight: 'knight', mage: 'mage', barbarian: 'barbarian', hooded: 'rogue_hooded'};
  function attach(head, hand, l) {
    if (head) {
      const H = new THREE.Group(); H.position.y = 0.55; head.add(H);
      const hat = {capacete: () => [mesh(new THREE.SphereGeometry(0.62, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#ffb020', 0, 0.05, 0), cyl(0.74, 0.74, 0.06, '#e09400', 0, 0.07, 0, 18)],
        bone: () => [mesh(new THREE.SphereGeometry(0.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#3b6fe0', 0, 0.06, 0), box(0.55, 0.05, 0.45, '#2a52ad', 0, 0.08, 0.6)],
        panama: () => [cyl(0.42, 0.46, 0.36, '#e8d3a2', 0, 0.32, 0), cyl(0.85, 0.85, 0.05, '#e8d3a2', 0, 0.16, 0, 20), cyl(0.47, 0.47, 0.09, '#1d2b33', 0, 0.2, 0)],
        coroa: () => [cyl(0.45, 0.45, 0.26, '#ffc83d', 0, 0.3, 0), ...[0, 1, 2, 3, 4].map(q => mesh(new THREE.ConeGeometry(0.1, 0.26, 6), '#ffc83d', Math.sin(q * 1.256) * 0.4, 0.55, Math.cos(q * 1.256) * 0.4))]}[l.hat];
      if (hat) hat().forEach(m => H.add(m));
      if (l.glasses === 'redondo') [-0.2, 0.2].forEach(x => H.add(mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 16), '#1d2b33', x, -0.35, 0.62)));
      if (l.glasses === 'escuro') [-0.2, 0.2].forEach(x => H.add(box(0.28, 0.16, 0.05, '#111', x, -0.35, 0.62)));
    }
    if (hand) { const a = {cafe: () => cyl(0.12, 0.1, 0.26, '#ffffff'), prancheta: () => box(0.45, 0.6, 0.06, '#8b5a2b'), rolo: () => { const r = cyl(0.08, 0.08, 1, '#3b6fe0'); r.rotation.z = Math.PI / 2; return r; }, notebook: () => box(0.6, 0.05, 0.42, '#4b5a63'), trofeu: () => mesh(new THREE.ConeGeometry(0.18, 0.38, 10), '#ffc83d')}[l.acc]; if (a) hand.add(a()); }
  }
  function makeChar(look) {
    const root = skClone(G[BASES[look.base] || 'rogue'].scene), holder = new THREE.Group(); holder.add(root); root.scale.setScalar(1.6);
    root.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      const nm = o.name, cloth = /Body|Arm/.test(nm) ? look.shirt : /Leg/.test(nm) ? look.pants : null;
      if (cloth || look.skin) { o.material = o.material.clone(); o.material.map = recolor(o.material.map, nm.replace(/^.*_/, '') + (cloth || '') + (look.skin || ''), cloth, look.skin); } });
    attach(root.getObjectByName('head'), root.getObjectByName('handslot.r'), look);
    const mixer = new THREE.AnimationMixer(root), acts = {}; CLIPS.forEach(c => { acts[c.name] = mixer.clipAction(c); });
    ['Cheer', 'Hit_A', 'Jump_Full_Short'].forEach(n => { if (acts[n]) { acts[n].setLoop(THREE.LoopOnce, 1); acts[n].clampWhenFinished = true; } });
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.95, 20), new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.18, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; holder.add(sh);
    const ch = {o: holder, mixer, acts, cur: null, base: 'Idle', play(n, f = 0.25) { const a = this.acts[n]; if (!a || this.cur === a) return; a.reset().fadeIn(f).play(); if (this.cur) this.cur.fadeOut(f); this.cur = a; }};
    mixer.addEventListener('finished', () => { ch.cur = null; ch.play(ch.base); });
    ch.play('Idle', 0); mixer.update(Math.random() * 2); return ch;
  }
  const lookOf = av => ({base: {longo: 'mage', cacheado: 'barbarian'}[av.hair] || 'rogue', shirt: SHIRT[av.shirt] || SHIRT.camiseta, pants: av.shirt === 'terno' ? '#2b3440' : '#3c4a5c', skin: SKIN[av.skin ?? 1], hat: av.hat, glasses: av.glasses, acc: av.acc});
  const NPCLOOK = {
    obra: {base: 'knight', shirt: '#8fb3ff', pants: '#c9b28a', skin: SKIN[0], hat: 'capacete'},
    hotel: {base: 'mage', shirt: '#25335a', pants: '#25335a', skin: SKIN[1]},
    restaurante: {base: 'rogue', shirt: '#f4f1ea', pants: '#1d2b33', skin: SKIN[2]},
    aeroporto: {base: 'knight', shirt: '#1f3f86', pants: '#1f3f86', skin: SKIN[3], hat: 'bone'},
    reuniao: {base: 'mage', shirt: '#e0559a', pants: '#3c4a5c', skin: SKIN[1], glasses: 'redondo'},
    apresentacao: {base: 'rogue', shirt: '#2b3440', pants: '#2b3440', skin: SKIN[0], glasses: 'escuro'}};
  const mixers = [], npcs = [], hits = [];
  for (const p of PLACES) {
    const sc = opt.scenarios.find(s => s.id === p.id); if (!sc) continue;
    const [nx, nz] = p.npc || [p.i * 6.6, p.j * 6.6];
    const c = makeChar(NPCLOOK[p.id] || {}); c.o.position.set(nx, 0, nz); c.o.rotation.y = Math.atan2(-nx, -nz); scene.add(c.o); mixers.push(c);
    const lb = label(sc.t, sc.nome); lb.position.set(nx, 5.6, nz); scene.add(lb);
    const bd = badge('!', '#ffb020'); bd.position.set(nx, 4.3, nz); scene.add(bd);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.2, 8), new THREE.MeshBasicMaterial({visible: false})); hit.position.set(nx, 1.8, nz); hit.userData.n = npcs.length; scene.add(hit); hits.push(hit);
    npcs.push({p, sc, c, bd, lb, nx, nz, home: c.o.rotation.y});
  }
  terr.forEach(([x, z], q) => { const c = makeChar([{base: 'hooded', shirt: '#7a4fd6', pants: '#3c4a5c', skin: SKIN[2]}, {base: 'barbarian', shirt: '#ffb020', pants: '#3c4a5c', skin: SKIN[0]}][q]); c.base = 'Sit_Chair_Idle'; c.play('Sit_Chair_Idle', 0); c.o.position.set(x + (q ? 1.5 : -1.5), 0.1, z); c.o.rotation.y = q ? -Math.PI / 2 : Math.PI / 2; scene.add(c.o); mixers.push(c); });
  const walkers = [], routes = [[[-6.4, -6.4], [6.4, -6.4], [6.4, 6.4], [-6.4, 6.4]], [[-36, -5.6], [-6, -5.6]], [[5.6, 8], [5.6, 36]], [[8, -5.6], [36, -5.6]], [[-5.6, -36], [-5.6, -8]], [[-36, 34.4], [-8, 34.4]]];
  [{base: 'hooded', shirt: '#2e7d4f'}, {base: 'mage', shirt: '#e5484d'}, {base: 'barbarian', shirt: '#8fb3ff'}, {base: 'rogue', shirt: '#ffb020'}, {base: 'knight', shirt: '#7a4fd6'}, {base: 'hooded', shirt: '#d9467a'}].forEach((l, q) => {
    const c = makeChar(Object.assign({pants: '#3c4a5c', skin: SKIN[q % 4]}, l)); c.base = 'Walking_A'; c.play('Walking_A', 0); scene.add(c.o); mixers.push(c); const r = routes[q]; walkers.push({c, r, k: 0, pos: new THREE.Vector3(r[0][0], 0, r[0][1])}); });
  const RG = [[-37.8, -37.8], [37.8, -37.8], [37.8, 37.8], [-37.8, 37.8]], SEG = 75.6, RL = 4 * SEG;
  const cars = ['car_taxi', 'car_sedan', 'car_hatchback', 'car_police', 'car_stationwagon'].map((n, q) => ({o: put('cidade', n, 0, 0), d: q * RL / 5, sp: 7 + q * 0.6}));
  const ringAt = d => { d = ((d % RL) + RL) % RL; const s = Math.floor(d / SEG), f = (d % SEG) / SEG, a = RG[s], b = RG[(s + 1) % 4]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; };

  // jogador
  let me = makeChar(lookOf(opt.getAv())), avKey = JSON.stringify(opt.getAv());
  me.o.position.set(0, 0, 8); me.o.rotation.y = Math.PI; scene.add(me.o);
  let target = null, pending = null, talking = null; const camT = new THREE.Vector3(0, 1, 8), camP = new THREE.Vector3(10, 40, 50);
  const ringM = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.7, 24), new THREE.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0.9, depthWrite: false})); ringM.rotation.x = -Math.PI / 2; ringM.visible = false; scene.add(ringM);
  const blocked = (x, z) => colliders.some(r => x > r[0] - 0.4 && x < r[2] + 0.4 && z > r[1] - 0.4 && z < r[3] + 0.4) || Math.abs(x) > 95 || Math.abs(z) > 95;
  // rota (A* numa grade de 1,5 m)
  const GS = 1.5, GN = Math.ceil(190 / GS), gi = v => Math.max(0, Math.min(GN - 1, Math.round((v + 95) / GS))), gw = i => i * GS - 95;
  let gridB = null;
  const free = (i, j) => { if (!gridB) { gridB = new Uint8Array(GN * GN); for (let a = 0; a < GN; a++) for (let b = 0; b < GN; b++) gridB[a * GN + b] = blocked(gw(a), gw(b)) ? 1 : 0; } return i >= 0 && j >= 0 && i < GN && j < GN && !gridB[i * GN + j]; };
  const los = (a, b) => { const d = a.distanceTo(b), n = Math.ceil(d / 0.5); for (let k = 1; k < n; k++) { const f = k / n; if (blocked(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f)) return false; } return true; };
  function route(from, to) {
    if (los(from, to)) return [to.clone()];
    const si = gi(from.x), sj = gi(from.z), ti = gi(to.x), tj = gi(to.z), key = (i, j) => i * GN + j;
    const g = new Map([[key(si, sj), 0]]), came = new Map(), open = [[0, si, sj]], seen = new Set();
    while (open.length) {
      let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
      const [, i, j] = open.splice(bi, 1)[0], kk = key(i, j); if (seen.has(kk)) continue; seen.add(kk);
      if (i === ti && j === tj) { const pts = [to.clone()]; let c = kk; while (came.has(c)) { c = came.get(c); pts.unshift(new THREE.Vector3(gw(Math.floor(c / GN)), 0, gw(c % GN))); } pts.shift();
        const out = []; let cur = from.clone(), q = 0; while (q < pts.length) { let far = q; for (let k = pts.length - 1; k > q; k--) if (los(cur, pts[k])) { far = k; break; } out.push(pts[far]); cur = pts[far]; q = far + 1; } return out; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = i + di, nj = j + dj; if (!free(ni, nj) && !(ni === ti && nj === tj)) continue; if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue;
        const nk = key(ni, nj), ng = g.get(kk) + (di && dj ? 1.414 : 1); if (ng < (g.get(nk) ?? 1e9)) { g.set(nk, ng); came.set(nk, kk); open.push([ng + Math.hypot(ti - ni, tj - nj), ni, nj]); }
      }
      if (seen.size > 9000) break;
    }
    return [to.clone()];
  }
  let path = [];
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hp = new THREE.Vector3(); let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY, t: Date.now()}; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || talking || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12 || Date.now() - down.t > 600) return;
    const r = renderer.domElement.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, cam);
    const h = ray.intersectObjects(hits)[0]; if (h) { go(npcs[h.object.userData.n]); return; }
    if (ray.ray.intersectPlane(plane, hp) && !blocked(hp.x, hp.z)) { path = route(me.o.position, hp); target = path.shift(); pending = null; ringM.position.set(hp.x, 0.08, hp.z); ringM.visible = true; ringM.scale.setScalar(1.4); }
  });
  function go(n) { const L0 = Math.hypot(n.nx, n.nz) || 1; let tx = n.nx - n.nx / L0 * 2.7, tz = n.nz - n.nz / L0 * 2.7; if (blocked(tx, tz)) { tx = n.nx; tz = n.nz + 2.7; } path = route(me.o.position, new THREE.Vector3(tx, 0, tz)); target = path.shift(); pending = n; ringM.visible = false; }
  function startTalk(n) { talking = n; target = null; const dx = n.nx - me.o.position.x, dz = n.nz - me.o.position.z; me.o.rotation.y = Math.atan2(dx, dz); n.c.o.rotation.y = Math.atan2(-dx, -dz); npcs.forEach(o => { o.bd.visible = o.lb.visible = false; }); n.side = null; me.base = 'Idle'; me.play('Idle'); opt.onTalk(n.sc); }

  const clock = new THREE.Clock(); let t = 0, alive = true;
  function frame() {
    if (!alive) return; requestAnimationFrame(frame);
    if (!el.offsetParent) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05); t += dt;
    A.forEach(f => f(t)); jet.scale.y = 1 + Math.sin(t * 3) * 0.25;
    cars.forEach(c => { c.d += dt * c.sp; const [x, z, r] = ringAt(c.d); c.o.position.set(x / S, 0, z / S); c.o.rotation.y = r; });
    walkers.forEach(w => { const tg = w.r[(w.k + 1) % w.r.length], dx = tg[0] - w.pos.x, dz = tg[1] - w.pos.z, L = Math.hypot(dx, dz); if (L < 0.2) { w.k = (w.k + 1) % w.r.length; return; } const s = Math.min(L, dt * 1.5); w.pos.x += dx / L * s; w.pos.z += dz / L * s; w.c.o.position.copy(w.pos); w.c.o.rotation.y = Math.atan2(dx, dz); });
    let moving = false;
    if (target && !talking) {
      const dx = target.x - me.o.position.x, dz = target.z - me.o.position.z, L = Math.hypot(dx, dz);
      if (L < 0.15) { if (path.length) { target = path.shift(); } else { target = null; ringM.visible = false; if (pending) startTalk(pending); pending = null; } }
      else { const run = L + path.length * 4 > 10, st = Math.min(L, dt * (run ? 8 : 4.2)), nx = me.o.position.x + dx / L * st, nz = me.o.position.z + dz / L * st;
        if (!blocked(nx, nz)) me.o.position.set(nx, 0, nz); else if (!blocked(nx, me.o.position.z)) me.o.position.x = nx; else if (!blocked(me.o.position.x, nz)) me.o.position.z = nz; else { target = null; ringM.visible = false; }
        const ry = Math.atan2(dx, dz); me.o.rotation.y += Math.atan2(Math.sin(ry - me.o.rotation.y), Math.cos(ry - me.o.rotation.y)) * Math.min(1, dt * 12); moving = true; me.base = run ? 'Running_A' : 'Walking_A'; me.play(me.base); }
    }
    if (!moving && !talking && (me.base === 'Walking_A' || me.base === 'Running_A')) { me.base = 'Idle'; me.play('Idle'); }
    if (ringM.visible) ringM.scale.setScalar(Math.max(0.8, ringM.scale.x - dt * 1.5));
    mixers.forEach(c => c.mixer.update(dt)); me.mixer.update(dt);
    npcs.forEach(n => { n.bd.position.y = 4.3 + Math.sin(t * 3) * 0.12; });
    if (talking) {
      const m = new THREE.Vector3().addVectors(me.o.position, talking.c.o.position).multiplyScalar(0.5);
      if (!talking.side) { const sd = new THREE.Vector3(talking.nz - me.o.position.z, 0, -(talking.nx - me.o.position.x)).normalize(); const e1 = m.clone().add(sd.clone().multiplyScalar(20)); if (blocked(e1.x, e1.z)) sd.negate(); talking.side = sd; }
      camT.lerp(m.clone().setY(-2.2), 0.08); camP.lerp(m.clone().add(talking.side.clone().multiplyScalar(22)).setY(8.5), 0.06);
    } else { camT.lerp(me.o.position.clone().setY(1.2), 0.1); camP.lerp(me.o.position.clone().add(new THREE.Vector3(9, 24, 24)), 0.07); }
    cam.position.copy(camP); cam.lookAt(camT);
    sun.position.copy(camT).add(new THREE.Vector3(30, 55, 22)); sun.target.position.copy(camT);
    renderer.render(scene, cam);
  }
  frame();
  new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }).observe(el);

  const byId = id => npcs.find(n => n.sc.id === id);
  return {
    refresh() { const k = JSON.stringify(opt.getAv()); if (k === avKey) return; avKey = k; const c = makeChar(lookOf(opt.getAv())); c.o.position.copy(me.o.position); c.o.rotation.y = me.o.rotation.y; scene.remove(me.o); me = c; scene.add(c.o); },
    talk(who, on, secs) { const c = who === 'me' ? me : talking && talking.c; if (!c) return; if (on) { c.base = 'Interact'; c.play('Interact'); if (secs) setTimeout(() => { if (c.base === 'Interact') { c.base = 'Idle'; c.play('Idle'); } }, secs * 1000); } else { c.base = 'Idle'; c.play('Idle'); } },
    react(ok) { if (!talking) return; const c = talking.c; c.base = 'Idle'; c.cur = null; c.play(ok ? 'Cheer' : 'Hit_A', 0.15); if (ok) { me.base = 'Idle'; me.cur = null; me.play('Jump_Full_Short', 0.15); } },
    endTalk() { if (!talking) return; const n = talking; npcs.forEach(o => { o.bd.visible = o.lb.visible = true; }); n.c.base = 'Idle'; n.c.play('Idle'); n.c.o.rotation.y = n.home; talking = null; },
    setDone(id) { const n = byId(id); if (!n) return; const s = badge('★', '#2fb344'); s.position.copy(n.bd.position); s.visible = n.bd.visible; scene.remove(n.bd); n.bd = s; scene.add(s); },
    goTo(id) { const n = byId(id); if (n) go(n); },
    dbg() { return {pos: me.o.position.toArray().map(v => +v.toFixed(2)), target: target && target.toArray(), path: path.length, talking: !!talking}; },
    destroy() { alive = false; renderer.dispose(); el.innerHTML = ''; }};
}
