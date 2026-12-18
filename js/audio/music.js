// "Happy Birthday" on bells, looping while switched on. Bound to the floating music button.
import { getAudioContext, hush } from './context.js';
import { bell, NOTES } from './synth.js';

const SONG = [
  ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
  ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
  ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
  ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
];
const BEAT = 0.42; // seconds

export function createMusicPlayer(button) {
  let playing = false, loopTimer;
  const label = button.querySelector('span');

  function playOnce() {
    const a = getAudioContext();
    let t = a.currentTime + 0.1;
    SONG.forEach(([note, beats]) => { bell(NOTES[note], t, beats * BEAT); t += beats * BEAT; });
    loopTimer = setTimeout(() => { if (playing) playOnce(); }, (t - a.currentTime + 1.2) * 1000);
  }

  function set(on) {
    playing = on;
    button.classList.toggle('on', on);
    button.setAttribute('aria-pressed', on);
    label.textContent = on ? 'Đang phát' : 'Nhạc';
    clearTimeout(loopTimer);
    if (on) { getAudioContext().resume(); playOnce(); }
    else hush();
  }

  button.addEventListener('click', () => set(!playing));
  return {
    play: () => set(true),
    stop: () => set(false),
    get playing() { return playing; },
  };
}
