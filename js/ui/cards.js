// 3D card effects: flip on tap (zodiac cards) and tilt toward the mouse (zodiac + couplet cards).

function setTilt(el, e, maxDeg) {
  const r = el.getBoundingClientRect();
  const fx = (e.clientX - r.left) / r.width;
  const fy = (e.clientY - r.top) / r.height;
  el.style.setProperty('--ry', `${(fx - 0.5) * maxDeg}deg`);
  el.style.setProperty('--rx', `${-(fy - 0.5) * maxDeg}deg`);
  return fx;
}
function resetTilt(el) {
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
}

export function initFlipCards(selector = '.flip') {
  document.querySelectorAll(selector).forEach((card) => {
    const toggle = () => card.classList.toggle('flipped');
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    card.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') setTilt(card, e, 18); });
    card.addEventListener('pointerleave', () => resetTilt(card));
  });
}

/** Tilt plus a light sheen (--mx) that follows the pointer. */
export function initTiltCards(selector = '.tilt') {
  document.querySelectorAll(selector).forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const fx = setTilt(el, e, 16);
      el.style.setProperty('--mx', `${fx * 100}%`);
    });
    el.addEventListener('pointerleave', () => resetTilt(el));
  });
}
