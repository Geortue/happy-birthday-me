// Full-screen 2D confetti and petals drawn on a fixed canvas.
const COLORS = ['#b3202a', '#e8b64c', '#f6dc9a', '#c98b3a', '#d62f3a'];

export function createConfetti(canvas, { reducedMotion = false } = {}) {
  const ctx = canvas.getContext('2d');
  let pieces = [], running = false;

  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener('resize', resize);
  resize();

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (p.petal) { ctx.beginPath(); ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    pieces = pieces.filter((p) => p.y < canvas.height + 30);
    if (pieces.length) requestAnimationFrame(draw);
    else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  /** Drop n pieces from above the top of the screen. */
  function burst(n = 160) {
    if (reducedMotion) return;
    for (let i = 0; i < n; i++) {
      pieces.push({
        x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.5,
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
        vy: 2 + Math.random() * 3, vx: -1.5 + Math.random() * 3,
        r: Math.random() * Math.PI, vr: -0.1 + Math.random() * 0.2,
        c: COLORS[(Math.random() * COLORS.length) | 0], petal: Math.random() < 0.4,
      });
    }
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  return { burst };
}
