import * as THREE from '../vendor/three.module.js?v=202612141024';
import { logoMaterial } from './logo.js?v=202612141024';

/* ───────────────────────── 配色 ─────────────────────────
   校服：淺藍短袖襯衫、中央紅白藍直條、海軍藍短褲／百褶裙、
   白襪、黑鞋。
   運動服：白色綠袖 Polo、綠色 V 領、海軍藍短褲、白襪、白鞋。
   所有顏色最後都寫進頂點色，同一個動畫節點只需一個 mesh。 */
const C = {
  blue: 0x9ed3e2,
  blueShade: 0x83bccd,
  blueDeep: 0x6aa7bb,
  navy: 0x203f8c,
  navyDeep: 0x182e69,
  white: 0xf7f7f2,
  red: 0xbf4a3e,
  sock: 0xf7f7f1,
  shoe: 0x23232b,
  sole: 0xe9e6dc,
  sports: 0xfbfbf6,
  green: 0x7fc24a,
  greenDeep: 0x5da436,
  hairBrown: 0x5a3a22,
  hairDark: 0x2b2119,
  mouth: 0xd8737c,
  ink: 0x2a2233,
  brow: 0x4a3322,
  clip: 0xd9534f,
};

const SKIN = [0xf3d3b5, 0xf7dcc4, 0xebc5a4];
const HEIGHT = [1.0, 1.04, 0.96];

const BODY_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

/* ─────────────────── 幾何合併（不用 addons） ─────────────────── */
const _m4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _pos = new THREE.Vector3();
const _one = new THREE.Vector3(1, 1, 1);
const _col = new THREE.Color();

function addGeo(list, geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  _euler.set(rx, ry, rz);
  _m4.compose(_pos.set(x, y, z), _quat.setFromEuler(_euler), _one);
  g.applyMatrix4(_m4);
  list.push({ g, color });
}

function addBox(list, w, h, d, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  addGeo(list, new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz);
}

