/* Cidade 3D low-poly do jogo de conversação. Carregado sob demanda pelo jogo.js. */
import * as THREE from './vendor/three.module.min.js';

const SKIN = ['#ffdbac', '#f1c27d', '#c68642', '#8d5524'];
const SHIRT = {camiseta: '#0a8f87', polo: '#e5484d', social: '#7fa6ff', colete: '#9fb2bb', havaiana: '#d9467a', terno: '#1d2b33'};
const HAIR = '#2b1d14';
const mats = {};
const mat = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({color: c}));
const mesh = (geo, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c); m.position.set(x, y, z); return m; };
const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (rt, rb, h, c, x, y, z, s = 12) => mesh(new THREE.CylinderGeometry(rt, rb, h, s), c, x, y, z);
const sph = (r, c, x, y, z) => mesh(new THREE.SphereGeometry(r, 14, 10), c, x, y, z);
const halfSph = (r, c, y = 0) => mesh(new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, y, 0);

/* ---------- personagem ---------- */
export function person(cfg) {
  cfg = Object.assign({skin: 1, hair: 'curto', face: 'nada', shirt: 'camiseta', hat: 'semchapeu', glasses: 'semoculos', acc: 'semitem'}, cfg || {});
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const sk = SKIN[cfg.skin] || SKIN[1], sh = SHIRT[cfg.shirt] || SHIRT.camiseta, pants = cfg.shirt === 'terno' ? '#1d2b33' : '#34495e';
  const leg = x => { const p = new THREE.Group(); p.position.set(x, 0.9, 0); p.add(box(0.22, 0.86, 0.24, pants, 0, -0.43, 0), box(0.25, 0.12, 0.34, '#3a2a1a', 0, -0.86, 0.04)); body.add(p); return p; };
  const legL = leg(-0.16), legR = leg(0.16);
  body.add(mesh(new THREE.CapsuleGeometry(0.31, 0.46, 4, 10), sh, 0, 1.34, 0));
  if (cfg.shirt === 'colete') body.add(box(0.7, 0.56, 0.5, '#ff7a1a', 0, 1.36, 0), box(0.72, 0.07, 0.52, '#e8f05a', 0, 1.26, 0));
  if (cfg.shirt === 'terno') body.add(box(0.2, 0.5, 0.06, '#ffffff', 0, 1.42, 0.29), box(0.07, 0.36, 0.07, '#e5484d', 0, 1.42, 0.32));
  if (cfg.shirt === 'polo' || cfg.shirt === 'social') body.add(box(0.36, 0.08, 0.36, '#ffffff', 0, 1.72, 0.02));
  if (cfg.shirt === 'havaiana') [[-0.15, 1.45], [0.14, 1.28], [0.05, 1.55], [-0.1, 1.2]].forEach(([x, y]) => body.add(sph(0.06, '#ffd166', x, y, 0.3)));
  const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.68, 0); p.add(box(0.17, 0.66, 0.2, sh, 0, -0.33, 0), sph(0.1, sk, 0, -0.72, 0)); body.add(p); return p; };
  const armL = arm(-0.43), armR = arm(0.43);
  const head = new THREE.Group(); head.position.y = 2.04; body.add(head);
  const hd = sph(0.32, sk); hd.scale.y = 1.05; head.add(hd, sph(0.045, '#1d2b33', -0.11, 0.03, 0.29), sph(0.045, '#1d2b33', 0.11, 0.03, 0.29), box(0.12, 0.03, 0.03, '#7a3b2e', 0, -0.12, 0.3));
  const hair = {
    curto: () => { const h = halfSph(0.34, HAIR, 0.02); h.rotation.x = -0.25; return [h]; },
    topete: () => { const h = halfSph(0.34, HAIR, 0.02); h.rotation.x = -0.25; return [h, box(0.3, 0.14, 0.2, HAIR, 0, 0.3, 0.16)]; },
    cacheado: () => [[-0.24, 0.12, 0], [0.24, 0.12, 0], [0, 0.3, 0], [-0.15, 0.26, -0.15], [0.15, 0.26, -0.15], [0, 0.2, -0.26], [-0.14, 0.27, 0.13], [0.14, 0.27, 0.13]].map(([x, y, z]) => sph(0.14, HAIR, x, y, z)),
    longo: () => { const h = halfSph(0.345, HAIR, 0.02); h.rotation.x = -0.2; return [h, box(0.62, 0.55, 0.18, HAIR, 0, -0.18, -0.2)]; },
    careca: () => []}[cfg.hair] || (() => []);
  hair().forEach(m => head.add(m));
  if (cfg.face === 'barba') { const b = mesh(new THREE.SphereGeometry(0.335, 16, 10, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.32), HAIR); head.add(b); }
  if (cfg.face === 'bigode') head.add(box(0.2, 0.05, 0.05, HAIR, 0, -0.07, 0.31));
  if (cfg.glasses === 'redondo') [-0.11, 0.11].forEach(x => { const t = mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 14), '#1d2b33', x, 0.03, 0.31); head.add(t); });
  if (cfg.glasses === 'escuro') [-0.11, 0.11].forEach(x => head.add(box(0.15, 0.09, 0.03, '#111111', x, 0.03, 0.31)));
  const hat = {
    capacete: () => [halfSph(0.37, '#ffb020', 0.05), cyl(0.44, 0.44, 0.04, '#e09400', 0, 0.06, 0, 16)],
    bone: () => [halfSph(0.35, '#3b6fe0', 0.06), box(0.3, 0.03, 0.26, '#2a52ad', 0, 0.08, 0.36)],
    panama: () => [cyl(0.25, 0.28, 0.22, '#e8d3a2', 0, 0.3, 0), cyl(0.5, 0.5, 0.03, '#e8d3a2', 0, 0.2, 0, 18), cyl(0.285, 0.285, 0.06, '#1d2b33', 0, 0.23, 0)],
    coroa: () => [cyl(0.27, 0.27, 0.16, '#ffc83d', 0, 0.36, 0), ...[0, 1, 2, 3, 4].map(i => { const c = mesh(new THREE.ConeGeometry(0.06, 0.16, 6), '#ffc83d', Math.sin(i * 1.256) * 0.24, 0.52, Math.cos(i * 1.256) * 0.24); return c; })]}[cfg.hat];
  if (hat) hat().forEach(m => head.add(m));
  const acc = {cafe: () => cyl(0.07, 0.06, 0.16, '#ffffff'), prancheta: () => box(0.26, 0.34, 0.04, '#8b5a2b'), rolo: () => { const r = cyl(0.05, 0.05, 0.6, '#3b6fe0'); r.rotation.z = Math.PI / 2; return r; }, notebook: () => box(0.34, 0.03, 0.24, '#4b5a63'), trofeu: () => mesh(new THREE.ConeGeometry(0.1, 0.22, 10), '#ffc83d')}[cfg.acc];
  if (acc) { const a = acc(); a.position.set(0, -0.78, 0.12); armR.add(a); }
  const sh2 = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.22, depthWrite: false}));
  sh2.rotation.x = -Math.PI / 2; sh2.position.y = 0.02; g.add(sh2);
  g.userData = {body, legL, legR, armL, armR, head, t: Math.random() * 9, talk: 0, hold: false, jump: 0, shake: 0};
  return g;
}
function animate(p, dt, moving) {
  const u = p.userData; u.t += dt * (moving ? 10 : 2.2);
  const s = moving ? Math.sin(u.t) * 0.7 : 0;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8; u.armL.rotation.z = 0; u.armR.rotation.z = 0;
  u.body.position.y = moving ? Math.abs(Math.sin(u.t)) * 0.07 : Math.sin(u.t) * 0.015;
  u.head.rotation.set(0, 0, 0);
  if (u.hold || u.talk > 0) { u.talk = Math.max(0, u.talk - dt); u.armR.rotation.x = -1.1 + Math.sin(u.t * 3.2) * 0.45; u.armR.rotation.z = 0.25; u.head.rotation.x = Math.sin(u.t * 4.5) * 0.09; }
  if (u.jump > 0) { u.jump = Math.max(0, u.jump - dt); const k = Math.sin((1 - u.jump / 0.7) * Math.PI); u.body.position.y += k * 0.55; u.armL.rotation.z = -2.6 * k; u.armR.rotation.z = 2.6 * k; u.armL.rotation.x = u.armR.rotation.x = 0; }
  if (u.shake > 0) { u.shake = Math.max(0, u.shake - dt); u.head.rotation.y = Math.sin(u.shake * 22) * 0.4; u.head.rotation.z = 0.12; }
}

