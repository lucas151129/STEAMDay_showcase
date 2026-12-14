import * as THREE from '../vendor/three.module.js?v=202612141024';

/* 校徽：透明 PNG，UI、展館海報、導覽牌與運動服共用同一張貼圖 */
let tex = null;
let mat = null;

export function logoTexture() {
  if (!tex) {
    tex = new THREE.TextureLoader().load('assets/lkk-logo.png?v=202612141024');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
  }
  return tex;
}

export function logoMaterial() {
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      map: logoTexture(),
      transparent: true,
      alphaTest: 0.01,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }
  return mat;
}
