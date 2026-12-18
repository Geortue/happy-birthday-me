// Listens to the microphone and reports blowing: a continuous level, and a "blow" after sustained loudness.
import { getAudioContext } from './context.js';

const BLOW_RMS = 0.12;   // loudness that counts as blowing
const BLOW_MS = 220;     // how long it must last to put out one candle
const NOISE_FLOOR = 0.03;

export function createBlowDetector({ onLevel, onBlow }) {
  let session = null;

  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
    const a = getAudioContext();
    await a.resume();
    const analyser = a.createAnalyser();
    analyser.fftSize = 1024;
    a.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    let held = 0, last = performance.now();
    session = { stream, raf: 0 };

    const listen = () => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const now = performance.now();
      const dt = now - last;
      last = now;
      onLevel(Math.max(0, (rms - NOISE_FLOOR) * 6));
      if (rms > BLOW_RMS) {
        held += dt;
        if (held > BLOW_MS) { onBlow(); held = 0; }
      } else {
        held = Math.max(0, held - dt * 0.5);
      }
      session.raf = requestAnimationFrame(listen);
    };
    listen();
  }

  function stop() {
    if (!session) return;
    cancelAnimationFrame(session.raf);
    session.stream.getTracks().forEach((t) => t.stop());
    session = null;
    onLevel(0);
  }

  return { start, stop, get active() { return !!session; } };
}
