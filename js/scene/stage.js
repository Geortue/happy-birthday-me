// Gold-rimmed red pedestal the hero rooster stands on.
import * as THREE from 'three';
import { C, mat } from './palette.js';

export function buildStage() {
  const stage = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.45, 48), mat(C.deep, { flatShading: false }));
  ped.position.y = -0.225;
  ped.receiveShadow = true;
  stage.add(ped);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.04, 48), mat(C.red, { flatShading: false }));
  top.position.y = 0.01;
  top.receiveShadow = true;
  stage.add(top);
  const ringMat = mat(C.gold, { metalness: 0.7, roughness: 0.25, flatShading: false });
  for (const [r, y] of [[2.62, 0.0], [2.8, -0.45]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 10, 80), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    stage.add(ring);
  }
  // little gold coins around the edge, each facing outward
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), ringMat);
    coin.position.set(Math.cos(a) * 2.72, -0.22, Math.sin(a) * 2.72);
    coin.rotation.order = 'YXZ';
    coin.rotation.set(Math.PI / 2, Math.PI / 2 - a, 0);
    stage.add(coin);
  }
  return stage;
}
