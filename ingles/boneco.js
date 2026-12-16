/* Boneco low-poly facetado (estilo das artes de referência), com roupas em peças e animação procedural.
   Cada articulação vira uma única malha com cores por vértice: poucas chamadas de desenho no celular. */
import * as THREE from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';

const MAT = new THREE.MeshStandardMaterial({vertexColors: true, flatShading: true, roughness: 0.82});
const CYL = (a, b, h, s = 9) => new THREE.CylinderGeometry(a, b, h, s, 1);
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const SPH = (r, w = 7, h = 5, top = false) => new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, top ? Math.PI / 2 : Math.PI);
const ICO = r => new THREE.IcosahedronGeometry(r, 0);
const dark = (c, k = 0.78) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
function P(geo, color, x = 0, y = 0, z = 0, o = {}) {
  const g = geo.clone(); if (o.s) g.scale(...o.s); if (o.rx) g.rotateX(o.rx); if (o.ry) g.rotateY(o.ry); if (o.rz) g.rotateZ(o.rz); g.translate(x, y, z);
  const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); const c = new THREE.Color(color), a = new Float32Array(n.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n;
}
function M(parts) { const m = new THREE.Mesh(mergeGeometries(parts.filter(Boolean)), MAT); m.castShadow = m.receiveShadow = true; return m; }
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// mangas: 'longa' | 'curta' | 'dobrada'
const MANGA = {camiseta: 'curta', polo: 'curta', havaiana: 'curta', colete: 'curta', social: 'dobrada', avental: 'dobrada'};
const LONGO = {parka: 1, sobretudo: 1, capa: 1};
export function makeHuman(L) {
  L = Object.assign({body: 'm', skin: '#e9b48a', hair: 'curto', hairColor: '#4a2e1e', face: null, top: 'moletom', topColor: '#e8a93a', inner: null, bottom: 'calca', pants: '#2f3e57', legwear: '#3a2a24', shoes: '#d64545', boots: false, hat: null, hatColor: null, glasses: null, acc: null}, L || {});
  const f = L.body === 'f', SH = f ? 0.36 : 0.43, HW = f ? 0.29 : 0.26, sk = L.skin, tc = L.topColor, hc = L.hairColor, top = L.top;
  const inner = L.inner || {jaqueta: '#9aa0a6', jeans: '#ece4d4', cardigan: '#efe3c8', colete_la: '#efe6d2', puffer: '#b9bcc0', parka: '#a8432c', sobretudo: '#2b2f36', capa: '#34506e', avental: '#d8d2c6'}[top] || '#ece4d4';
  const ACC = [].concat(L.acc || []), has = a => ACC.includes(a);
  const root = new THREE.Group(), body = grp(root), hips = grp(body, 0, 1.94, 0), torso = grp(hips);
  const shell = (c, ex = 0, y0 = 0.11, y1 = 1.13) => [P(CYL(SH + ex, HW + 0.08 + ex, y1 - y0), c, 0, (y0 + y1) / 2, 0, {s: [1, 1, 0.6]}), P(SPH(SH + ex, 8, 4, true), c, 0, y1 - 0.01, 0, {s: [1, 0.3, 0.6]})];
  const hem = (c, y = 0.15, ex = 0.01) => P(CYL(HW + 0.09 + ex, HW + 0.09 + ex, 0.12), c, 0, y, 0, {s: [1, 1, 0.64]});
  const opening = (c, w = 0.24, y0 = 0.16, y1 = 1.1, z = 0.27) => P(BOX(w, y1 - y0, 0.05), c, 0, (y0 + y1) / 2, z);
  const edges = (c, w = 0.24, y0 = 0.16, y1 = 1.12, z = 0.28) => [-1, 1].map(s => P(BOX(0.045, y1 - y0, 0.06), c, s * w / 2, (y0 + y1) / 2, z));
  const buttons = (c, ys, x = 0, z = 0.29) => ys.map(y => P(BOX(0.04, 0.04, 0.02), c, x, y, z));
  const hood = c => P(new THREE.TorusGeometry(0.2, 0.08, 4, 8), c, 0, 1.18, -0.15, {rx: 1.2});
  const collar = c => P(BOX(0.36, 0.07, 0.3), c, 0, 1.17, 0.04);
  const skirtCoat = (c, len = 0.72) => P(CYL(HW + 0.13, HW + 0.24, len, 8), c, 0, 0.12 - len / 2, 0, {s: [1, 1, 0.66]});
  // cintura / roupa de baixo
  const T = [P(CYL(HW + 0.05, HW + 0.07, 0.3), L.bottom === 'saia' ? L.pants : L.pants, 0, 0.05, 0, {s: [1, 1, 0.72]})];
  if (L.bottom === 'saia') T.push(P(CYL(HW + 0.07, HW + 0.27, 0.58, 10), L.pants, 0, -0.18, 0, {s: [1, 1, 0.78]}), P(CYL(HW + 0.08, HW + 0.08, 0.08, 10), dark(L.pants), 0, 0.12, 0, {s: [1, 1, 0.74]}));
  else T.push(P(CYL(HW + 0.07, HW + 0.07, 0.05), dark(L.pants, 0.55), 0, 0.16, 0, {s: [1, 1, 0.74]}));
  // roupa de cima
  const C = {
    camiseta: () => [...shell(tc), P(CYL(0.14, 0.16, 0.06), dark(tc), 0, 1.17, 0)],
    havaiana: () => [...shell(tc), collar(tc), ...[[-0.17, 0.85], [0.15, 0.6], [0.02, 0.98], [-0.1, 0.42], [0.2, 0.95]].map(([x, y]) => P(ICO(0.05), '#ffd166', x, y, 0.26))],
    polo: () => [...shell(tc), collar(dark(tc, 0.9)), ...buttons('#f4efe6', [0.95, 1.05])],
    social: () => [...shell(tc), collar(tc), opening(dark(tc, 0.93), 0.03, 0.2, 1.12, 0.265), ...buttons('#f4efe6', [0.35, 0.55, 0.75, 0.95])],
    terno: () => [...shell('#2b3440'), P(BOX(0.22, 0.6, 0.05), '#ffffff', 0, 0.88, 0.25), P(BOX(0.07, 0.42, 0.06), '#c65a3a', 0, 0.86, 0.28)],
    colete: () => [...shell('#8f9aa3'), P(CYL(SH * 0.98, HW + 0.1, 0.82), '#ff8a1f', 0, 0.68, 0, {s: [1, 1, 0.66]}), P(CYL(SH * 0.92, HW + 0.12, 0.1), '#e8f05a', 0, 0.5, 0, {s: [1.02, 1, 0.68]})],
    moletom: () => [...shell(tc, 0.01), hem(dark(tc)), hood(dark(tc, 0.9)), P(BOX(0.34, 0.2, 0.04), dark(tc, 0.92), 0, 0.36, 0.27), P(BOX(0.015, 0.26, 0.015), '#f4efe6', -0.06, 1.0, 0.29), P(BOX(0.015, 0.26, 0.015), '#f4efe6', 0.06, 1.0, 0.29)],
    suéter: () => [...shell(tc, 0.02), hem(dark(tc, 0.85), 0.16, 0.02), P(CYL(0.15, 0.17, 0.07), dark(tc, 0.85), 0, 1.17, 0), ...[-0.12, 0, 0.12].map(x => P(BOX(0.05, 0.85, 0.03), dark(tc, 1.08), x, 0.64, 0.255))],
    jaqueta: () => { const d = L.trim || '#2f3b4a'; return [...shell(tc, 0.02), opening(inner), ...edges('#b9bcc0'), P(CYL(SH + 0.025, SH + 0.025, 0.24), d, 0, 1.0, 0, {s: [1, 1, 0.62]}), hem(d, 0.14, 0.02), hood(d)]; },
    jeans: () => [...shell(tc, 0.02), opening(inner), ...edges(dark(tc, 0.85)), collar(dark(tc, 0.9)), hem(dark(tc, 0.85), 0.15, 0.02), P(BOX(0.13, 0.1, 0.03), dark(tc, 0.88), -0.18, 0.88, 0.285), P(BOX(0.13, 0.1, 0.03), dark(tc, 0.88), 0.18, 0.88, 0.285)],
    cardigan: () => [...shell(tc, 0.02, 0.0), opening(inner, 0.2, 0.05), ...edges(dark(tc, 0.85), 0.2, 0.0), ...buttons('#5a3a22', [0.15, 0.35, 0.55, 0.75], -0.1, 0.3), hem(dark(tc, 0.85), 0.04, 0.03), P(BOX(0.14, 0.12, 0.03), dark(tc, 0.9), -0.2, 0.3, 0.27), P(BOX(0.14, 0.12, 0.03), dark(tc, 0.9), 0.2, 0.3, 0.27)],
    colete_la: () => [...shell(inner), collar(inner), P(CYL(SH * 0.95, HW + 0.11, 0.82), tc, 0, 0.56, 0, {s: [1, 1, 0.64]}), P(new THREE.ConeGeometry(0.11, 0.3, 3), inner, 0, 0.92, 0.26, {rx: Math.PI}), hem(dark(tc, 0.85), 0.18, 0.02), ...buttons('#3a2a1a', [0.3, 0.45, 0.6, 0.75])],
    puffer: () => [...shell(inner), hood(inner), P(CYL(SH + 0.05, HW + 0.14, 0.95), tc, 0, 0.6, 0, {s: [1, 1, 0.66]}), ...[0.3, 0.55, 0.8].map(y => P(CYL(SH * 0.9 + 0.06, SH * 0.9 + 0.06, 0.05), dark(tc, 0.86), 0, y, 0, {s: [1, 1, 0.7]})), opening(inner, 0.12, 0.2, 1.05, 0.31), P(BOX(0.015, 0.26, 0.015), '#f4efe6', -0.05, 1.0, 0.33)],
    parka: () => [...shell(tc, 0.03), skirtCoat(tc, 0.42), opening(inner, 0.26, -0.2), ...edges(dark(tc), 0.26, -0.28), hood(dark(tc)), P(BOX(0.2, 0.16, 0.04), dark(tc), -0.2, 0.22, 0.29), P(BOX(0.2, 0.16, 0.04), dark(tc), 0.2, 0.22, 0.29)],
    sobretudo: () => [...shell(tc, 0.03), skirtCoat(tc, 0.78), P(new THREE.ConeGeometry(0.13, 0.36, 3), inner, 0, 0.98, 0.27, {rx: Math.PI}), P(BOX(0.4, 0.09, 0.3), dark(tc, 0.92), 0, 1.15, 0.05), P(CYL(HW + 0.12, HW + 0.12, 0.08), dark(tc, 0.85), 0, 0.42, 0, {s: [1, 1, 0.66]}), P(BOX(0.08, 0.07, 0.02), '#5a5048', -0.04, 0.42, 0.3), ...buttons('#5a3a22', [0.6, 0.78, 0.15], -0.08, 0.3), ...buttons('#5a3a22', [0.6, 0.78, 0.15], 0.08, 0.3)],
    capa: () => [...shell(tc, 0.03), skirtCoat(tc, 0.62), hood(tc), opening(dark(tc, 0.85), 0.03, -0.45, 1.1, 0.29), ...buttons('#3a3a3a', [-0.2, 0.1, 0.4, 0.7, 0.98], 0.04, 0.31), P(BOX(0.18, 0.17, 0.04), dark(tc, 0.92), -0.2, 0.02, 0.32), P(BOX(0.18, 0.17, 0.04), dark(tc, 0.92), 0.2, 0.02, 0.32)],
    avental: () => { const a = tc; return [...shell(inner), collar(inner), P(BOX(0.46, 1.25, 0.05), a, 0, 0.42, 0.25), P(BOX(0.26, 0.17, 0.02), dark(a, 0.85), 0, 0.82, 0.28), P(BOX(0.42, 0.18, 0.02), dark(a, 0.85), 0, 0.05, 0.28), P(CYL(HW + 0.1, HW + 0.1, 0.05), a, 0, 0.36, 0, {s: [1, 1, 0.66]}), ...[-1, 1].map(s => P(BOX(0.05, 0.45, 0.04), a, s * 0.2, 0.98, 0.25)), ...[-1, 1].map(s => P(BOX(0.05, 0.8, 0.03), a, s * 0.08, 0.72, -0.25, {rz: s * 0.5}))]; }};
  T.push(...(C[top] || C.camiseta)());
  T.push(P(CYL(0.1, 0.11, 0.22), sk, 0, 1.22, 0));
  if (has('cachecol')) { const c = L.scarf || '#4f7a3a'; T.push(P(new THREE.TorusGeometry(0.17, 0.08, 5, 9), c, 0, 1.2, 0.02, {rx: Math.PI / 2}), P(BOX(0.12, 0.5, 0.06), c, -0.1, 0.92, 0.29, {rz: 0.08}), P(BOX(0.12, 0.42, 0.06), dark(c, 0.9), 0.06, 0.95, 0.31, {rz: -0.06})); }
  if (has('fones')) T.push(P(new THREE.TorusGeometry(0.19, 0.03, 4, 10, Math.PI), '#3a3d42', 0, 1.18, -0.02, {rx: Math.PI / 2}), P(CYL(0.08, 0.08, 0.06, 8), '#2b2d31', -0.19, 1.16, 0.04, {rz: Math.PI / 2}), P(CYL(0.08, 0.08, 0.06, 8), '#2b2d31', 0.19, 1.16, 0.04, {rz: Math.PI / 2}));
  if (has('mochila')) { const c = L.bag || '#e0a83a'; T.push(P(BOX(0.5, 0.62, 0.22), c, 0, 0.72, -0.32), P(BOX(0.46, 0.26, 0.08), '#b4562f', 0, 0.55, -0.45), P(BOX(0.06, 0.7, 0.05), '#5a4632', -0.2, 0.85, 0.24), P(BOX(0.06, 0.7, 0.05), '#5a4632', 0.2, 0.85, 0.24)); }
  if (has('ecobag')) T.push(P(BOX(0.05, 0.85, 0.05), '#e4dccb', -0.27, 0.78, 0.12, {rz: -0.12}), P(BOX(0.05, 0.85, 0.05), '#e4dccb', -0.27, 0.78, -0.12, {rz: -0.12}), P(BOX(0.12, 0.5, 0.42), '#ece4d2', -(SH + 0.06), 0.08, 0, {rz: 0.05}));
  torso.add(M(T));
  // cabeça (menor: proporção de adulto)
  const head = grp(torso, 0, 1.27, 0), H = []; head.scale.setScalar(0.98);
  H.push(P(SPH(0.3, 8, 6), sk, 0, 0.3, 0, {s: [0.9, 1.14, 1]}), P(BOX(0.26, 0.14, 0.12), sk, 0, 0.13, 0.17, {s: [f ? 0.9 : 1, 1, 1]}), P(new THREE.ConeGeometry(0.05, 0.12, 4), dark(sk, 0.9), 0, 0.27, 0.3, {rx: Math.PI / 2}),
    P(BOX(0.07, 0.05, 0.03), '#f4efe6', -0.1, 0.355, 0.262), P(BOX(0.07, 0.05, 0.03), '#f4efe6', 0.1, 0.355, 0.262), P(BOX(0.04, 0.05, 0.03), '#2b2118', -0.1, 0.355, 0.272), P(BOX(0.04, 0.05, 0.03), '#2b2118', 0.1, 0.355, 0.272),
    P(BOX(0.1, 0.025, 0.03), dark(hc, 0.9), -0.1, 0.43, 0.27, {rz: 0.08}), P(BOX(0.1, 0.025, 0.03), dark(hc, 0.9), 0.1, 0.43, 0.27, {rz: -0.08}), P(BOX(0.09, 0.02, 0.02), f ? '#b4544a' : '#a86450', 0, 0.17, 0.285), P(BOX(0.05, 0.1, 0.07), sk, -0.27, 0.3, 0), P(BOX(0.05, 0.1, 0.07), sk, 0.27, 0.3, 0));
  const cap = (y = 0.36, sy = 0.85) => P(SPH(0.32, 8, 4, true), hc, 0, y, -0.02, {s: [1, sy, 1.06]});
  const spikes = list => list.map(([x, y, z, rx, rz, r = 0.1, h = 0.26]) => P(new THREE.ConeGeometry(r, h, 4), hc, x, y, z, {rx, rz}));
  const sides = (y = 0.33) => [P(BOX(0.05, 0.14, 0.08), hc, -0.27, y, 0.05), P(BOX(0.05, 0.14, 0.08), hc, 0.27, y, 0.05)];
  const hair = {
    curto: () => [cap(), ...spikes([[-0.12, 0.64, 0.1, -0.5, 0.3], [0.05, 0.67, 0.12, -0.6, -0.2], [0.16, 0.62, 0.02, -0.3, -0.6], [-0.16, 0.6, -0.08, 0.2, 0.6], [0.02, 0.64, -0.12, 0.5, 0]]), ...sides()],
    baguncado: () => [cap(0.37, 0.95), ...spikes([[-0.14, 0.66, 0.14, -0.9, 0.4, 0.11, 0.32], [0.04, 0.7, 0.16, -1.0, -0.1, 0.12, 0.34], [0.18, 0.64, 0.08, -0.6, -0.7, 0.1, 0.3], [-0.2, 0.62, -0.06, 0.1, 0.9], [0.2, 0.6, -0.1, 0.3, -0.9], [0, 0.72, -0.1, 0.6, 0, 0.12, 0.3], [-0.08, 0.5, 0.27, -1.9, 0.3, 0.07, 0.2], [0.1, 0.5, 0.27, -1.9, -0.4, 0.07, 0.2]]), ...sides(0.31)],
    topete: () => [cap(), P(new THREE.ConeGeometry(0.16, 0.36, 5), hc, 0, 0.66, 0.16, {rx: 0.9}), ...sides()],
    bob: () => [cap(0.37, 0.92), P(BOX(0.11, 0.46, 0.42), hc, -0.28, 0.27, -0.02), P(BOX(0.11, 0.46, 0.42), hc, 0.28, 0.27, -0.02), P(BOX(0.56, 0.48, 0.13), hc, 0, 0.29, -0.24), P(BOX(0.46, 0.11, 0.1), hc, 0, 0.53, 0.25, {rz: 0.06}), ...spikes([[-0.29, 0.04, 0.05, Math.PI, 0.2, 0.07, 0.16], [0.29, 0.04, 0.05, Math.PI, -0.2, 0.07, 0.16]])],
    coque: () => [cap(0.37, 0.9), P(ICO(0.16), hc, 0, 0.72, -0.08, {s: [1, 0.85, 1]}), P(BOX(0.06, 0.32, 0.08), hc, -0.27, 0.26, 0.08, {rz: 0.1}), P(BOX(0.06, 0.32, 0.08), hc, 0.27, 0.26, 0.08, {rz: -0.1}), P(BOX(0.36, 0.09, 0.09), hc, -0.04, 0.55, 0.25, {rz: 0.25})],
    longo: () => [cap(0.36, 0.9), P(BOX(0.1, 0.62, 0.42), hc, -0.28, 0.16, -0.02), P(BOX(0.1, 0.62, 0.42), hc, 0.28, 0.16, -0.02), P(BOX(0.56, 0.72, 0.12), hc, 0, 0.14, -0.24), P(BOX(0.5, 0.1, 0.1), hc, 0, 0.55, 0.24, {rz: 0.1})],
    cacheado: () => [[-0.26, 0.42, 0], [0.26, 0.42, 0], [0, 0.66, 0], [-0.18, 0.6, -0.16], [0.18, 0.6, -0.16], [0, 0.5, -0.28], [-0.15, 0.62, 0.14], [0.15, 0.62, 0.14], [-0.28, 0.18, -0.08], [0.28, 0.18, -0.08], [0, 0.22, -0.3], [-0.2, 0.25, -0.24], [0.2, 0.25, -0.24]].map(([x, y, z]) => P(ICO(0.15), hc, x, y, z)),
    careca: () => sides(0.3)}[L.hair] || (() => []);
  const covered = L.hat && L.hat !== 'panama' && L.hat !== 'coroa';
  if (!covered) H.push(...hair()); else if (['longo', 'bob', 'cacheado'].includes(L.hair)) H.push(...hair().slice(1, 5)); else H.push(...sides(0.3));
  if (L.face === 'barba') H.push(P(SPH(0.29, 7, 4), hc, 0, 0.16, 0.04, {s: [0.95, 0.55, 0.98]}), P(BOX(0.18, 0.05, 0.04), hc, 0, 0.21, 0.29));
  if (L.face === 'barbinha') H.push(P(BOX(0.2, 0.1, 0.06), dark(hc, 1.05), 0, 0.09, 0.24));
  if (L.face === 'bigode') H.push(P(BOX(0.18, 0.045, 0.04), hc, 0, 0.21, 0.29));
  const gl = L.glasses;
  if (gl === 'redondo') H.push(...[-0.1, 0.1].map(x => P(new THREE.TorusGeometry(0.072, 0.014, 4, 10), '#3a2a1e', x, 0.355, 0.29)), P(BOX(0.06, 0.014, 0.014), '#3a2a1e', 0, 0.365, 0.29));
  if (gl === 'quadrado') H.push(...[-0.1, 0.1].flatMap(x => [P(BOX(0.15, 0.02, 0.02), '#1e1e1e', x, 0.4, 0.29), P(BOX(0.15, 0.02, 0.02), '#1e1e1e', x, 0.31, 0.29), P(BOX(0.02, 0.1, 0.02), '#1e1e1e', x - 0.07, 0.355, 0.29), P(BOX(0.02, 0.1, 0.02), '#1e1e1e', x + 0.07, 0.355, 0.29)]));
  if (gl === 'escuro') H.push(...[-0.1, 0.1].map(x => P(BOX(0.15, 0.09, 0.03), '#141414', x, 0.36, 0.29)));
  const hat = {
    gorro: () => { const c = L.hatColor || '#4f6b3a'; return [P(SPH(0.345, 8, 4, true), c, 0, 0.42, 0, {s: [1, 1.15, 1.04]}), P(CYL(0.352, 0.352, 0.14, 9), dark(c, 0.88), 0, 0.44, 0)]; },
    boina: () => { const c = L.hatColor || '#6b6a66'; return [P(SPH(0.35, 8, 3, true), c, 0, 0.5, -0.02, {s: [1.04, 0.55, 1.12]}), P(BOX(0.42, 0.04, 0.16), dark(c, 0.85), 0, 0.5, 0.31, {rx: 0.15})]; },
    capacete: () => [P(SPH(0.37, 8, 4, true), '#ffb020', 0, 0.42, 0), P(CYL(0.44, 0.44, 0.04, 10), '#e09400', 0, 0.43, 0), P(BOX(0.06, 0.1, 0.5), '#e09400', 0, 0.75, 0)],
    bone: () => { const c = L.hatColor || '#2f4a6b'; return [P(SPH(0.34, 8, 4, true), c, 0, 0.42, 0), P(BOX(0.3, 0.04, 0.24), dark(c, 0.8), 0, 0.44, 0.34)]; },
    panama: () => [P(CYL(0.24, 0.27, 0.22), '#e8d3a2', 0, 0.7, 0), P(CYL(0.48, 0.48, 0.04, 10), '#e8d3a2', 0, 0.58, 0), P(CYL(0.275, 0.275, 0.06), '#2b2118', 0, 0.62, 0)],
    coroa: () => [P(CYL(0.27, 0.27, 0.16, 8), '#ffc83d', 0, 0.72, 0), ...[0, 1, 2, 3, 4].map(q => P(new THREE.ConeGeometry(0.06, 0.16, 4), '#ffc83d', Math.sin(q * 1.256) * 0.24, 0.87, Math.cos(q * 1.256) * 0.24))]}[L.hat];
  if (hat) H.push(...hat());
  head.add(M(H));
  // braços
  const sleeve = {colete: '#8f9aa3', terno: '#2b3440', colete_la: inner, puffer: inner, avental: inner}[top] || tc, manga = MANGA[top] || 'longa';
  const cuff = {moletom: dark(tc), suéter: dark(tc, 0.85), cardigan: dark(tc, 0.85), jaqueta: L.trim || '#2f3b4a', jeans: dark(tc, 0.85), puffer: dark(inner)}[top];
  const arm = side => {
    const a = grp(torso, side * (SH + 0.03), 1.08, 0), fo = grp(a, 0, -0.6, 0), thick = LONGO[top] || top === 'suéter' ? 0.015 : 0;
    a.add(M([P(CYL(0.125 + thick, 0.105 + thick, 0.6), sleeve, 0, -0.3, 0), manga === 'curta' ? P(CYL(0.095, 0.09, 0.3), sk, 0, -0.45, 0) : null, manga === 'curta' ? P(CYL(0.13, 0.13, 0.06), dark(sleeve, 0.9), 0, -0.3, 0) : null, P(SPH(0.13 + thick, 7, 4), sleeve, 0, -0.02, 0)]));
    const F = manga === 'longa' ? [P(CYL(0.1 + thick, 0.085 + thick, 0.52), sleeve, 0, -0.26, 0), cuff ? P(CYL(0.085 + thick, 0.085 + thick, 0.08), cuff, 0, -0.5, 0) : null]
      : manga === 'dobrada' ? [P(CYL(0.125, 0.125, 0.12), dark(sleeve, 0.94), 0, -0.04, 0), P(CYL(0.085, 0.075, 0.5), sk, 0, -0.28, 0)] : [P(CYL(0.09, 0.075, 0.52), sk, 0, -0.26, 0)];
    F.push(P(BOX(0.11, 0.17, 0.08), sk, 0, -0.6, 0.01), P(BOX(0.04, 0.1, 0.06), sk, 0, -0.56, 0.06));
    const hand = {cafe: () => [P(CYL(0.075, 0.06, 0.22), '#f4efe6', 0, -0.62, 0.12), P(CYL(0.078, 0.07, 0.08), '#a0663a', 0, -0.63, 0.12), P(CYL(0.08, 0.08, 0.03), '#3a2a1a', 0, -0.5, 0.12)], prancheta: () => [P(BOX(0.34, 0.45, 0.04), '#8b5a2b', 0, -0.6, 0.12), P(BOX(0.28, 0.36, 0.01), '#ffffff', 0, -0.6, 0.145)], rolo: () => [P(CYL(0.06, 0.06, 0.8), '#7fa6ff', 0, -0.62, 0.1, {rz: Math.PI / 2})], notebook: () => [P(BOX(0.46, 0.035, 0.32), '#4b5a63', 0, -0.68, 0.14)], trofeu: () => [P(new THREE.ConeGeometry(0.13, 0.26, 6), '#ffc83d', 0, -0.52, 0.12, {rx: Math.PI}), P(CYL(0.03, 0.03, 0.12), '#ffc83d', 0, -0.7, 0.12)],
      skate: () => [P(BOX(0.22, 0.95, 0.04), '#2b2d31', 0, -0.95, 0.12), P(BOX(0.22, 0.95, 0.01), '#c65a3a', 0, -0.95, 0.145), ...[-1.3, -0.6].map(y => P(CYL(0.04, 0.04, 0.2, 6), '#e8e2d4', 0, y, 0.18, {rz: Math.PI / 2}))]};
    if (side > 0) ACC.forEach(k => hand[k] && F.push(...hand[k]()));
    fo.add(M(F)); return [a, fo];
  };
  const [armL, foreL] = arm(-1), [armR, foreR] = arm(1);
  // pernas
  const short = L.bottom === 'bermuda', saia = L.bottom === 'saia', thighC = saia ? L.legwear : L.pants, shinC = saia ? L.legwear : short ? sk : L.pants, boot = L.boots;
  const leg = side => { const l = grp(hips, side * 0.16, 0, 0), sh = grp(l, 0, -0.95, 0);
    l.add(M([P(CYL(saia ? 0.15 : 0.175, saia ? 0.12 : 0.14, 0.96), thighC, 0, -0.47, 0), short ? P(CYL(0.15, 0.15, 0.08), dark(L.pants, 1.15), 0, -0.88, 0) : null]));
    const S = [P(CYL(short ? 0.1 : saia ? 0.115 : 0.14, short ? 0.085 : saia ? 0.09 : 0.125, 0.8), shinC, 0, -0.4, 0)];
    if (!saia && !short && !boot) S.push(P(CYL(0.15, 0.15, 0.1), dark(L.pants, 1.2), 0, -0.72, 0));
    if (short) S.push(P(CYL(0.095, 0.095, 0.16), '#f4efe6', 0, -0.72, 0));
    if (boot) S.push(P(CYL(0.13, 0.14, 0.26), L.shoes, 0, -0.73, 0), P(BOX(0.24, 0.16, 0.42), L.shoes, 0, -0.85, 0.08), P(BOX(0.26, 0.06, 0.44), '#3a2e26', 0, -0.94, 0.08));
    else S.push(P(BOX(0.24, 0.15, 0.42), L.shoes, 0, -0.85, 0.08), P(BOX(0.25, 0.06, 0.44), '#f4efe6', 0, -0.94, 0.08), P(BOX(0.12, 0.02, 0.2), '#f4efe6', 0, -0.77, 0.15));
    sh.add(M(S)); return [l, sh]; };
  const [legL, shinL] = leg(-1), [legR, shinR] = leg(1);
  // sombra
  const sd = new THREE.Mesh(new THREE.CircleGeometry(0.8, 18), new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.18, depthWrite: false})); sd.rotation.x = -Math.PI / 2; sd.position.y = 0.03; root.add(sd);

  // animação procedural com transição suave
  const K = ['hy', 'lean', 'tw', 'lL', 'lR', 'kL', 'kR', 'aLx', 'aLz', 'aRx', 'aRz', 'eL', 'eR', 'hx', 'hy2', 'hz'], cur = {}; K.forEach(k => cur[k] = 0);
  const ONE = {Cheer: 1.3, Hit_A: 0.9, Jump_Full_Short: 0.8};
  const ch = {o: root, base: 'Idle', state: 'Idle', one: null, cur: null, t: Math.random() * 9,
    play(n) { if (ONE[n]) this.one = {n, t: 0}; else this.state = n; },
    update(dt) {
      this.t += dt; const t = this.t, s = this.state, g = {}; K.forEach(k => g[k] = 0);
      g.aLz = -0.1; g.aRz = 0.1; g.eL = g.eR = 0.18; g.hy = Math.sin(t * 1.8) * 0.012; g.hy2 = Math.sin(t * 0.3) * 0.25 * (Math.sin(t * 0.11) > 0.6 ? 1 : 0);
      if (s === 'Walking_A' || s === 'Running_A') { const r = s === 'Running_A', p = t * (r ? 11 : 7), A = r ? 0.85 : 0.55;
        g.lL = Math.sin(p) * A; g.lR = -Math.sin(p) * A; g.kL = Math.max(0, -Math.sin(p + 0.7)) * (r ? 1.5 : 0.9); g.kR = Math.max(0, Math.sin(p + 0.7)) * (r ? 1.5 : 0.9);
        g.aLx = -Math.sin(p) * (r ? 0.9 : 0.5); g.aRx = Math.sin(p) * (r ? 0.9 : 0.5); g.eL = g.eR = r ? 1.3 : 0.35; g.hy = Math.abs(Math.sin(p)) * (r ? 0.12 : 0.06); g.tw = Math.sin(p) * 0.08; g.lean = r ? 0.18 : 0.04; g.hy2 = 0; }
      if (s === 'Interact') { g.aRx = -0.85 + Math.sin(t * 3.1) * 0.25; g.aRz = 0.2; g.eR = 1.0 + Math.sin(t * 3.1) * 0.2; g.hx = Math.sin(t * 4.2) * 0.07; g.aLx = -0.15; g.eL = 0.4; g.hy2 = 0; }
      if (s === 'Sit_Chair_Idle') { g.hy = -0.85; g.lL = g.lR = -1.5; g.kL = g.kR = 1.5; g.aLx = g.aRx = -0.4; g.eL = g.eR = 0.8; }
      if (this.one) { const o = this.one; o.t += dt; const d = ONE[o.n], k = Math.sin(Math.min(1, o.t / d) * Math.PI);
        if (o.n === 'Cheer') { g.aLz = -2.6 * k; g.aRz = 2.6 * k; g.aLx = g.aRx = 0; g.eL = g.eR = 0.2; g.hy += Math.abs(Math.sin(o.t * 7)) * 0.5 * k; g.hx = -0.2 * k; }
        if (o.n === 'Hit_A') { g.hy2 = Math.sin(o.t * 22) * 0.35 * k; g.lean = -0.12 * k; g.aLz = -0.45 * k; g.aRz = 0.45 * k; g.eL = g.eR = 1.2 * k; g.hz = 0.12 * k; }
        if (o.n === 'Jump_Full_Short') { g.hy += k * 0.6; g.aLz = -2.2 * k; g.aRz = 2.2 * k; g.kL = g.kR = 0.6 * k; }
        if (o.t >= d) this.one = null; }
      const r = Math.min(1, dt * 12); K.forEach(k => cur[k] += (g[k] - cur[k]) * r);
      hips.position.y = 1.94 + cur.hy; torso.rotation.set(cur.lean, cur.tw, 0); legL.rotation.x = cur.lL; legR.rotation.x = cur.lR; shinL.rotation.x = cur.kL; shinR.rotation.x = cur.kR;
      armL.rotation.set(cur.aLx, 0, cur.aLz); armR.rotation.set(cur.aRx, 0, cur.aRz); foreL.rotation.x = -cur.eL; foreR.rotation.x = -cur.eR; head.rotation.set(cur.hx, cur.hy2, cur.hz);
    }};
  ch.mixer = {update: dt => ch.update(dt)}; ch.update(0.016); return ch;
}