/* ---------- texturas e rótulos ---------- */
function windows(base, win, cols, rows, lit) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  const w = 128 / cols, h = 128 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { x.fillStyle = lit && Math.random() < 0.35 ? '#ffe9a8' : win; x.fillRect(i * w + w * 0.2, j * h + h * 0.22, w * 0.6, h * 0.56); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({map: t});
}
function label(text, sub, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = 'rgba(255,250,240,.95)'; x.beginPath(); if (x.roundRect) x.roundRect(8, 8, 496, 120, 34); else x.rect(8, 8, 496, 120); x.fill();
  x.fillStyle = color || '#0a8f87'; x.beginPath(); x.moveTo(236, 126); x.lineTo(256, 152); x.lineTo(276, 126); x.fill();
  x.fillStyle = '#2b2118'; x.textAlign = 'center'; x.font = '900 46px Nunito, sans-serif'; x.fillText(text, 256, sub ? 66 : 84);
  if (sub) { x.fillStyle = '#7a6a58'; x.font = '700 32px Nunito, sans-serif'; x.fillText(sub, 256, 108); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, depthTest: false})); s.scale.set(6.4, 2, 1); s.renderOrder = 10; return s;
}
function badge(ch, bg) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = bg; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 76px Nunito, sans-serif'; x.fillText(ch, 64, 90);
  const t = new THREE.CanvasTexture(c); const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, depthTest: false})); s.scale.set(0.9, 0.9, 1); s.renderOrder = 11; return s;
}

