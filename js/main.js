// Entry point: wires the page together. Each feature lives in its own module.
import { BIRTH, getAge, prefersReducedMotion, supportsWebGL } from './config.js';
import { initReveal } from './ui/reveal.js';
import { createConfetti } from './ui/confetti.js';
import { initCounters } from './ui/counters.js';
import { initFlipCards, initTiltCards } from './ui/cards.js';
import { initEnvelope } from './ui/envelope.js';
import { createBubble } from './ui/bubble.js';
import { initCakePanel } from './ui/cakePanel.js';
import { createMusicPlayer } from './audio/music.js';
import { playCrow } from './audio/synth.js';

const $ = (s) => document.querySelector(s);
const reducedMotion = prefersReducedMotion();
const age = getAge();

initCounters({ birth: BIRTH, age });
initReveal();
initFlipCards();
initTiltCards();

const confetti = createConfetti($('#confetti'), { reducedMotion });
addEventListener('load', () => setTimeout(() => confetti.burst(180), 700));

const music = createMusicPlayer($('#music'));

initEnvelope({
  envelope: $('#envelope'),
  wrap: $('.envelope-wrap'),
  letter: $('#letter'),
  reducedMotion,
  onOpen: () => confetti.burst(90),
});

// 3D scenes load only when the browser supports WebGL; otherwise the SVG rooster is shown.
if (supportsWebGL()) {
  document.body.classList.add('has3d');
  const [{ initHero }, { initCake }] = await Promise.all([import('./scene/hero.js'), import('./scene/cake.js')]);
  try { await document.fonts.ready; } catch { /* the cake band still draws with a fallback font */ }

  const bubble = createBubble($('#bubble'));
  initHero($('#hero3d'), {
    reducedMotion,
    onCrow() {
      bubble.say();
      playCrow();
      confetti.burst(60);
    },
  });

  let panel;
  const cake = initCake($('#cake3d'), {
    age,
    onBlowOne: (left) => panel.candleOut(left),
    onAllOut() {
      panel.allOut();
      confetti.burst(240);
      if (!music.playing) music.play();
    },
  });
  panel = initCakePanel({
    cake,
    micButton: $('#mic'),
    relightButton: $('#relight'),
    message: $('#cake-msg'),
  });
} else {
  document.body.classList.add('no3d');
  $('#mic').hidden = true;
}
