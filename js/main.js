// Page interactions: 3D scenes, confetti, counters, flip cards, envelope, music, microphone.
const BIRTH = new Date(1969, 11, 18);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

// ---------- Age, live counters ----------
const now0 = new Date();
let age = now0.getFullYear() - BIRTH.getFullYear();
if (now0.getMonth() < 11 || (now0.getMonth() === 11 && now0.getDate() < 18)) age--;
document.querySelectorAll('[data-age]').forEach((el) => { el.textContent = age; });
$('#year').textContent = now0.getFullYear();

const fmt = new Intl.NumberFormat('vi-VN');
function tickCounters() {
  const ms = Date.now() - BIRTH.getTime();
  $('#days').textContent = fmt.format(Math.floor(ms / 86400000));
  $('#secs').textContent = fmt.format(Math.floor(ms / 1000));
  $('#beats').textContent = fmt.format(Math.floor((ms / 60000) * 72));
}
tickCounters();
setInterval(tickCounters, 1000);

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// ---------- 2D confetti overlay ----------
const cv = $('#confetti');
const ctx = cv.getContext('2d');
let pieces = [], running = false;
const colors = ['#b3202a', '#e8b64c', '#f6dc9a', '#c98b3a', '#d62f3a'];
function resize() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', resize); resize();
export function burst(n = 160) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    pieces.push({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
      vy: 2 + Math.random() * 3, vx: -1.5 + Math.random() * 3,
      r: Math.random() * Math.PI, vr: -0.1 + Math.random() * 0.2,
      c: colors[(Math.random() * colors.length) | 0], petal: Math.random() < 0.4,
    });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  pieces.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.r += p.vr;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
    if (p.petal) { ctx.beginPath(); ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  pieces = pieces.filter((p) => p.y < cv.height + 30);
  if (pieces.length) requestAnimationFrame(tick);
  else { running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
}
addEventListener('load', () => setTimeout(() => burst(180), 700));

// ---------- Music: Happy Birthday on synthesized bells ----------
let actx;
const audio = () => (actx ||= new (window.AudioContext || window.webkitAudioContext)());
function bell(freq, start, dur, vol = 0.22) {
  const a = audio();
  const g = a.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, start + dur + 0.6);
  g.connect(a.destination);
  [[1, 'triangle', 1], [2, 'sine', 0.35], [3.01, 'sine', 0.12]].forEach(([m, type, v]) => {
    const o = a.createOscillator();
    const og = a.createGain();
    o.type = type; o.frequency.value = freq * m; og.gain.value = v;
    o.connect(og).connect(g);
    o.start(start); o.stop(start + dur + 0.7);
  });
}
const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
const SONG = [
  ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
  ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
  ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
  ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
];
const BEAT = 0.42;
let playing = false, loopTimer;
function playSong() {
  const a = audio();
  let t = a.currentTime + 0.1;
  SONG.forEach(([n, d]) => { bell(N[n], t, d * BEAT); t += d * BEAT; });
  loopTimer = setTimeout(() => { if (playing) playSong(); }, (t - a.currentTime + 1.2) * 1000);
}
const musicBtn = $('#music');
function setMusic(on) {
  playing = on;
  musicBtn.classList.toggle('on', on);
  musicBtn.setAttribute('aria-pressed', on);
  musicBtn.querySelector('span').textContent = on ? 'Đang phát' : 'Nhạc';
  clearTimeout(loopTimer);
  if (on) { audio().resume(); playSong(); }
  else if (actx) { actx.suspend().then(() => actx.resume()); }
}
musicBtn.addEventListener('click', () => setMusic(!playing));

// short "crow" chime for the rooster
function crowSound() {
  const a = audio(); a.resume();
  const t = a.currentTime;
  [N.G5, N.E5, N.G5 * 1.26].forEach((f, i) => bell(f, t + i * 0.12, 0.25, 0.15));
}