function mergeBlocks(list) {
  let total = 0;
  for (const it of list) total += it.g.attributes.position.count;

  const position = new Float32Array(total * 3);
  const normal = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const color = new Float32Array(total * 3);

  let o = 0;
  for (const it of list) {
    const attr = it.g.attributes;
    const count = attr.position.count;
    position.set(attr.position.array, o * 3);
    normal.set(attr.normal.array, o * 3);
    if (attr.uv) uv.set(attr.uv.array, o * 2);

    _col.set(it.color);
    for (let i = 0; i < count; i++) {
      const k = (o + i) * 3;
      color[k] = _col.r;
      color[k + 1] = _col.g;
      color[k + 2] = _col.b;
    }
    o += count;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
  geo.computeBoundingSphere();
  return geo;
}

function meshOf(list) {
  return new THREE.Mesh(mergeBlocks(list), BODY_MAT);
}

/**
 * 低多邊形小人（模型面向 +Z）。
 *
 * opts.outfit  'uniform'（校服）或 'sports'（運動服）
 * opts.hair    髮色
 * opts.variant 0 / 1 / 2，決定髮型、膚色深淺、身高 ±4%
 * opts.skin    直接指定膚色（優先於 variant）
 * opts.height  直接指定身高倍率
 */
export function buildCharacter(gender = 'boy', opts = {}) {
  const girl = gender === 'girl';
  const sports = opts.outfit === 'sports';
  const variant = opts.variant === 1 || opts.variant === 2 ? opts.variant : 0;

  const skinHex = opts.skin != null ? opts.skin : SKIN[variant];
  const skin = new THREE.Color(skinHex);
  const skinNose = skin.clone().multiplyScalar(0.93);
  const hair = opts.hair != null ? opts.hair : girl ? C.hairBrown : C.hairDark;
  const brow = new THREE.Color(hair).multiplyScalar(0.82);
  const height = opts.height != null ? opts.height : HEIGHT[variant];

  const shirt = sports ? C.sports : C.blue;
  const shade = sports ? C.green : C.blueShade;

  const root = new THREE.Group();
  root.scale.setScalar(height);
  const bob = new THREE.Group();
  root.add(bob);

  /* ─────────── 腿與鞋 ─────────── */
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.115, 0.62, 0);
    const L = [];

    if (girl && !sports) {
      addBox(L, 0.16, 0.3, 0.17, skin, 0, -0.15, 0); // 裙內大腿
      addBox(L, 0.155, 0.2, 0.165, skin, 0, -0.36, 0); // 小腿
      addBox(L, 0.165, 0.2, 0.175, C.sock, 0, -0.44, 0); // 白襪
      addBox(L, 0.17, 0.026, 0.18, C.white, 0, -0.345, 0); // 襪頭
    } else {
      addBox(L, 0.19, 0.26, 0.2, C.navy, 0, -0.13, 0); // 短褲褲管
      if (sports) {
        addBox(L, 0.014, 0.22, 0.04, C.white, sx * 0.098, -0.13, 0.055);
        addBox(L, 0.014, 0.22, 0.04, C.red, sx * 0.098, -0.13, 0.075);
      }
      addBox(L, 0.132, 0.2, 0.148, skin, 0, -0.34, 0); // 小腿
      addBox(L, 0.155, 0.155, 0.165, C.sock, 0, -0.455, 0); // 白襪
      addBox(L, 0.16, 0.024, 0.17, C.white, 0, -0.385, 0); // 襪頭
    }

    if (sports) {
      addBox(L, 0.205, 0.09, 0.3, C.sports, 0, -0.56, 0.045);
      addBox(L, 0.215, 0.04, 0.31, 0xc9c9c2, 0, -0.6, 0.045);
      addBox(L, 0.19, 0.045, 0.06, 0xdadad2, 0, -0.565, 0.18);
      addBox(L, 0.012, 0.035, 0.16, C.green, sx * 0.098, -0.56, 0.02);
    } else {
      addBox(L, 0.2, 0.09, 0.29, C.shoe, 0, -0.56, 0.045);
      addBox(L, 0.212, 0.045, 0.305, C.sole, 0, -0.6, 0.045);
      addBox(L, 0.185, 0.05, 0.055, 0x3a3a46, 0, -0.565, 0.178);
    }

    hip.add(meshOf(L));
    bob.add(hip);
    legs.push(hip);
  }

  /* ─────────── 軀幹 ─────────── */
  const T = [];

  if (girl && !sports) {
    /* 連身裙：襯衫 + 海軍藍百褶裙 */
    addBox(T, 0.48, 0.5, 0.3, shirt, 0, 0.94, 0);
    addBox(T, 0.52, 0.18, 0.34, C.navy, 0, 0.79, 0);
    addBox(T, 0.6, 0.18, 0.39, C.navy, 0, 0.64, 0);
    addBox(T, 0.62, 0.05, 0.405, C.navyDeep, 0, 0.555, 0);
    addBox(T, 0.5, 0.055, 0.32, C.navyDeep, 0, 0.865, 0);

    for (const px of [-0.2, -0.1, 0, 0.1, 0.2]) addBox(T, 0.012, 0.17, 0.008, 0x2c4f9e, px, 0.64, 0.199);
    for (const px of [-0.2, -0.1, 0, 0.1, 0.2]) addBox(T, 0.012, 0.17, 0.008, 0x2c4f9e, px, 0.64, -0.199);

    /* 領口與翻領 */
    addBox(T, 0.24, 0.05, 0.215, C.blueShade, 0, 1.17, 0);
    addBox(T, 0.088, 0.09, 0.02, C.blueShade, -0.057, 1.125, 0.153, -0.2, 0, 0.42);
    addBox(T, 0.088, 0.09, 0.02, C.blueShade, 0.057, 1.125, 0.153, -0.2, 0, -0.42);
  } else if (!sports) {
    /* 男生校服：襯衫 + 海軍藍短褲 */
    addBox(T, 0.52, 0.56, 0.3, shirt, 0, 0.9, 0);
    addBox(T, 0.53, 0.16, 0.31, C.navy, 0, 0.635, 0);
    addBox(T, 0.34, 0.19, 0.28, C.navy, 0, 0.58, 0);

    addBox(T, 0.24, 0.05, 0.215, C.blueShade, 0, 1.17, 0);
    addBox(T, 0.088, 0.09, 0.02, C.blueShade, -0.057, 1.125, 0.153, -0.2, 0, 0.42);
    addBox(T, 0.088, 0.09, 0.02, C.blueShade, 0.057, 1.125, 0.153, -0.2, 0, -0.42);
  } else {
    /* 運動服：白色 Polo、綠色肩袖與 V 領、海軍藍短褲 */
    addBox(T, 0.52, 0.56, 0.3, C.sports, 0, 0.9, 0);
    addBox(T, 0.53, 0.16, 0.31, C.navy, 0, 0.635, 0);
    addBox(T, 0.34, 0.19, 0.28, C.navy, 0, 0.58, 0);

    addBox(T, 0.19, 0.12, 0.315, C.green, -0.17, 1.13, 0);
    addBox(T, 0.19, 0.12, 0.315, C.green, 0.17, 1.13, 0);
    addBox(T, 0.02, 0.42, 0.31, C.green, -0.255, 0.93, 0);
    addBox(T, 0.02, 0.42, 0.31, C.green, 0.255, 0.93, 0);

    addBox(T, 0.24, 0.045, 0.22, C.green, 0, 1.175, 0);
    addBox(T, 0.07, 0.12, 0.024, C.green, -0.03, 1.115, 0.152, 0, 0, 0.55);
    addBox(T, 0.07, 0.12, 0.024, C.green, 0.03, 1.115, 0.152, 0, 0, -0.55);
    addBox(T, 0.024, 0.1, 0.018, C.white, -0.014, 1.12, 0.158, 0, 0, 0.55);
    addBox(T, 0.024, 0.1, 0.018, C.white, 0.014, 1.12, 0.158, 0, 0, -0.55);
  }

  /* 校服的中央直條：紅、白、藍 */
  if (!sports) {
    const stripes = [C.navy, C.white, C.red, C.white, C.navy];
    stripes.forEach((col, i) => {
      addBox(T, 0.018, 0.34, 0.008, col, -0.036 + i * 0.018, 0.98, 0.1545);
    });
  }

  bob.add(meshOf(T));

  /* 運動服胸前的校徽 */
  if (sports) {
    const crest = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.115), logoMaterial());
    crest.position.set(0.135, 0.985, 0.1548);
    bob.add(crest);
  }

  /* ─────────── 手臂 ─────────── */
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sx * 0.3, 1.13, 0);
    const A = [];
    addBox(A, 0.155, 0.19, 0.185, shirt, 0, -0.045, 0);
    addBox(A, 0.161, 0.028, 0.191, shade, 0, -0.132, 0);
    addBox(A, 0.13, 0.12, 0.145, skin, 0, -0.175, 0);
    shoulder.add(meshOf(A));

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    const B = [];
    addBox(B, 0.12, 0.22, 0.135, skin, 0, -0.1, 0);
    addBox(B, 0.125, 0.095, 0.14, skin, 0, -0.245, 0.005);
    elbow.add(meshOf(B));

    shoulder.add(elbow);
    bob.add(shoulder);
    arms.push({ shoulder, elbow, sx });
  }

  /* ─────────── 頭 ─────────── */
  const head = new THREE.Group();
  head.position.set(0, 1.2, 0);
  const H = [];

  addBox(H, 0.4, 0.4, 0.4, skin, 0, 0.215, 0);
  addBox(H, 0.15, 0.09, 0.15, skin, 0, -0.015, 0);
  addBox(H, 0.05, 0.085, 0.085, skin, -0.215, 0.205, 0);
  addBox(H, 0.05, 0.085, 0.085, skin, 0.215, 0.205, 0);

  for (const sx of [-1, 1]) {
    addBox(H, 0.06, 0.075, 0.018, C.ink, sx * 0.083, 0.215, 0.202);
    addBox(H, 0.017, 0.02, 0.012, C.white, sx * 0.083 - 0.012, 0.232, 0.209);
    addBox(H, 0.072, 0.019, 0.016, brow, sx * 0.083, 0.288, 0.202, 0, 0, sx * 0.09);
  }

  addBox(H, 0.03, 0.035, 0.022, skinNose, 0, 0.163, 0.203);
  addBox(H, 0.05, 0.019, 0.016, C.mouth, 0, 0.115, 0.203);
  addBox(H, 0.02, 0.017, 0.016, C.mouth, -0.028, 0.121, 0.203);
  addBox(H, 0.02, 0.017, 0.016, C.mouth, 0.028, 0.121, 0.203);

  if (girl) {
    buildGirlHair(H, hair, variant);
  } else {
    buildBoyHair(H, hair, variant);
  }

  head.add(meshOf(H));
  bob.add(head);

  /* ─────────── 動作 ─────────── */
  const phase = { v: 0 };

  function update(dt, ratio, idle = false) {
    const r = Math.max(0, Math.min(1, ratio || 0));
    phase.v += dt * (2.1 + r * 9.0);

    const sw = Math.sin(phase.v) * 0.6 * r;
    legs[0].rotation.x = sw;
    legs[1].rotation.x = -sw;

    for (let i = 0; i < 2; i++) {
      const a = arms[i];
      const swing = (i === 0 ? -sw : sw) * 0.85;
      a.shoulder.rotation.x = swing;
      a.shoulder.rotation.z = a.sx * 0.045;
      a.elbow.rotation.x = -(0.12 + Math.max(0, -swing) * 0.55);
      a.elbow.rotation.z = 0;
    }

    const breathe = idle ? Math.sin(phase.v * 0.5) * 0.009 : 0;
    bob.position.y = Math.abs(Math.sin(phase.v)) * 0.03 * r + breathe;
    bob.rotation.z = idle ? Math.sin(phase.v * 0.31) * 0.012 : 0;
  }

  return {
    group: root,
    update,
    nodes: {
      bob,
      head,
      armL: arms[1].shoulder,
      armR: arms[0].shoulder,
      elbowL: arms[1].elbow,
      elbowR: arms[0].elbow,
      legL: legs[1],
      legR: legs[0],
    },
    gender: girl ? 'girl' : 'boy',
    outfit: sports ? 'sports' : 'uniform',
    variant,
  };
}

