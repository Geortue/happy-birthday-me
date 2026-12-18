// Tiny bell synthesizer, plus the rooster's crow chime.
import { getAudioContext } from './context.js';

export const NOTES = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };

/** A soft bell: triangle fundamental plus two sine overtones, quick attack, long decay. */
export function bell(freq, start, dur, vol = 0.22) {
  const a = getAudioContext();
  const g = a.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, start + dur + 0.6);
  g.connect(a.destination);
  [[1, 'triangle', 1], [2, 'sine', 0.35], [3.01, 'sine', 0.12]].forEach(([mult, type, v]) => {
    const o = a.createOscillator();
    const og = a.createGain();
    o.type = type;
    o.frequency.value = freq * mult;
    og.gain.value = v;
    o.connect(og).connect(g);
    o.start(start);
    o.stop(start + dur + 0.7);
  });
}

export function playCrow() {
  const a = getAudioContext();
  a.resume();
  const t = a.currentTime;
  [NOTES.G5, NOTES.E5, NOTES.G5 * 1.26].forEach((f, i) => bell(f, t + i * 0.12, 0.25, 0.15));
}