/* ---------- prédios ---------- */
const tree = (x, z, s = 1) => { const g = new THREE.Group(); g.add(cyl(0.18 * s, 0.25 * s, 1.4 * s, '#8b5a2b', 0, 0.7 * s, 0, 6), mesh(new THREE.ConeGeometry(1.2 * s, 2.6 * s, 7), '#3fa34d', 0, 2.6 * s, 0), mesh(new THREE.ConeGeometry(0.9 * s, 2 * s, 7), '#58bd5f', 0, 3.6 * s, 0)); g.position.set(x, 0, z); return g; };
const lamp = (x, z) => { const g = new THREE.Group(); g.add(cyl(0.06, 0.08, 3.2, '#3d4a55', 0, 1.6, 0, 6), sph(0.22, '#ffe9a8', 0, 3.3, 0)); g.position.set(x, 0, z); return g; };
const table = (x, z) => { const g = new THREE.Group(); g.add(cyl(0.5, 0.5, 0.06, '#ffffff', 0, 0.75, 0, 12), cyl(0.05, 0.05, 0.75, '#3d4a55', 0, 0.37, 0, 6), box(0.4, 0.05, 0.4, '#8b5a2b', 0.8, 0.45, 0), box(0.4, 0.05, 0.4, '#8b5a2b', -0.8, 0.45, 0)); g.position.set(x, 0, z); return g; };