// ---------- Flip + tilt cards ----------
document.querySelectorAll('.flip').forEach((card) => {
  const toggle = () => card.classList.toggle('flipped');
  card.addEventListener('click', toggle);
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 18}deg`);
    card.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 18}deg`);
  });
  card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
});
document.querySelectorAll('.tilt').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
    el.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 16}deg`);
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
  });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
});

// ---------- Envelope ----------
const env = $('#envelope');
env.addEventListener('click', () => {
  if (env.classList.contains('open')) return;
  env.classList.add('open');
  setTimeout(() => {
    $('.envelope-wrap').classList.add('gone');
    const letter = $('#letter');
    letter.hidden = false;
    requestAnimationFrame(() => letter.classList.add('show'));
    burst(90);
  }, reduce ? 0 : 1300);
});

// ---------- 3D scenes (with graceful fallback) ----------
function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

const bubble = $('#bubble');
let bubbleTimer;
const crowLines = ['Ò ó o o! 🎉', 'Chúc Mẹ sinh nhật vui vẻ!', 'Mẹ tuổi Gà, Mẹ giỏi nhất!', 'Ò ó o! Mẹ mãi trẻ đẹp!'];
let crowIdx = 0;
function onCrow() {
  bubble.textContent = crowLines[crowIdx++ % crowLines.length];
  bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.remove('pop'), 2200);
  crowSound();
  burst(60);
}

const msg = $('#cake-msg');
const relight = $('#relight');
const micBtn = $('#mic');
let cake;
let mic;

if (webglOK()) {
  document.body.classList.add('has3d');
  const [{ initHero }, { initCake }] = await Promise.all([import('./hero3d.js'), import('./cake3d.js')]);
  try { await document.fonts.ready; } catch {}
  initHero($('#hero3d'), { onCrow });
  cake = initCake($('#cake3d'), {
    age,
    onBlowOne(left) {
      msg.textContent = left ? `Còn ${left} ngọn nến nữa...` : '';
    },
    onAllOut() {
      msg.textContent = 'Điều ước của Mẹ sẽ thành hiện thực! 🎉';
      relight.hidden = false;
      stopMic();
      burst(240);
      if (!playing) setMusic(true);
    },
  });
  relight.addEventListener('click', () => { cake.relight(); msg.textContent = ''; relight.hidden = true; });
} else {
  document.body.classList.add('no3d');
  micBtn.hidden = true;
}

// ---------- Blow into the microphone ----------
async function startMic() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
    const a = audio(); await a.resume();
    const src = a.createMediaStreamSource(stream);
    const an = a.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    let acc = 0, last = performance.now();
    mic = { stream, raf: 0 };
    micBtn.classList.add('on');
    micBtn.querySelector('span').textContent = 'Thổi mạnh vào micro nào!';
    const loop = () => {
      an.getFloatTimeDomainData(buf);
      let s = 0;
      for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
      const rms = Math.sqrt(s / buf.length);
      const now = performance.now();
      const dt = now - last; last = now;
      const level = Math.max(0, (rms - 0.03) * 6);
      cake.setWind(level);
      if (rms > 0.12) { acc += dt; if (acc > 220) { cake.blowOne(); acc = 0; } }
      else acc = Math.max(0, acc - dt * 0.5);
      mic.raf = requestAnimationFrame(loop);
    };
    loop();
  } catch (e) {
    micBtn.querySelector('span').textContent = 'Không dùng được micro, hãy chạm vào nến nhé';
  }
}
function stopMic() {
  if (!mic) return;
  cancelAnimationFrame(mic.raf);
  mic.stream.getTracks().forEach((t) => t.stop());
  mic = null;
  cake && cake.setWind(0);
  micBtn.classList.remove('on');
  micBtn.querySelector('span').textContent = 'Thổi bằng micro';
}
micBtn.addEventListener('click', () => (mic ? stopMic() : startMic()));
