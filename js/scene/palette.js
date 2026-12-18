// Colours and the standard material used by every 3D model.
import * as THREE from 'three';

export const C = {
  red: 0xd62f3a,
  deep: 0x7a1018,
  gold: 0xe8b64c,
  ochre: 0xc98b3a,
  cream: 0xfbf3e2,
  ink: 0x24140c,
};

export const mat = (color, opts = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.08, flatShading: true, ...opts });