const B = {
  obra(g, A) {
    g.add(box(14, 0.15, 14, '#d9b98a', 0, 0.07, 0));
    for (const fl of [0, 1, 2]) { g.add(box(10, 0.3, 8, '#b8bdc1', -1, 2.6 + fl * 2.6, -1)); for (const [x, z] of [[-5.6, -4.6], [3.6, -4.6], [-5.6, 2.6], [3.6, 2.6], [-1, -4.6], [-1, 2.6]]) g.add(box(0.45, 2.6, 0.45, '#a9aeb3', x, 1.3 + fl * 2.6, z)); }
    for (let i = 0; i < 6; i++) g.add(box(0.08, 8, 0.08, '#c98a00', -6.3 + i * 0.01, 4, 3.3 - i * 1.4), box(0.08, 0.08, 1.4, '#c98a00', -6.3, 2 + (i % 3) * 2.6, 3.3 - i * 1.4));
    const crane = new THREE.Group(); crane.position.set(5, 0, -4); g.add(crane);
    crane.add(box(0.7, 14, 0.7, '#ffb020', 0, 7, 0)); const jib = new THREE.Group(); jib.position.y = 14; crane.add(jib);
    jib.add(box(12, 0.5, 0.6, '#ffb020', 3, 0, 0), box(3, 0.9, 1.2, '#9fb2bb', -3.5, -0.2, 0), box(1.2, 1, 1.2, '#3d4a55', 0, 0.7, 0), box(0.05, 4, 0.05, '#1d2b33', 7, -2, 0), box(0.9, 0.5, 0.9, '#c0582b', 7, -4.2, 0));
    A.push(t => { jib.rotation.y = Math.sin(t * 0.15) * 1.2; });
    g.add(mesh(new THREE.ConeGeometry(1.6, 1.4, 8), '#e0c27a', 4.5, 0.7, 4.5));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.add(box(0.5, 0.25, 0.9, '#c0582b', 1.5 + i * 0.55, 0.12 + j * 0.26, 5));
    const mix = new THREE.Group(); mix.position.set(-4, 0, 5.2); mix.add(cyl(0.5, 0.7, 1.1, '#e5484d', 0, 1, 0), box(1.2, 0.3, 0.6, '#3d4a55', 0, 0.3, 0)); g.add(mix);
    g.add(box(2.4, 2.2, 1.6, '#f0f0f0', -4.5, 1.1, -6), box(2.4, 0.2, 1.8, '#0a8f87', -4.5, 2.3, -6));
  },
  hotel(g) {
    const f = windows('#d8c3a5', '#3d5a80', 6, 8, true);
    g.add(mesh(new THREE.BoxGeometry(11, 15, 9), [f, f, mat('#bfa98a'), mat('#bfa98a'), f, f], 0, 7.5, 0));
    g.add(box(11.6, 0.6, 9.6, '#8a6d4e', 0, 15.2, 0), box(5, 0.25, 2.4, '#b02e2e', 0, 3.2, 5.6), box(2, 3, 0.2, '#5a3e22', 0, 1.5, 4.55));
    g.add(cyl(0.1, 0.1, 3, '#d4af37', -2.3, 1.5, 6.6, 6), cyl(0.1, 0.1, 3, '#d4af37', 2.3, 1.5, 6.6, 6));
    const s = label('HOTEL', '', '#b02e2e'); s.position.set(0, 13.4, 4.7); s.scale.set(4, 1.25, 1); g.add(s);
    g.add(tree(-5, 6.5, 0.6), tree(5, 6.5, 0.6));
  },
  restaurante(g) {
    const f = windows('#b5533c', '#2b3a4a', 5, 3, true);
    g.add(mesh(new THREE.BoxGeometry(12, 7, 9), [f, f, mat('#a24a35'), mat('#a24a35'), f, f], 0, 3.5, 0));
    for (let i = 0; i < 8; i++) g.add(box(1.5, 0.15, 2.2, i % 2 ? '#ffffff' : '#2e7d4f', -5.25 + i * 1.5, 3.3, 5.5));
    g.add(box(2, 2.8, 0.2, '#3a2a1a', 0, 1.4, 4.55), box(12.4, 0.4, 9.4, '#7a3324', 0, 7.2, 0));
    [[-4, 7], [-1.5, 8], [3.5, 7.5]].forEach(([x, z]) => g.add(table(x, z)));
    const s = label('RESTAURANT', '', '#2e7d4f'); s.position.set(0, 5.4, 4.7); s.scale.set(5, 1.55, 1); g.add(s);
  },
  escritorio(g) {
    const f = windows('#f4f1ea', '#5aa9c9', 6, 3, false);
    g.add(mesh(new THREE.BoxGeometry(12, 4, 9), [f, f, mat('#e8e4da'), mat('#e8e4da'), f, f], 0, 2, 0));
    g.add(mesh(new THREE.BoxGeometry(9, 3.4, 8), [f, f, mat('#e8e4da'), mat('#e8e4da'), f, f], 1.5, 5.7, -0.5));
    for (let i = 0; i < 10; i++) g.add(box(0.15, 3.2, 0.15, '#a0662f', -4.5 + i * 0.95, 5.7, 3.6));
    g.add(box(2, 3, 0.2, '#3d4a55', -3, 1.5, 4.55), box(12.4, 0.3, 9.4, '#c9c2b4', 0, 4.1, 0));
    const s = label('ARCHITECTURE STUDIO', '', '#0a8f87'); s.position.set(-1, 8.6, 3.5); s.scale.set(6, 1.6, 1); g.add(s);
    g.add(tree(-5.5, 6.5, 0.7), tree(5.5, 6.5, 0.7));
  },
  aeroporto(g, A) {
    const f = windows('#cfd8dc', '#6fb7e0', 10, 2, false);
    g.add(mesh(new THREE.BoxGeometry(10, 5, 22), [f, f, mat('#b0bec5'), mat('#b0bec5'), f, f], 0, 2.5, 0), box(11, 0.4, 23, '#90a4ae', 0, 5.2, 0));
    g.add(cyl(0.9, 1.1, 14, '#cfd8dc', 3, 7, -13, 10), cyl(2, 1.6, 2, '#6fb7e0', 3, 15, -13, 10), cyl(2.2, 2.2, 0.3, '#90a4ae', 3, 16.1, -13, 10));
    g.add(box(12, 0.05, 70, '#3d4a55', -10, 0.04, 0));
    for (let i = -6; i <= 6; i++) g.add(box(0.4, 0.06, 3, '#ffffff', -10, 0.06, i * 5));
    const pl = new THREE.Group(); g.add(pl);
    pl.add(mesh(new THREE.CapsuleGeometry(0.9, 7, 4, 10), '#ffffff'), box(10, 0.25, 2, '#e5484d', 0, 0, 0.4), box(3.4, 0.2, 1, '#e5484d', 0, 0, 3.8), box(0.2, 2, 1.2, '#e5484d', 0, 1.1, 4));
    pl.children.forEach(c => { if (c.geometry.type === 'CapsuleGeometry') c.rotation.x = Math.PI / 2; });
    A.push(t => { const k = (t % 24) / 24; const z = 30 - k * 80; const y = k < 0.45 ? 1.2 : 1.2 + (k - 0.45) * 60; pl.position.set(-10, y, z); pl.rotation.set(k < 0.45 ? 0 : -0.25, Math.PI, 0); pl.visible = k < 0.95; });
    const s = label('AIRPORT', '', '#3b6fe0'); s.position.set(5.3, 6.5, 0); s.scale.set(4.5, 1.4, 1); g.add(s);
  },
  torre(g) {
    const f = windows('#5d7a99', '#a8d8f0', 6, 16, true);
    g.add(mesh(new THREE.BoxGeometry(9, 34, 9), f, 0, 17, 0), box(7, 4, 7, '#4b6584', 0, 36, 0), cyl(0.15, 0.15, 6, '#9fb2bb', 0, 41, 0, 6));
    g.add(box(10, 3, 10, '#3d4a55', 0, 1.5, 0), box(3, 2.6, 0.2, '#a8d8f0', -4.9, 1.3, 0));
    g.children[g.children.length - 1].rotation.y = Math.PI / 2;
    const s = label('TOWER', '', '#4b6584'); s.position.set(-5.2, 5, 0); s.scale.set(4, 1.25, 1); g.add(s);
  }};

