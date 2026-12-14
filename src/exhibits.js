import * as THREE from '../vendor/three.module.js?v=202612141024';

/* =====================================================================
   STEAM DAY 展館美術：主題展品、大螢幕海報、相片待上載卡
   ---------------------------------------------------------------------
   六間展館各有一件以幾何體砌成的主題展品，不依賴外部模型。
   ===================================================================== */

const CJK = '"Noto Sans TC","Microsoft JhengHei","PingFang TC",system-ui,sans-serif';
const TAU = Math.PI * 2;

function canvas2d(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h === undefined ? w : h;
  return c;
}

function texture(cv) {
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/* ───────────────── 幾何批次 ───────────────── */

function merge(items) {
  let total = 0;
  const prepared = [];
  for (const it of items) {
    const g = it.geo.index ? it.geo.toNonIndexed() : it.geo;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(it.x || 0, it.y || 0, it.z || 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ')),
      new THREE.Vector3(it.sx === undefined ? it.s || 1 : it.sx, it.sy === undefined ? it.s || 1 : it.sy, it.sz === undefined ? it.s || 1 : it.sz)
    );
    g.applyMatrix4(m);
    const col = new THREE.Color();
    col.set(it.color === undefined ? 0xffffff : it.color);
    prepared.push({ g, col });
    total += g.attributes.position.count;
  }

  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uvs = new Float32Array(total * 2);
  const cols = new Float32Array(total * 3);

  let o = 0;
  for (const p of prepared) {
    const n = p.g.attributes.position.count;
    pos.set(p.g.attributes.position.array, o * 3);
    nor.set(p.g.attributes.normal.array, o * 3);
    uvs.set(p.g.attributes.uv.array, o * 2);
    for (let i = 0; i < n; i++) {
      const k = (o + i) * 3;
      cols[k] = p.col.r;
      cols[k + 1] = p.col.g;
      cols[k + 2] = p.col.b;
    }
    o += n;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeBoundingSphere();
  return geo;
}

function solid(items) {
  return new THREE.Mesh(merge(items), new THREE.MeshLambertMaterial({ vertexColors: true }));
}

function glow(items) {
  return new THREE.Mesh(merge(items), new THREE.MeshBasicMaterial({ vertexColors: true }));
}

const box = (w, h, d, color, x, y, z, rx, ry, rz) => ({
  geo: new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz,
});
const cyl = (rt, rb, h, seg, color, x, y, z, rx, ry, rz) => ({
  geo: new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y, z, rx, ry, rz,
});
const sph = (r, seg, color, x, y, z) => ({
  geo: new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), color, x, y, z,
});
const tor = (r, tube, color, x, y, z, arc = TAU) => ({
  geo: new THREE.TorusGeometry(r, tube, 6, 18, arc), color, x, y, z,
});

/* ───────────────── 展館海報 ───────────────── */

const posterCache = new Map();
export function hallPoster(zone) {
  if (posterCache.has(zone.id)) return posterCache.get(zone.id);

  const W = 1600;
  const H = 900;
  const cv = canvas2d(W, H);
  const g = cv.getContext('2d');

  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fdfbf5');
  bg.addColorStop(1, zone.color + '22');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.fillStyle = zone.color;
  g.fillRect(0, 0, 400, H);

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffffff';
  g.font = '800 156px ' + CJK;
  g.fillText(zone.grade, 200, 420);

  g.font = '700 34px ' + CJK;
  g.fillStyle = 'rgba(255,255,255,.82)';
  g.fillText('2026-2027', 200, 56);

  g.textAlign = 'left';
  g.fillStyle = zone.color;
  g.font = '800 220px ' + CJK;
  g.fillText(zone.topic, 500, 300);

  g.fillStyle = '#2b2b33';
  g.font = '700 56px ' + CJK;
  g.fillText(zone.activity, 504, 500);

  g.strokeStyle = zone.color + '55';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(504, 566);
  g.lineTo(1460, 566);
  g.stroke();

  g.fillStyle = zone.color;
  g.font = '700 46px ' + CJK;
  g.fillText('活動花絮待上載', 504, 646);

  g.fillStyle = 'rgba(43,43,51,.62)';
  g.font = '500 30px ' + CJK;
  g.fillText(zone.date + '　·　' + zone.venue + '　·　組長：' + zone.teacher, 504, 782);

  g.fillStyle = 'rgba(43,43,51,.42)';
  g.font = '500 26px ' + CJK;
  g.fillText(zone.programme, 504, 828);

  const tex = texture(cv);
  posterCache.set(zone.id, tex);
  return tex;
}

/* ───────────────── 相片待上載卡 ───────────────── */

const cardCache = new Map();
export function placeholderCard(zone) {
  if (cardCache.has(zone.id)) return cardCache.get(zone.id);

  const W = 1024;
  const H = 576;
  const cv = canvas2d(W, H);
  const g = cv.getContext('2d');

  g.fillStyle = '#fbf9f3';
  g.fillRect(0, 0, W, H);

  g.strokeStyle = zone.color;
  g.lineWidth = 10;
  g.strokeRect(20, 20, W - 40, H - 40);

  /* 相機圖示 */
  const cx = W / 2;
  const cy = 218;
  g.strokeStyle = zone.color + '99';
  g.lineWidth = 7;
  roundRect(g, cx - 112, cy - 66, 224, 148, 22);
  g.stroke();
  g.beginPath();
  g.arc(cx, cy + 8, 44, 0, TAU);
  g.stroke();
  g.beginPath();
  g.arc(cx + 76, cy - 34, 8, 0, TAU);
  g.fillStyle = zone.color + '99';
  g.fill();
  g.beginPath();
  g.moveTo(cx - 58, cy - 66);
  g.lineTo(cx - 34, cy - 96);
  g.lineTo(cx + 34, cy - 96);
  g.lineTo(cx + 58, cy - 66);
  g.stroke();

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#3a3a42';
  g.font = '700 42px ' + CJK;
  g.fillText('活動花絮待上載', cx, 386);

  g.fillStyle = 'rgba(58,58,66,.5)';
  g.font = '500 27px ' + CJK;
  g.fillText(zone.grade + '　·　' + zone.topic, cx, 448);

  const tex = texture(cv);
  cardCache.set(zone.id, tex);
  return tex;
}

/* ───────────────── 展品底座 ───────────────── */

function plinth(items, tint) {
  items.push(cyl(2.05, 2.15, 0.22, 36, 0xece4d5, 0, 0.11, 0));
  items.push(cyl(1.95, 2.0, 0.04, 36, tint.clone().lerp(new THREE.Color(0xffffff), 0.55).getHex(), 0, 0.24, 0));
}

/* ───────────────── 六件主題展品 ───────────────── */

function paperExhibit(tint) {
  const S = [];
  const G = [];
  plinth(S, tint);

  /* 紙袋 */
  S.push(box(1.5, 1.75, 0.95, 0xd9b184, -0.62, 1.12, -0.12));
  S.push(box(1.58, 0.14, 1.02, 0xc79a68, -0.62, 2.02, -0.12));
  S.push(box(0.03, 1.62, 0.02, 0xb98a52, -1.34, 1.1, 0.36));
  S.push(box(0.03, 1.62, 0.02, 0xb98a52, -1.34, 1.1, -0.6));
  S.push(box(0.72, 0.5, 0.02, 0xf6efe0, -0.62, 1.25, 0.365));
  S.push(box(0.52, 0.045, 0.02, 0xc79a68, -0.62, 1.4, 0.372));
  S.push(box(0.52, 0.045, 0.02, 0xc79a68, -0.62, 1.28, 0.372));
  S.push(tor(0.31, 0.045, 0x9c6b3f, -0.62, 2.04, 0.33, Math.PI));
  S.push(tor(0.31, 0.045, 0x9c6b3f, -0.62, 2.04, -0.57, Math.PI));

  /* 紙橋與重物 */
  for (let k = 0; k < 4; k++) {
    S.push(box(0.5, 0.09, 0.62, k % 2 ? 0xf3ecdd : 0xe8dfcc, 0.82, 0.3 + k * 0.09, 0.5));
    S.push(box(0.5, 0.09, 0.62, k % 2 ? 0xf3ecdd : 0xe8dfcc, 1.58, 0.3 + k * 0.09, 0.5));
  }
  S.push(box(1.34, 0.06, 0.64, 0xfaf6ea, 1.2, 0.7, 0.5));
  S.push(box(0.3, 0.3, 0.3, 0x6b6f78, 1.2, 0.88, 0.5));
  S.push(box(0.34, 0.04, 0.34, 0x9aa0aa, 1.2, 1.04, 0.5));

  return new THREE.Group().add(solid(S));
}

function airExhibit(tint) {
  const S = [];
  const G = [];
  plinth(S, tint);

  /* 炮座 */
  S.push(box(1.0, 0.5, 0.8, 0x4a7fa6, 0, 0.49, 0));
  S.push(box(0.16, 0.5, 0.16, 0x3c6a8c, -0.4, 0.25, -0.28));
  S.push(box(0.16, 0.5, 0.16, 0x3c6a8c, 0.4, 0.25, -0.28));
  S.push(box(0.16, 0.5, 0.16, 0x3c6a8c, -0.4, 0.25, 0.28));
  S.push(box(0.16, 0.5, 0.16, 0x3c6a8c, 0.4, 0.25, 0.28));

  /* 炮身：圓筒沿 Z 軸 */
  S.push(cyl(0.46, 0.5, 1.35, 24, 0xe4edf2, 0, 1.2, 0.05, Math.PI / 2, 0, 0));
  S.push(cyl(0.5, 0.5, 0.12, 24, 0x8fb6cb, 0, 1.2, -0.62, Math.PI / 2, 0, 0));
  S.push(tor(0.49, 0.06, 0xcf6a45, 0, 1.2, 0.72));
  S.push(tor(0.47, 0.07, 0x8fb6cb, 0, 1.2, 0.55));
  S.push(box(0.5, 0.12, 0.18, 0xcf6a45, 0, 0.9, -0.4));

  /* 空氣環 */
  G.push(tor(0.44, 0.07, 0xcfe8f5, 0, 1.2, 1.15));
  G.push(tor(0.58, 0.08, 0xd9eef8, 0, 1.2, 1.65));
  G.push(tor(0.72, 0.09, 0xe6f4fb, 0, 1.2, 2.2));

  const g = new THREE.Group();
  g.add(solid(S));
  g.add(glow(G));
  return g;
}

function magnetExhibit(tint) {
  const S = [];
  const G = [];
  plinth(S, tint);

  /* 導軌與支架 */
  S.push(box(3.2, 0.18, 1.1, 0xd9dde6, 0, 0.55, 0));
  S.push(box(3.2, 0.08, 0.12, 0x9aa3b5, 0, 0.68, 0.3));
  S.push(box(3.2, 0.08, 0.12, 0x9aa3b5, 0, 0.68, -0.3));
  for (const sx of [-1, 1]) {
    S.push(box(0.22, 0.44, 0.8, 0x8f98ab, sx * 1.35, 0.3, 0));
  }
  for (const sx of [-1, 1]) {
    S.push(box(0.26, 0.18, 0.22, 0xcf6a45, sx * 0.72, 0.46, 0.12));
    S.push(box(0.26, 0.18, 0.22, 0x3f6ec4, sx * 0.72, 0.46, -0.12));
  }

  /* 列車 */
  S.push(box(1.85, 0.5, 0.78, 0xf7f9fb, 0, 1.02, 0));
  S.push(box(0.42, 0.5, 0.78, 0xe8eef4, 0.98, 1.02, 0));
  S.push(box(0.3, 0.16, 0.02, 0x2b3448, 0.55, 1.1, 0.4));
  S.push(box(1.4, 0.17, 0.02, 0x2b3448, -0.2, 1.12, 0.4));
  S.push(box(1.4, 0.17, 0.02, 0x2b3448, -0.2, 1.12, -0.4));
  S.push(box(1.9, 0.07, 0.02, 0x4a63c8, 0, 0.86, 0.4));
  S.push(box(1.9, 0.07, 0.02, 0x4a63c8, 0, 0.86, -0.4));
  S.push(box(0.5, 0.12, 0.6, 0xd9dde6, -0.2, 1.31, 0));

  G.push(box(1.72, 0.035, 0.64, 0x6fe4ff, 0, 0.755, 0));
  G.push(box(0.3, 0.02, 0.6, 0x8ff0ff, 0, 0.74, 0));

  const g = new THREE.Group();
  g.add(solid(S));
  g.add(glow(G));
  return g;
}

function iceExhibit(tint) {
  const S = [];
  plinth(S, tint);

  const ice = [
    [1.15, 1.5, 1.05, -0.7, 0.75, -0.25, 0xd7f3fb],
    [0.9, 0.8, 0.9, -0.7, 1.95, -0.25, 0xe8faff],
    [0.7, 0.55, 0.7, -0.75, 2.65, -0.2, 0xb9e6f2],
    [1.3, 0.85, 0.7, 0.75, 0.43, 0.35, 0xeafbff],
    [1.0, 0.7, 0.7, 0.8, 1.2, 0.3, 0xc5edf7],
    [0.75, 0.55, 0.75, 0.85, 1.83, 0.3, 0xdff6fc],
    [0.55, 0.5, 0.55, 0.15, 0.25, 0.7, 0xa8dcec],
  ];
  for (const [w, h, d, x, y, z, c] of ice) {
    S.push(box(w, h, d, c, x, 0.24 + y, z));
  }

  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU;
    S.push(sph(0.09 + (k % 3) * 0.025, 8, 0xffffff, Math.cos(a) * 1.5, 0.32, Math.sin(a) * 0.85 + 0.1));
  }

  return new THREE.Group().add(solid(S));
}

