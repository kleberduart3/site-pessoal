/* Cidade 3D do jogo de conversação. Modelos: KayKit (Kay Lousberg, CC0). */
import * as THREE from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import {makeHuman} from './boneco.js';
import {EffectComposer} from './vendor/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/postprocessing/RenderPass.js';
import {ShaderPass} from './vendor/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from './vendor/postprocessing/UnrealBloomPass.js';
import {OutputPass} from './vendor/postprocessing/OutputPass.js';

/* tilt-shift (maquete) + vinheta + saturação */
const TiltShift = {uniforms: {tDiffuse: {value: null}, focus: {value: 0.5}, band: {value: 0.16}, amount: {value: 2.2}, res: {value: new THREE.Vector2(1, 1)}},
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float focus,band,amount;uniform vec2 res;varying vec2 vUv;
  void main(){float d=max(0.,abs(vUv.y-focus)-band);float r=clamp(d*amount,0.,1.)*3.;vec2 px=r/res;vec4 c=texture2D(tDiffuse,vUv)*.2;
  c+=texture2D(tDiffuse,vUv+vec2(px.x,0.))*.1;c+=texture2D(tDiffuse,vUv-vec2(px.x,0.))*.1;c+=texture2D(tDiffuse,vUv+vec2(0.,px.y))*.1;c+=texture2D(tDiffuse,vUv-vec2(0.,px.y))*.1;
  c+=texture2D(tDiffuse,vUv+px*1.6)*.1;c+=texture2D(tDiffuse,vUv-px*1.6)*.1;c+=texture2D(tDiffuse,vUv+vec2(px.x,-px.y)*1.6)*.1;c+=texture2D(tDiffuse,vUv+vec2(-px.x,px.y)*1.6)*.1;
  float g=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(g),c.rgb,1.12);vec2 q=vUv-.5;c.rgb*=1.-dot(q,q)*.55;gl_FragColor=c;}`};

const S = 5, T = 10;
const SKIN = ['#f6d3b3', '#efc29c', '#c08458', '#7c4a2d'];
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
    else if (ct && l > 0.04 && l < 0.97) o = rgb(ct[0], ct[1], Math.min(0.9, Math.max(0.08, ct[2] + (l - 0.3) * 0.55)));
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


/* ---------- recursos compartilhados (cidade e vitrine do avatar) ---------- */
let G = null, loading = null;
export function loadAssets(onProgress) {
  if (loading) { if (G && onProgress) onProgress(1); return loading; }
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), files = ['cidade', 'resto']; let done = 0; const g = {};
  loading = Promise.all(files.map(f => new Promise((ok, no) => loader.load(`3d/${f}.glb`, r => { g[f] = r; onProgress && onProgress(++done / files.length); ok(); }, undefined, no)))).then(() => { G = g; return g; });
  loading.catch(() => { loading = null; }); return loading;
}
const TOPC = {camiseta: '#13a89e', polo: '#c65a3a', social: '#9cc3a8', colete: '#ff8a1f', havaiana: '#e0559a', terno: '#2b3440', moletom: '#6f8f4f', parka: '#6b8a3a',
  jaqueta: '#5f7346', jeans: '#5f86b0', cardigan: '#6f9180', 'suéter': '#e9dfc9', colete_la: '#7d6a3a', puffer: '#d9692e', sobretudo: '#c8ad80', capa: '#e8c43a', avental: '#6b4a35'};
const HAIRC = ['#1c1410', '#4a2e1e', '#7a4a2a', '#a5532e', '#c9a066', '#bdbcb6'];
const PANTS = {calca: '#3d5275', bermuda: '#5f86b0', saia: '#a5532e'};
export function makeChar(look) { return makeHuman(look); }
export const lookOf = av => { const no = (v, z) => v && v !== z ? v : null, f = av.body === 'f', bot = av.bottom || 'calca', acc = no(av.acc, 'semitem');
  return {body: f ? 'f' : 'm', skin: SKIN[av.skin ?? 1], hair: av.hair || (f ? 'longo' : 'curto'), hairColor: HAIRC[av.hairc ?? 1], face: no(av.face, 'nada'), top: av.shirt || 'camiseta', topColor: TOPC[av.shirt] || TOPC.camiseta,
    bottom: bot, pants: av.shirt === 'terno' ? '#2b3440' : PANTS[bot], legwear: '#3a2a24', boots: av.shoes === 'bota', shoes: av.shoes === 'bota' ? '#8a5a34' : av.shoes === 'escuro' ? '#3a3d42' : '#e8e2d4',
    hat: no(av.hat, 'semchapeu'), hatColor: av.hat === 'gorro' ? '#4f6b3a' : null, glasses: no(av.glasses, 'semoculos'), acc: acc === 'cachecol' ? ['cachecol'] : acc}; };

/* ---------- mapa ---------- */
const PLACES = [
  {id: 'obra', i: -1, j: -1}, {id: 'hotel', i: 1, j: -1}, {id: 'restaurante', i: 1, j: 1}, {id: 'reuniao', i: -1, j: 1},
  {id: 'aeroporto', npc: [-47, 6.5]}, {id: 'apresentacao', npc: [47, 6.5]}];
const isRoad = (i, j) => Math.abs(i) <= 4 && Math.abs(j) <= 4 && (i === -4 || i === 0 || i === 4 || j === -4 || j === 0 || j === 4) && !(i === 0 && j === 0);

export async function init(el, opt) {
  const W = el.clientWidth || 360, H = el.clientHeight || 640;
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
  const mobile = matchMedia('(pointer: coarse)').matches; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.4 : 1.75));
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); opt.onLost && opt.onLost(); }); renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#6fb6e6'); g.addColorStop(0.5, '#f6d6a6'); g.addColorStop(1, '#f0a86a'); x.fillStyle = g; x.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  scene.fog = new THREE.Fog('#f3cf9c', 90, 210);
  const cam = new THREE.PerspectiveCamera(34, W / H, 0.5, 500); let zoom = 1.6;
  scene.add(new THREE.HemisphereLight('#ffe7c4', '#5d7d3a', 1.05));
  const sun = new THREE.DirectionalLight('#ffc98c', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  await loadAssets(opt.onProgress);
  const piece = (lib, name) => { const c = G[lib].scene.getObjectByName(name).clone(true); c.position.set(0, 0, 0); c.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return c; };
  const city = new THREE.Group(); city.scale.setScalar(S); scene.add(city);
  const put = (lib, name, x, z, ry = 0, sc = 1, y = 0) => { const p = piece(lib, name); p.rotation.y = ry; if (lib === 'resto') { p.position.set(x, y, z); p.scale.multiplyScalar(1.6); scene.add(p); return p; } p.position.set(x / S, y / S, z / S); p.scale.multiplyScalar(sc); city.add(p); return p; };

  { const ig = new THREE.CylinderGeometry(100, 82, 16, 40, 3); const pa = ig.attributes.position; for (let q = 0; q < pa.count; q++) { const y = pa.getY(q); if (y < 7.9) { const k = 1 + (Math.sin(q * 12.9898) * 43758.5453 % 1) * 0.06; pa.setX(q, pa.getX(q) * k); pa.setZ(q, pa.getZ(q) * k); } } ig.computeVertexNormals();
    const isl = new THREE.Mesh(ig.toNonIndexed(), [new THREE.MeshStandardMaterial({color: '#9a6a3f', flatShading: true, roughness: 1}), new THREE.MeshStandardMaterial({color: '#7fbf55', flatShading: true, roughness: 1}), new THREE.MeshStandardMaterial({color: '#7a5233', flatShading: true})]);
    isl.geometry.computeVertexNormals(); isl.position.y = -8.02; isl.receiveShadow = true; scene.add(isl);
    const rim = mesh(new THREE.TorusGeometry(100, 0.9, 5, 40), new THREE.MeshStandardMaterial({color: '#6aa84a', flatShading: true})); rim.rotation.x = Math.PI / 2; rim.position.y = -0.4; scene.add(rim); }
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
    if (rnd() < 0.4) { put('cidade', 'base', x, z); for (let q = 0; q < 3; q++) put('cidade', 'bush', x + (rnd() - 0.5) * 6, z + (rnd() - 0.5) * 6, rnd() * 6, 1.6); continue; }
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
  for (const v of [-35, -25, -15, 15, 25, 35]) { put('cidade', 'streetlight', v, 5.4, Math.PI); put('cidade', 'streetlight', 5.4, v, -Math.PI / 2); }
  put('cidade', 'watertower', -30, 30, 0.4); put('cidade', 'firehydrant', 6, -14); put('cidade', 'trash_A', -6, 14);

  /* ---------- natureza facetada (instanciada) ---------- */
  const flat = c => new THREE.MeshStandardMaterial({color: '#ffffff', flatShading: true, roughness: 0.9});
  function inst(geo, n, fn) { const m = new THREE.InstancedMesh(geo, flat(), n); m.castShadow = true; m.receiveShadow = true; const o = new THREE.Object3D(), col = new THREE.Color(); let k = 0; for (let q = 0; q < n; q++) { const r = fn(q, o, col); if (!r) continue; o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k, col); k++; } m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); return m; }
  const rockGeo = (() => { const g = new THREE.DodecahedronGeometry(1, 0), a = g.attributes.position; for (let q = 0; q < a.count; q++) { const f = 0.8 + ((Math.sin(a.getX(q) * 3.1 + a.getY(q) * 5.7 + a.getZ(q) * 2.3) + 1) / 2) * 0.4; a.setXYZ(q, a.getX(q) * f, a.getY(q) * f * 0.75, a.getZ(q) * f); } g.computeVertexNormals(); return g; })();
  // rio ao sul, com ponte em x = 0
  const RZ = x => 64 + Math.sin(x * 0.045) * 6;
  function inRiver(x, z) { return z > 50 && Math.abs(z - RZ(x)) < 5 && Math.abs(x) > 3.2; }
  const spots = []; const okSpot = (x, z, m = 2) => Math.hypot(x, z) < 93 && !(Math.abs(x) < 46 && Math.abs(z) < 46) && !inRiver(x, z) && !(z > 50 && Math.abs(z - RZ(x)) < 6.5) && !(Math.abs(x) < 3 && z > 40) && !colliders.some(r => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m) && !(x < -70 && x > -86 && Math.abs(z + 6) < 48);
  for (let q = 0; q < 900; q++) { const a = rnd() * Math.PI * 2, r = 47 + rnd() * 47, x = Math.cos(a) * r, z = Math.sin(a) * r; if (okSpot(x, z)) spots.push([x, z]); }
  const AUT = ['#f08a24', '#f5b82e', '#e9d43a', '#8cc63f', '#5fae3d', '#e8642a'], PIN = ['#2f8f3a', '#3fa548', '#58b84f', '#86c440'];
  const trees = spots.splice(0, 110), parkTrees = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i && j && !colliders.some(r => i * T > r[0] && i * T < r[2] && j * T > r[1] && j * T < r[3]) && Math.abs(i) <= 3 && Math.abs(j) <= 3 && !(Math.abs(i) <= 1 && Math.abs(j) <= 1)) parkTrees.push([i * T + 2, j * T - 2], [i * T - 2.5, j * T + 2.5]);
  const allT = trees.concat(parkTrees), isPine = q => q % 3 === 0;
  inst(new THREE.CylinderGeometry(0.22, 0.34, 2, 6), allT.length, (q, o, c) => { const [x, z] = allT[q], s = 0.9 + (q * 37 % 10) / 14; o.position.set(x, s, z); o.scale.set(s, s, s); o.rotation.set(0, 0, 0); c.set('#7a5233'); return 1; });
  inst(new THREE.ConeGeometry(1.7, 2.6, 7), allT.length * 3, (q, o, c) => { const t = Math.floor(q / 3), l = q % 3; if (!isPine(t)) return 0; const [x, z] = allT[t], s = 0.9 + (t * 37 % 10) / 14; o.position.set(x, s * (2.2 + l * 1.3), z); const k = s * (1 - l * 0.25); o.scale.set(k, s, k); o.rotation.y = t; c.set(PIN[t % PIN.length]); return 1; });
  inst(new THREE.IcosahedronGeometry(1.6, 0), allT.length * 3, (q, o, c) => { const t = Math.floor(q / 3), l = q % 3; if (isPine(t)) return 0; const [x, z] = allT[t], s = 0.9 + (t * 37 % 10) / 14; o.position.set(x + [0, 0.9, -0.8][l] * s, s * (3 + [0.4, 0, 0.1][l]) + l * 0.5 * s, z + [0, 0.6, 0.7][l] * s); o.scale.setScalar(s * [1.25, 0.85, 0.8][l]); o.rotation.set(t, t * 2, 0); c.set(AUT[(t + l) % AUT.length]); return 1; });
  const rocks = spots.splice(0, 70);
  inst(rockGeo, rocks.length, (q, o, c) => { const [x, z] = rocks[q], s = 0.6 + (q * 53 % 10) / 5; o.position.set(x, s * 0.35, z); o.scale.setScalar(s); o.rotation.set(0, q, 0); c.set(['#b0a89c', '#968f86', '#c4bcb0'][q % 3]); colliders.push([x - s * 0.7, z - s * 0.7, x + s * 0.7, z + s * 0.7]); return 1; });
  // pedras grandes na borda da ilha
  inst(rockGeo, 26, (q, o, c) => { const a = q / 26 * Math.PI * 2 + 0.2, x = Math.cos(a) * 94, z = Math.sin(a) * 94; if ((z > 50 && Math.abs(z - RZ(x)) < 8) || (x < -60 && Math.abs(z + 6) < 52)) return 0; const s = 3 + (q * 7 % 5); o.position.set(x, s * 0.2, z); o.scale.setScalar(s); o.rotation.set(0, q * 2, 0); c.set(['#b0a89c', '#a39b90'][q % 2]); return 1; });
  const bushes = spots.splice(0, 90);
  inst(new THREE.IcosahedronGeometry(0.9, 0), bushes.length, (q, o, c) => { const [x, z] = bushes[q], s = 0.7 + (q * 29 % 10) / 12; o.position.set(x, s * 0.55, z); o.scale.set(s, s * 0.8, s); o.rotation.set(q, q, 0); c.set(['#5fae3d', '#7ec850', '#3f9a3a', '#a7c94a'][q % 4]); return 1; });
  const fl = []; for (const [x, z] of parkTrees) for (let q = 0; q < 8; q++) fl.push([x + (rnd() - 0.5) * 5, z + (rnd() - 0.5) * 5]);
  for (const [x, z] of [[4.3, 4.3], [-4.3, 4.3], [4.3, -4.3], [-4.3, -4.3]]) for (let q = 0; q < 10; q++) fl.push([x + (rnd() - 0.5) * 1.6, z + (rnd() - 0.5) * 1.6]);
  for (const [x, z] of spots.splice(0, 120)) for (let q = 0; q < 6; q++) fl.push([x + (rnd() - 0.5) * 2.4, z + (rnd() - 0.5) * 2.4]);
  inst(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 4), fl.length, (q, o, c) => { const [x, z] = fl[q]; o.position.set(x, 0.25, z); o.scale.setScalar(1); c.set('#3f8f33'); return 1; });
  inst(new THREE.IcosahedronGeometry(0.17, 0), fl.length, (q, o, c) => { const [x, z] = fl[q]; o.position.set(x, 0.55, z); o.scale.set(1, 0.7, 1); c.set(['#e53935', '#fdd835', '#ffffff', '#ab47bc', '#ff7043'][q % 5]); return 1; });
  const mush = spots.splice(0, 45);
  inst(new THREE.CylinderGeometry(0.09, 0.12, 0.4, 6), mush.length, (q, o, c) => { const [x, z] = mush[q]; o.position.set(x, 0.2, z); o.scale.setScalar(1 + q % 3 * 0.3); c.set('#f3e6d0'); return 1; });
  inst(new THREE.SphereGeometry(0.28, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), mush.length, (q, o, c) => { const [x, z] = mush[q], s = 1 + q % 3 * 0.3; o.position.set(x, 0.38 * s, z); o.scale.setScalar(s); c.set(q % 4 ? '#e53935' : '#ff8a3d'); return 1; });
  // rio facetado animado
  const rg = new THREE.PlaneGeometry(200, 10, 80, 4); rg.rotateX(-Math.PI / 2); const rp = rg.attributes.position, rBase = Float32Array.from(rp.array);
  for (let q = 0; q < rp.count; q++) { const x = rBase[q * 3]; rBase[q * 3 + 2] += RZ(x); rp.setZ(q, rBase[q * 3 + 2]); }
  const river = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({color: '#37c3e0', flatShading: true, roughness: 0.25, metalness: 0.1, emissive: '#0c4f66', emissiveIntensity: 0.25})); river.position.y = 0.06; river.receiveShadow = true; scene.add(river);
  const bank = new THREE.Mesh(new THREE.PlaneGeometry(200, 13, 80, 1).rotateX(-Math.PI / 2), mat('#d9c08a')); { const a = bank.geometry.attributes.position; for (let q = 0; q < a.count; q++) a.setZ(q, a.getZ(q) + RZ(a.getX(q))); } bank.position.y = 0.03; bank.receiveShadow = true; scene.add(bank);
  A.push(t => { for (let q = 0; q < rp.count; q++) { const x = rBase[q * 3], z = rBase[q * 3 + 2]; rp.setY(q, Math.sin(x * 0.35 + t * 1.6) * 0.12 + Math.cos(z * 0.6 + t * 1.2) * 0.08); } rp.needsUpdate = true; river.geometry.computeVertexNormals(); });
  inst(rockGeo, 34, (q, o, c) => { const x = -90 + q * 5.4 + (q % 2) * 2, side = q % 2 ? 1 : -1, z = RZ(x) + side * (4.3 + (q % 3) * 0.3); if (Math.abs(x) < 5) return 0; o.position.set(x, 0.2, z); o.scale.setScalar(0.7 + (q % 4) * 0.25); o.rotation.y = q; c.set('#f4efe6'); return 1; });
  // caminho de terra, ponte, cabana e acampamento
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(5, 46).rotateX(-Math.PI / 2), mat('#d8b582')); trail.position.set(0, 0.04, 63); trail.receiveShadow = true; scene.add(trail);
  { const b = new THREE.Group(); b.position.set(0, 0, RZ(0)); scene.add(b); for (let q = -6; q <= 6; q++) b.add(box(4.6, 0.25, 0.9, q % 2 ? '#a0663a' : '#8a5530', 0, 0.75 + Math.cos(q / 6 * Math.PI / 2) * 0.8, q * 0.95));
    for (const sx of [-2.2, 2.2]) { for (let q = -6; q <= 6; q += 2) b.add(box(0.25, 1.2, 0.25, '#7a4a2a', sx, 1.3 + Math.cos(q / 6 * Math.PI / 2) * 0.8, q * 0.95)); const rail = box(0.2, 0.2, 12.4, '#8a5530', sx, 2.1 + 0.5, 0); b.add(rail); } }
  { const c = new THREE.Group(); c.position.set(-16, 0, 80); c.rotation.y = 0.5; scene.add(c);
    c.add(box(9, 0.6, 7, '#7a4a2a', 0, 0.3, 0), box(7, 4.2, 5.4, '#b07a45', 0, 2.7, -0.4)); const roof = mesh(new THREE.CylinderGeometry(0.01, 5.2, 3.2, 4, 1), '#7a4a2a', 0, 6.3, -0.4); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.85); c.add(roof);
    const win = new THREE.MeshStandardMaterial({color: '#ffd27a', emissive: '#ffb347', emissiveIntensity: 1.6}); [[-1.8, 2.8], [1.8, 2.8]].forEach(([x, y]) => c.add(mesh(new THREE.BoxGeometry(1.2, 1.1, 0.1), win, x, y, 2.36))); c.add(box(1.3, 2.4, 0.1, '#6b3f22', 0, 1.8, 2.36), box(0.7, 2.6, 0.7, '#9e9e9e', 2.4, 6.8, -1.5)); colliders.push([-21, 75, -11, 85]); }
  { const f = new THREE.Group(); f.position.set(14, 0, 82); scene.add(f);
    for (let q = 0; q < 8; q++) { const a = q / 8 * Math.PI * 2; f.add(mesh(rockGeo, '#9e9890', Math.cos(a) * 0.9, 0.15, Math.sin(a) * 0.9)); f.children[f.children.length - 1].scale.setScalar(0.32); }
    const flame = mesh(new THREE.ConeGeometry(0.45, 1.2, 6), new THREE.MeshStandardMaterial({color: '#ffcc33', emissive: '#ff8a00', emissiveIntensity: 3}), 0, 0.7, 0); f.add(flame);
    const fireL = new THREE.PointLight('#ff9a3c', 30, 14, 2); fireL.position.set(0, 1.4, 0); f.add(fireL);
    A.push(t => { const k = 1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.06; flame.scale.set(k, k * (1 + Math.sin(t * 9) * 0.1), k); fireL.intensity = 26 + Math.sin(t * 11) * 6; });
    [[0, -2.3, 0], [2.3, 0, Math.PI / 2], [0, 2.3, 0], [-2.3, 0, Math.PI / 2]].forEach(([x, z, r]) => { const l = cyl(0.32, 0.32, 2.4, '#8a5530', x, 0.32, z, 8); l.rotation.set(0, r, Math.PI / 2); f.add(l); });
    const tent = mesh(new THREE.ConeGeometry(2.2, 2.8, 4), '#e84a5f', -6, 1.4, -2); tent.rotation.y = Math.PI / 4; f.add(tent); colliders.push([9, 77, 19, 87]);
    const boat = new THREE.Group(); boat.position.set(12, 0.25, RZ(12) - 2.6); boat.rotation.y = 0.2; scene.add(boat); boat.add(box(1.8, 0.6, 4, '#8a5530', 0, 0, 0), box(1.4, 0.2, 3.4, '#a0663a', 0, 0.25, 0)); A.push(t => { boat.position.y = 0.25 + Math.sin(t * 1.5) * 0.06; boat.rotation.z = Math.sin(t * 1.1) * 0.04; });
    const dock = new THREE.Group(); dock.position.set(17, 0, RZ(17) - 4.6); scene.add(dock); for (let q = 0; q < 5; q++) dock.add(box(3.2, 0.2, 0.8, '#a0663a', 0, 0.5, q * 0.9)); }
  // vaga-lumes
  { const n = 160, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seedp = []; for (let q = 0; q < n; q++) { const a = rnd() * Math.PI * 2, r = 20 + rnd() * 75; pos[q * 3] = Math.cos(a) * r; pos[q * 3 + 1] = 0.6 + rnd() * 3.5; pos[q * 3 + 2] = Math.sin(a) * r * 0.9 + 10; seedp.push(rnd() * 10); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const base = pos.slice();
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,170,1)'); gr.addColorStop(0.4, 'rgba(255,210,90,.5)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    const pts = new THREE.Points(g, new THREE.PointsMaterial({size: 0.7, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffe08a'})); scene.add(pts);
    A.push(t => { for (let q = 0; q < n; q++) { const s = seedp[q]; pos[q * 3] = base[q * 3] + Math.sin(t * 0.4 + s) * 1.2; pos[q * 3 + 1] = base[q * 3 + 1] + Math.sin(t * 0.9 + s * 2) * 0.5; pos[q * 3 + 2] = base[q * 3 + 2] + Math.cos(t * 0.35 + s) * 1.2; } g.attributes.position.needsUpdate = true; }); }

  // personagens
  const NPCLOOK = {
    obra: {body: 'm', skin: SKIN[0], hair: 'careca', hairColor: '#6b4a32', face: 'bigode', top: 'colete', pants: '#5d6450', shoes: '#6b4a2a', boots: true, hat: 'capacete', acc: 'prancheta'},
    hotel: {body: 'f', skin: SKIN[1], hair: 'coque', hairColor: '#2b1d14', top: 'terno', pants: '#2b3440', shoes: '#2b2118'},
    restaurante: {body: 'm', skin: SKIN[2], hair: 'baguncado', hairColor: '#4a2e1e', face: 'barba', top: 'avental', topColor: '#6b4a35', pants: '#5d6450', shoes: '#5d6450', boots: true},
    aeroporto: {body: 'm', skin: SKIN[3], hair: 'curto', hairColor: '#141414', top: 'social', topColor: '#2f4a6b', pants: '#22374f', shoes: '#141414', hat: 'bone', hatColor: '#22374f'},
    reuniao: {body: 'f', skin: SKIN[1], hair: 'bob', hairColor: '#3a2416', top: 'jeans', topColor: '#5f86b0', pants: '#5d6450', shoes: '#cfc8b8', glasses: 'redondo', acc: 'notebook'},
    apresentacao: {body: 'm', skin: SKIN[0], hair: 'curto', hairColor: '#bdbcb6', face: 'bigode', top: 'colete_la', topColor: '#7d6a3a', pants: '#b5a07a', shoes: '#7a4a2a', glasses: 'quadrado'}};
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
  terr.forEach(([x, z], q) => { const c = makeChar([{body: 'f', skin: SKIN[2], hair: 'coque', hairColor: '#7a4a2a', top: 'suéter', topColor: '#e9dfc9', bottom: 'saia', pants: '#a5532e', boots: true, shoes: '#9a5a32', acc: 'cafe'}, {body: 'm', skin: SKIN[0], hair: 'baguncado', hairColor: '#6b3f22', top: 'jaqueta', topColor: '#5f7346', pants: '#3d5275', shoes: '#cfc6b0', acc: 'cafe'}][q]); c.base = 'Sit_Chair_Idle'; c.play('Sit_Chair_Idle', 0); c.o.position.set(x + (q ? 1.5 : -1.5), 0.1, z); c.o.rotation.y = q ? -Math.PI / 2 : Math.PI / 2; scene.add(c.o); mixers.push(c); });
  const walkers = [], routes = [[[-6.4, -6.4], [6.4, -6.4], [6.4, 6.4], [-6.4, 6.4]], [[-36, -5.6], [-6, -5.6]], [[5.6, 8], [5.6, 36]], [[8, -5.6], [36, -5.6]], [[-5.6, -36], [-5.6, -8]], [[-36, 34.4], [-8, 34.4]]];
  const CAST = [
    {body: 'f', hair: 'cacheado', hairColor: '#4a2e1e', top: 'jeans', topColor: '#e0a83a', pants: '#5f86b0', hat: 'gorro', hatColor: '#4f7a3a', acc: 'ecobag'},
    {body: 'm', hair: 'curto', hairColor: '#1c1410', face: 'barbinha', top: 'moletom', topColor: '#2f3d5c', pants: '#b5a07a', boots: true, shoes: '#8a5a34', acc: 'ecobag'},
    {body: 'm', hair: 'baguncado', hairColor: '#7a4a2a', top: 'jaqueta', topColor: '#2aa198', trim: '#e8e2d4', bottom: 'bermuda', pants: '#5f86b0', hat: 'bone', hatColor: '#c65a3a', acc: 'skate'},
    {body: 'f', hair: 'longo', hairColor: '#2b1d14', top: 'suéter', topColor: '#efe6d2', pants: '#6f8f3a', boots: true, shoes: '#8a5a34', acc: ['cachecol', 'cafe'], scarf: '#c06a48'},
    {body: 'm', hair: 'curto', hairColor: '#bdbcb6', face: 'barba', top: 'cardigan', topColor: '#8a2f35', inner: '#e8dcc4', pants: '#6b4a35', shoes: '#6b3a22', hat: 'boina'},
    {body: 'm', hair: 'baguncado', hairColor: '#6b3f22', top: 'jaqueta', topColor: '#c65a3a', trim: '#2f3b4a', pants: '#22262e', shoes: '#d8d2c6', acc: ['fones', 'mochila']},
    {body: 'f', hair: 'bob', hairColor: '#141414', top: 'jeans', topColor: '#5f86b0', bottom: 'saia', pants: '#d6a43a', boots: true, shoes: '#3a2e26'},
    {body: 'm', hair: 'curto', hairColor: '#6b3f22', top: 'puffer', topColor: '#d9692e', pants: '#4a6a90', shoes: '#cfc8b8'},
    {body: 'f', hair: 'coque', hairColor: '#a5532e', top: 'puffer', topColor: '#6f8f3a', inner: '#9aa0a6', pants: '#3a3d42', shoes: '#e8e2d4', acc: ['fones', 'cafe']},
    {body: 'm', hair: 'curto', hairColor: '#1c1410', top: 'parka', topColor: '#c8ad80', inner: '#2b2b2b', pants: '#22262e', shoes: '#2b2b2b', acc: 'ecobag'},
    {body: 'f', hair: 'cacheado', hairColor: '#5a3620', top: 'capa', topColor: '#e8c43a', pants: '#3d5275', boots: true, shoes: '#5a5a3a'},
    {body: 'm', hair: 'curto', hairColor: '#5a3620', top: 'moletom', topColor: '#6f8f4f', pants: '#2b3445', shoes: '#3a3d42', acc: 'mochila'},
    {body: 'f', hair: 'bob', hairColor: '#3a2416', top: 'sobretudo', topColor: '#c8ad80', pants: '#2b3040', boots: true, shoes: '#7a4a2a', acc: 'cachecol'},
    {body: 'f', hair: 'coque', hairColor: '#c9c9c4', glasses: 'redondo', top: 'cardigan', topColor: '#6f9180', pants: '#5a4032', shoes: '#6b4a32', boots: true, acc: 'ecobag'}];
  CAST.slice(0, mobile ? 7 : 14).forEach((l, q) => {
    const c = makeChar(Object.assign({skin: SKIN[(q * 3) % 4]}, l)); c.base = 'Walking_A'; c.play('Walking_A', 0); scene.add(c.o); mixers.push(c);
    const r = routes[q % routes.length], k = Math.floor(q / routes.length) % r.length, a0 = r[k], a1 = r[(k + 1) % r.length], t = q >= routes.length ? 0.5 : 0;
    walkers.push({c, r, k, pos: new THREE.Vector3(a0[0] + (a1[0] - a0[0]) * t, 0, a0[1] + (a1[1] - a0[1]) * t)}); });
  const RG = [[-37.8, -37.8], [37.8, -37.8], [37.8, 37.8], [-37.8, 37.8]], SEG = 75.6, RL = 4 * SEG;
  const cars = ['car_taxi', 'car_sedan', 'car_hatchback', 'car_police', 'car_stationwagon'].map((n, q) => ({o: put('cidade', n, 0, 0), d: q * RL / 5, sp: 7 + q * 0.6}));
  const ringAt = d => { d = ((d % RL) + RL) % RL; const s = Math.floor(d / SEG), f = (d % SEG) / SEG, a = RG[s], b = RG[(s + 1) % 4]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; };

  // jogador
  let me = makeChar(lookOf(opt.getAv())), avKey = JSON.stringify(opt.getAv());
  me.o.position.set(0, 0, 8); me.o.rotation.y = Math.PI; scene.add(me.o);
  let target = null, pending = null, talking = null; const camT = new THREE.Vector3(0, 1, 8), camP = new THREE.Vector3(10, 40, 50);
  const ringM = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.7, 24), new THREE.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0.9, depthWrite: false})); ringM.rotation.x = -Math.PI / 2; ringM.visible = false; scene.add(ringM);
  const blocked = (x, z) => colliders.some(r => x > r[0] - 0.4 && x < r[2] + 0.4 && z > r[1] - 0.4 && z < r[3] + 0.4) || Math.hypot(x, z) > 96 || inRiver(x, z);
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
  const tp = new Map(); let pinch0 = 0, zoom0 = 1;
  renderer.domElement.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY, t: Date.now()}; tp.set(e.pointerId, [e.clientX, e.clientY]); if (tp.size === 2) { const [a, b] = [...tp.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoom; down = null; } });
  renderer.domElement.addEventListener('pointermove', e => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, [e.clientX, e.clientY]); if (tp.size === 2 && pinch0) { const [a, b] = [...tp.values()]; zoom = Math.min(2.6, Math.max(0.55, zoom0 * pinch0 / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])))); } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => renderer.domElement.addEventListener(ev, e => { tp.delete(e.pointerId); if (tp.size < 2) pinch0 = 0; }));
  renderer.domElement.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.min(2.6, Math.max(0.55, zoom * (e.deltaY > 0 ? 1.1 : 0.9))); }, {passive: false});
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || talking || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12 || Date.now() - down.t > 600) return;
    const r = renderer.domElement.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, cam);
    const h = ray.intersectObjects(hits)[0]; if (h) { go(npcs[h.object.userData.n]); return; }
    if (ray.ray.intersectPlane(plane, hp) && !blocked(hp.x, hp.z)) { path = route(me.o.position, hp); target = path.shift(); pending = null; ringM.position.set(hp.x, 0.08, hp.z); ringM.visible = true; ringM.scale.setScalar(1.4); }
  });
  function go(n) { const L0 = Math.hypot(n.nx, n.nz) || 1; let tx = n.nx - n.nx / L0 * 2.7, tz = n.nz - n.nz / L0 * 2.7; if (blocked(tx, tz)) { tx = n.nx; tz = n.nz + 2.7; } path = route(me.o.position, new THREE.Vector3(tx, 0, tz)); target = path.shift(); pending = n; ringM.visible = false; }
  function startTalk(n) { talking = n; target = null; const dx = n.nx - me.o.position.x, dz = n.nz - me.o.position.z; me.o.rotation.y = Math.atan2(dx, dz); n.c.o.rotation.y = Math.atan2(-dx, -dz); npcs.forEach(o => { o.bd.visible = o.lb.visible = false; }); n.side = null; me.base = 'Idle'; me.play('Idle'); opt.onTalk(n.sc); }

  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  if (!mobile) composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.55, 0.82));
  const tilt = new ShaderPass(TiltShift); tilt.uniforms.res.value.set(W, H); composer.addPass(tilt); composer.addPass(new OutputPass());
  let fancy = true, fpsT = 0, fpsN = 0;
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
    } else { camT.lerp(me.o.position.clone().setY(1.2), 0.1); camP.lerp(me.o.position.clone().add(new THREE.Vector3(12, 26, 26).multiplyScalar(zoom)), 0.07); }
    cam.position.copy(camP); cam.lookAt(camT);
    sun.position.copy(camT).add(new THREE.Vector3(42, 34, 14)); sun.target.position.copy(camT);
    tilt.uniforms.focus.value += ((talking ? 0.72 : 0.52) - tilt.uniforms.focus.value) * 0.08;
    if (fancy) composer.render(); else renderer.render(scene, cam);
    if (fpsT < 6) { fpsT += dt; fpsN++; if (fpsT >= 6 && fpsN / fpsT < 32) { fancy = false; renderer.setPixelRatio(1); sun.shadow.mapSize.set(1024, 1024); sun.shadow.map && sun.shadow.map.dispose(); sun.shadow.map = null; } }
  }
  frame();
  new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h); composer.setSize(w, h); tilt.uniforms.res.value.set(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }).observe(el);

  const byId = id => npcs.find(n => n.sc.id === id);
  return {
    refresh() { const k = JSON.stringify(opt.getAv()); if (k === avKey) return; avKey = k; const c = makeChar(lookOf(opt.getAv())); c.o.position.copy(me.o.position); c.o.rotation.y = me.o.rotation.y; scene.remove(me.o); me = c; scene.add(c.o); },
    talk(who, on, secs) { const c = who === 'me' ? me : talking && talking.c; if (!c) return; if (on) { c.base = 'Interact'; c.play('Interact'); if (secs) setTimeout(() => { if (c.base === 'Interact') { c.base = 'Idle'; c.play('Idle'); } }, secs * 1000); } else { c.base = 'Idle'; c.play('Idle'); } },
    react(ok) { if (!talking) return; const c = talking.c; c.base = 'Idle'; c.cur = null; c.play(ok ? 'Cheer' : 'Hit_A', 0.15); if (ok) { me.base = 'Idle'; me.cur = null; me.play('Jump_Full_Short', 0.15); } },
    endTalk() { if (!talking) return; const n = talking; npcs.forEach(o => { o.bd.visible = o.lb.visible = true; }); n.c.base = 'Idle'; n.c.play('Idle'); n.c.o.rotation.y = n.home; talking = null; },
    setDone(id) { const n = byId(id); if (!n) return; const s = badge('★', '#2fb344'); s.position.copy(n.bd.position); s.visible = n.bd.visible; scene.remove(n.bd); n.bd = s; scene.add(s); },
    goTo(id) { const n = byId(id); if (n) go(n); },
    setZoom(z) { zoom = z; },
    dbg() { return {pos: me.o.position.toArray().map(v => +v.toFixed(2)), target: target && target.toArray(), path: path.length, talking: !!talking}; },
    destroy() { alive = false; renderer.dispose(); el.innerHTML = ''; }};
}