/* ---------- mapa ---------- */
const PLACES = [
  {id: 'obra', b: 'obra', x: -24, z: -24, r: [-34, -34, -14, -14], npc: [-13, -13]},
  {id: 'hotel', b: 'hotel', x: 24, z: -24, r: [17, -31, 31, -17], npc: [14, -14]},
  {id: 'restaurante', b: 'restaurante', x: 24, z: 24, r: [16.5, 16.5, 31.5, 31.5], npc: [14, 14]},
  {id: 'reuniao', b: 'escritorio', x: -24, z: 24, r: [-31.5, 16.5, -16.5, 31.5], npc: [-14, 14]},
  {id: 'aeroporto', b: 'aeroporto', x: -58, z: -10, r: [-63, -21, -53, 1], npc: [-48, 4.6], rot: 0},
  {id: 'apresentacao', b: 'torre', x: 56, z: -10, r: [51, -15, 61, -5], npc: [46, 4.6], rot: 0}];

export function init(el, opt) {
  const W = el.clientWidth || 360, H = el.clientHeight || 640;
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H); el.appendChild(renderer.domElement);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#bfe6f5'); scene.fog = new THREE.Fog('#bfe6f5', 70, 150);
  const cam = new THREE.PerspectiveCamera(42, W / H, 0.5, 300);
  scene.add(new THREE.HemisphereLight('#ffffff', '#6f9e57', 1.1));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.3); sun.position.set(30, 60, 25); scene.add(sun);
  const A = [];

  // chão, ruas e praça
  scene.add(box(180, 0.1, 180, '#8bcf6a', 0, -0.05, 0));
  scene.add(box(9, 0.05, 150, '#d9d2c4', 0, 0.01, 0), box(130, 0.05, 9, '#d9d2c4', 0, 0.01, 0));
  scene.add(box(6, 0.05, 150, '#5a6470', 0, 0.03, 0), box(130, 0.05, 6, '#5a6470', 0, 0.03, 0));
  for (let i = -36; i <= 36; i++) { if (Math.abs(i) > 2) { scene.add(box(0.15, 0.04, 1.2, '#f4f1ea', 0, 0.06, i * 2)); if (Math.abs(i) < 32) scene.add(box(1.2, 0.04, 0.15, '#f4f1ea', i * 2, 0.06, 0)); } }
  scene.add(cyl(9, 9, 0.08, '#e8dcc8', 0, 0.05, 0, 32));
  const fountain = new THREE.Group(); fountain.add(cyl(3, 3.2, 0.7, '#b8b0a2', 0, 0.35, 0, 20), cyl(2.6, 2.6, 0.2, '#5ab4e0', 0, 0.62, 0, 20), cyl(0.3, 0.4, 1.8, '#b8b0a2', 0, 1.2, 0, 10), cyl(1.1, 0.8, 0.3, '#b8b0a2', 0, 2.1, 0, 14));
  const jet = sph(0.45, '#8fd3f4', 0, 2.5, 0); fountain.add(jet); scene.add(fountain);
  A.push(t => { jet.scale.y = 1 + Math.sin(t * 3) * 0.25; });
  const colliders = [[-3.3, -3.3, 3.3, 3.3]];
  for (const [x, z] of [[6, 6], [-6, 6], [6, -6], [-6, -6]]) scene.add(lamp(x, z));
  for (let i = -6; i <= 6; i++) if (Math.abs(i) > 1) { scene.add(lamp(5.5, i * 10)); scene.add(lamp(i * 9, -5.5)); }

  // lugares
  const npcs = [], hits = [];
  for (const p of PLACES) {
    const g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = p.rot != null ? p.rot : Math.atan2(-p.x, -p.z);
    B[p.b](g, A); scene.add(g); colliders.push(p.r);
    const sc = opt.scenarios.find(s => s.id === p.id); if (!sc) continue;
    const n = person(sc.av); n.position.set(p.npc[0], 0, p.npc[1]); n.rotation.y = Math.atan2(-p.npc[0], -p.npc[1]); scene.add(n);
    const lb = label(sc.t, sc.nome); lb.position.set(p.npc[0], 4.1, p.npc[1]); scene.add(lb);
    const bd = badge('!', '#ffb020'); bd.position.set(p.npc[0], 3.05, p.npc[1]); scene.add(bd);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3.2, 8), new THREE.MeshBasicMaterial({visible: false})); hit.position.set(p.npc[0], 1.6, p.npc[1]); hit.userData.place = p; scene.add(hit); hits.push(hit);
    npcs.push({p, sc, n, bd, lb, home: n.rotation.y});
  }
  // árvores
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 160, z = (rnd() - 0.5) * 160; if (Math.abs(x) < 7 || Math.abs(z) < 7 || colliders.some(r => x > r[0] - 3 && x < r[2] + 3 && z > r[1] - 3 && z < r[3] + 3) || Math.hypot(x, z) < 11 || (x < -64 && x > -76)) continue; scene.add(tree(x, z, 0.8 + rnd() * 0.6)); }
  // nuvens
  const clouds = [];
  for (let i = 0; i < 7; i++) { const c = new THREE.Group(); [[0, 0, 0, 2.2], [2, 0.4, 0, 1.8], [-2, 0.2, 0.4, 1.6], [0.8, 1.1, 0, 1.5]].forEach(([x, y, z, r]) => c.add(sph(r, '#ffffff', x, y, z))); c.position.set(-80 + i * 25, 28 + (i % 3) * 4, -40 + (i * 37) % 80); scene.add(c); clouds.push(c); }
  // carros
  const cars = [];
  ['#e5484d', '#3b6fe0', '#ffb020', '#2fb344', '#7a4fd6'].forEach((col, i) => {
    const c = new THREE.Group(); c.add(box(1.7, 0.7, 3.4, col, 0, 0.6, 0), box(1.5, 0.6, 1.8, '#cfe8f5', 0, 1.2, -0.2));
    [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]].forEach(([x, z]) => { const w = cyl(0.33, 0.33, 0.25, '#1d2b33', x, 0.33, z, 10); w.rotation.z = Math.PI / 2; c.add(w); });
    scene.add(c); cars.push({c, axis: i % 2 ? 'x' : 'z', dir: i % 4 < 2 ? 1 : -1, pos: -60 + i * 27, sp: 7 + i});
  });
  // pedestres
  const walkers = [];
  const wcfg = [{skin: 0, hair: 'longo', shirt: 'havaiana'}, {skin: 2, hair: 'cacheado', shirt: 'polo'}, {skin: 3, hair: 'curto', shirt: 'social', hat: 'bone'}, {skin: 1, hair: 'topete', shirt: 'camiseta', glasses: 'escuro'}, {skin: 0, hair: 'careca', face: 'barba', shirt: 'terno'}, {skin: 2, hair: 'longo', shirt: 'social', acc: 'cafe'}];
  const lines = [{a: 'z', o: 4.3}, {a: 'z', o: -4.3}, {a: 'x', o: 4.3}, {a: 'x', o: -4.3}];
  wcfg.forEach((c, i) => { const p = person(c); scene.add(p); const L = lines[i % 4]; const w = {p, L, v: (rnd() - 0.5) * 80, to: 0}; w.to = w.v; place(w); walkers.push(w); });
  function place(w) { const [x, z] = w.L.a === 'z' ? [w.L.o, w.v] : [w.v, w.L.o]; w.p.position.set(x, 0, z); }

  // jogador
  let player = person(opt.getAv()), avKey = JSON.stringify(opt.getAv());
  player.position.set(0, 0, 13); scene.add(player);
  let target = null, pending = null, talking = null, camT = new THREE.Vector3(), camP = new THREE.Vector3(0, 30, 40);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 20), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false}));
  ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);

  function blocked(x, z) { return colliders.some(r => x > r[0] - 0.5 && x < r[2] + 0.5 && z > r[1] - 0.5 && z < r[3] + 0.5) || Math.abs(x) > 85 || Math.abs(z) > 85; }

  // toque
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY, t: Date.now()}; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || talking) return; const d = Math.hypot(e.clientX - down.x, e.clientY - down.y); if (d > 12 || Date.now() - down.t > 600) return;
    const r = renderer.domElement.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const h = ray.intersectObjects(hits)[0];
    if (h) { const p = h.object.userData.place, dx = player.position.x - p.npc[0], dz = player.position.z - p.npc[1], L = Math.hypot(dx, dz) || 1; target = new THREE.Vector3(p.npc[0] + dx / L * 1.9, 0, p.npc[1] + dz / L * 1.9); pending = npcs.find(n => n.p === p); opt.onHint && opt.onHint(null); }
    else if (ray.ray.intersectPlane(ground, hitP)) { if (blocked(hitP.x, hitP.z)) return; target = hitP.clone(); pending = null; }
    if (target) { ring.position.set(target.x, 0.06, target.z); ring.visible = true; ring.scale.setScalar(1.4); }
  });

  function startTalk(n) {
    talking = n; target = null; ring.visible = false;
    const dx = n.n.position.x - player.position.x, dz = n.n.position.z - player.position.z;
    player.rotation.y = Math.atan2(dx, dz); n.n.rotation.y = Math.atan2(-dx, -dz);
    n.bd.visible = false; n.lb.visible = false;
    opt.onTalk(n.sc);
  }

  // loop
  const clock = new THREE.Clock(); let t = 0, alive = true;
  function frame() {
    if (!alive) return; requestAnimationFrame(frame);
    if (!el.offsetParent) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05); t += dt;
    A.forEach(f => f(t));
    clouds.forEach(c => { c.position.x += dt * 1.2; if (c.position.x > 95) c.position.x = -95; });
    cars.forEach(k => { k.pos += dt * k.sp * k.dir; if (k.pos > 70) k.pos = -70; if (k.pos < -70) k.pos = 70; const lane = 1.5 * k.dir; if (k.axis === 'z') { k.c.position.set(lane, 0, k.pos); k.c.rotation.y = k.dir > 0 ? 0 : Math.PI; } else { k.c.position.set(k.pos, 0, -lane); k.c.rotation.y = k.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } });
    walkers.forEach(w => { const d = w.to - w.v; if (Math.abs(d) < 0.1) { w.to = (Math.random() - 0.5) * (w.L.a === 'z' ? 120 : 110); animate(w.p, dt, false); return; } const s = Math.sign(d) * Math.min(Math.abs(d), dt * 2.2); w.v += s; place(w); w.p.rotation.y = w.L.a === 'z' ? (s > 0 ? 0 : Math.PI) : (s > 0 ? Math.PI / 2 : -Math.PI / 2); animate(w.p, dt, true); });
    let moving = false;
    if (target && !talking) {
      const dx = target.x - player.position.x, dz = target.z - player.position.z, L = Math.hypot(dx, dz);
      if (L < 0.15) { target = null; ring.visible = false; if (pending) startTalk(pending); pending = null; }
      else { const st = Math.min(L, dt * 5.5), nx = player.position.x + dx / L * st, nz = player.position.z + dz / L * st;
        if (!blocked(nx, nz)) player.position.set(nx, 0, nz); else if (!blocked(nx, player.position.z)) player.position.x = nx; else if (!blocked(player.position.x, nz)) player.position.z = nz; else { target = null; ring.visible = false; }
        player.rotation.y = Math.atan2(dx, dz); moving = true; }
    }
    if (ring.visible) ring.scale.setScalar(Math.max(0.8, ring.scale.x - dt * 1.5));
    animate(player, dt, moving);
    npcs.forEach(n => { animate(n.n, dt, false); n.bd.position.y = 3.05 + Math.sin(t * 3) * 0.12; });
    // câmera
    if (talking) {
      const m = new THREE.Vector3().addVectors(player.position, talking.n.position).multiplyScalar(0.5);
      const side = new THREE.Vector3(talking.n.position.z - player.position.z, 0, -(talking.n.position.x - player.position.x)).normalize();
      if (side.dot(m.clone().negate()) < 0) side.negate();
      camT.lerp(m.clone().setY(-1.5), 0.08); camP.lerp(m.clone().add(side.multiplyScalar(14.5)).setY(3), 0.06);
    } else { camT.lerp(player.position.clone().setY(1), 0.1); camP.lerp(player.position.clone().add(new THREE.Vector3(6, 24, 20)), 0.07); }
    cam.position.copy(camP); cam.lookAt(camT);
    renderer.render(scene, cam);
  }
  frame();
  new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }).observe(el);

  const npcBy = id => npcs.find(n => n.sc.id === id);
  return {
    refresh() { const k = JSON.stringify(opt.getAv()); if (k === avKey) return; avKey = k; const p = person(opt.getAv()); p.position.copy(player.position); p.rotation.y = player.rotation.y; scene.remove(player); player = p; scene.add(p); },
    talk(who, on, secs) { const p = who === 'me' ? player : talking && talking.n; if (!p) return; if (secs) p.userData.talk = secs; else p.userData.hold = on; },
    react(ok) { if (!talking) return; const u = talking.n.userData; if (ok) { u.jump = 0.7; } else { u.shake = 0.8; } },
    endTalk() { if (!talking) return; talking.bd.visible = true; talking.lb.visible = true; talking.n.userData.hold = false; talking.n.rotation.y = talking.home; const dx = player.position.x - talking.n.position.x, dz = player.position.z - talking.n.position.z, L = Math.hypot(dx, dz) || 1; target = new THREE.Vector3(player.position.x + dx / L * 2.5, 0, player.position.z + dz / L * 2.5); if (blocked(target.x, target.z)) target = null; talking = null; },
    setDone(id) { const n = npcBy(id); if (!n) return; const s = badge('★', '#2fb344'); s.position.copy(n.bd.position); scene.remove(n.bd); n.bd = s; scene.add(s); },
    goTo(id) { const n = npcBy(id); if (!n) return; const p = n.p; target = new THREE.Vector3(p.npc[0] + (p.npc[0] > 0 ? -1.9 : 1.9) * 0.7, 0, p.npc[1] + (p.npc[1] > 0 ? -1.9 : 1.9) * 0.7); pending = n; },
    destroy() { alive = false; renderer.dispose(); el.innerHTML = ''; }};
}