/* ───────────────────────── 頭髮 ───────────────────────── */

function buildBoyHair(H, hair, variant) {
  if (variant === 1) {
    /* 側分 */
    addBox(H, 0.42, 0.08, 0.42, hair, 0, 0.383, 0);
    addBox(H, 0.42, 0.3, 0.09, hair, 0, 0.26, -0.19);
    addBox(H, 0.045, 0.11, 0.28, hair, -0.2, 0.335, -0.06);
    addBox(H, 0.045, 0.11, 0.28, hair, 0.2, 0.335, -0.06);
    addBox(H, 0.22, 0.06, 0.025, hair, -0.09, 0.338, 0.206);
    addBox(H, 0.16, 0.045, 0.025, hair, 0.115, 0.355, 0.206);
    addBox(H, 0.1, 0.05, 0.025, hair, 0.02, 0.348, 0.208, 0, 0, 0.22);
  } else if (variant === 2) {
    /* 圓頭厚瀏海 */
    addBox(H, 0.43, 0.1, 0.43, hair, 0, 0.375, 0);
    addBox(H, 0.34, 0.05, 0.34, hair, 0, 0.437, 0);
    addBox(H, 0.43, 0.05, 0.03, hair, 0, 0.335, 0.203);
    addBox(H, 0.05, 0.2, 0.4, hair, -0.21, 0.28, -0.03);
    addBox(H, 0.05, 0.2, 0.4, hair, 0.21, 0.28, -0.03);
    addBox(H, 0.43, 0.3, 0.1, hair, 0, 0.25, -0.19);
  } else {
    /* 短髮 */
    addBox(H, 0.42, 0.09, 0.42, hair, 0, 0.378, 0);
    addBox(H, 0.42, 0.32, 0.09, hair, 0, 0.25, -0.19);
    addBox(H, 0.045, 0.12, 0.3, hair, -0.2, 0.33, -0.06);
    addBox(H, 0.045, 0.12, 0.3, hair, 0.2, 0.33, -0.06);
    addBox(H, 0.4, 0.045, 0.02, hair, 0, 0.345, 0.206);
  }
}

