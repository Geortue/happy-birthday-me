// Plumbing shared by every 3D scene: renderer, resizing, render loop, drag-to-spin input.
import * as THREE from 'three';

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  return renderer;
}

/** Keeps renderer size and camera aspect in step with the canvas; calls onResize(w, h) after. */
export function fitToCanvas(canvas, renderer, camera, onResize) {
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onResize && onResize(w, h);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
}

/** Calls step(dt) every frame while the canvas is on screen. dt is in seconds, capped at 50 ms. */
export function startLoop(canvas, step) {
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  let last = performance.now();
  (function frame() {
    requestAnimationFrame(frame);
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (visible) step(dt);
  })();
}

/** Converts a pointer event to normalised device coordinates for raycasting. */
export function toNDC(e, canvas, out = new THREE.Vector2()) {
  const r = canvas.getBoundingClientRect();
  return out.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
}

/**
 * Horizontal drag-to-spin plus tap detection. Returns live state:
 * { dragging, spin, vel, pointer: {x, y} } where pointer is -1..1 (y grows downward).
 * The scene decides how spin coasts when the user lets go.
 */
export function createSpinControls(canvas, { sensitivity = 0.01, onTap, onHover } = {}) {
  const state = { dragging: false, spin: 0, vel: 0, pointer: { x: 0, y: 0 } };
  let lastX = 0, downX = 0, downY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    state.dragging = true;
    lastX = downX = e.clientX;
    downY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (state.dragging) {
      state.vel = (e.clientX - lastX) * sensitivity;
      state.spin += state.vel;
      lastX = e.clientX;
    } else if (e.pointerType === 'mouse' && onHover) {
      onHover(e);
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!state.dragging) return;
    state.dragging = false;
    if (onTap && Math.hypot(e.clientX - downX, e.clientY - downY) < 8) onTap(e);
  });
  canvas.addEventListener('pointercancel', () => { state.dragging = false; });
  return state;
}