function spaceExhibit(tint) {
  const S = [];
  const G = [];
  plinth(S, tint);

  for (const sx of [-1, 1]) {
    S.push(box(0.12, 2.5, 0.12, 0xe8e8e2, sx * 1.18, 1.5, 0));
  }
  for (const y of [0.75, 1.35, 1.95]) {
    S.push(box(2.55, 0.08, 0.72, 0xf2f2ec, 0, y, 0));
    S.push(box(2.55, 0.05, 0.08, 0xd8d8d0, 0, y - 0.02, 0.34));
    for (let k = 0; k < 5; k++) {
      const x = -0.95 + k * 0.475;
      S.push(box(0.035, 0.22, 0.035, 0x4f8a3a, x, y + 0.14, 0));
      S.push(sph(0.13, 7, 0x5fa845, x - 0.05, y + 0.26, 0.02));
      S.push(sph(0.11, 7, 0x76c455, x + 0.06, y + 0.33, -0.03));
      S.push(sph(0.09, 6, 0x8ad46a, x, y + 0.4, 0.03));
    }
  }

  S.push(box(2.5, 0.12, 0.5, 0xb9a7e8, 0, 2.5, 0));
  G.push(box(2.3, 0.05, 0.38, 0xffb8f0, 0, 2.42, 0));
  for (const x of [-0.9, -0.3, 0.3, 0.9]) {
    G.push(box(0.06, 0.18, 0.06, 0xffd0f6, x, 2.32, 0));
  }

  const g = new THREE.Group();
  g.add(solid(S));
  g.add(glow(G));
  return g;
}