function buildGirlHair(H, hair, variant) {
  if (variant === 0) {
    /* 中分雙辮 */
    addBox(H, 0.44, 0.1, 0.44, hair, 0, 0.375, 0);
    addBox(H, 0.42, 0.36, 0.14, hair, 0, 0.22, -0.215);
    addBox(H, 0.06, 0.38, 0.4, hair, -0.215, 0.22, -0.01);
    addBox(H, 0.06, 0.38, 0.4, hair, 0.215, 0.22, -0.01);
    addBox(H, 0.2, 0.05, 0.03, hair, -0.1, 0.335, 0.203, 0, 0, -0.12);
    addBox(H, 0.2, 0.05, 0.03, hair, 0.1, 0.335, 0.203, 0, 0, 0.12);

    for (const sx of [-1, 1]) {
      addBox(H, 0.05, 0.045, 0.18, C.clip, sx * 0.24, 0.075, -0.02); // 髮圈
      addBox(H, 0.14, 0.16, 0.16, hair, sx * 0.245, -0.02, -0.02);
      addBox(H, 0.13, 0.15, 0.15, hair, sx * 0.26, -0.15, -0.03);
      addBox(H, 0.11, 0.13, 0.13, hair, sx * 0.27, -0.27, -0.04);
    }
  } else if (variant === 1) {
    /* 長髮側分 */
    addBox(H, 0.44, 0.09, 0.44, hair, 0, 0.38, 0);
    addBox(H, 0.42, 0.62, 0.14, hair, 0, 0.1, -0.215);
    addBox(H, 0.36, 0.14, 0.12, hair, 0, -0.28, -0.21);
    addBox(H, 0.06, 0.54, 0.4, hair, -0.215, 0.14, -0.01);
    addBox(H, 0.06, 0.54, 0.4, hair, 0.215, 0.14, -0.01);
    addBox(H, 0.24, 0.055, 0.03, hair, -0.07, 0.335, 0.203, 0, 0, 0.1);
    addBox(H, 0.18, 0.045, 0.03, hair, 0.12, 0.35, 0.203);
  } else {
    /* 高馬尾 */
    addBox(H, 0.44, 0.09, 0.44, hair, 0, 0.38, 0);
    addBox(H, 0.42, 0.38, 0.13, hair, 0, 0.21, -0.205);
    addBox(H, 0.05, 0.2, 0.34, hair, -0.215, 0.3, -0.03);
    addBox(H, 0.05, 0.2, 0.34, hair, 0.215, 0.3, -0.03);
    addBox(H, 0.44, 0.05, 0.03, hair, 0, 0.327, 0.203);
    addBox(H, 0.075, 0.055, 0.075, C.clip, 0, 0.4, -0.245);
    addBox(H, 0.13, 0.14, 0.12, hair, 0, 0.46, -0.28);
    addBox(H, 0.11, 0.2, 0.1, hair, 0.01, 0.34, -0.31);
    addBox(H, 0.09, 0.14, 0.09, hair, 0.02, 0.2, -0.33);
  }
}