function forceExhibit(tint) {
  const S = [];
  plinth(S, tint);

  /* 底座與輪 */
  S.push(box(2.5, 0.16, 1.3, 0x8a5c38, 0, 0.3, 0));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      S.push(cyl(0.23, 0.23, 0.12, 14, 0x4b5160, sx * 0.85, 0.27, sz * 0.66, Math.PI / 2, 0, 0));
    }
  }

  /* A 形支架 */
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      S.push(box(0.13, 1.5, 0.13, 0xa9744a, sx * 0.72, 1.0, sz * 0.5, 0, 0, -sx * 0.36));
    }
  }
  S.push(box(1.9, 0.12, 0.12, 0x7d5436, 0, 1.58, 0));

  /* 投擲臂、配重與石彈 */
  S.push(box(2.3, 0.12, 0.12, 0xb07a4e, 0.1, 1.62, 0, 0, 0, -0.48));
  S.push(box(0.42, 0.34, 0.34, 0x4b5160, -0.95, 1.2, 0));
  S.push(box(0.5, 0.12, 0.5, 0x6b6f78, 0.98, 2.12, 0));
  S.push(sph(0.22, 10, 0xcf6a45, 1.02, 2.3, 0));
  S.push(box(0.6, 0.04, 0.04, 0x7d5436, 0.62, 1.84, 0.1, 0, 0, -0.48));

  return new THREE.Group().add(solid(S));
}

export function buildCenterpiece(zone, tint) {
  let piece;
  if (zone.id === 'p1') piece = paperExhibit(tint);
  else if (zone.id === 'p2') piece = airExhibit(tint);
  else if (zone.id === 'p3') piece = magnetExhibit(tint);
  else if (zone.id === 'p4') piece = iceExhibit(tint);
  else if (zone.id === 'p5') piece = spaceExhibit(tint);
  else piece = forceExhibit(tint);

  const group = new THREE.Group();
  group.add(piece);
  group.position.set(-4.8, 0, -2.0);
  return group;
}
