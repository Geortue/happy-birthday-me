// Age labels and the live "days / seconds / heartbeats" counter strip.
const fmt = new Intl.NumberFormat('vi-VN');
const HEART_RATE = 72; // beats per minute

export function initCounters({ birth, age, now = new Date() }) {
  document.querySelectorAll('[data-age]').forEach((el) => { el.textContent = age; });
  document.getElementById('year').textContent = now.getFullYear();

  const days = document.getElementById('days');
  const secs = document.getElementById('secs');
  const beats = document.getElementById('beats');
  const tick = () => {
    const ms = Date.now() - birth.getTime();
    days.textContent = fmt.format(Math.floor(ms / 86400000));
    secs.textContent = fmt.format(Math.floor(ms / 1000));
    beats.textContent = fmt.format(Math.floor((ms / 60000) * HEART_RATE));
  };
  tick();
  setInterval(tick, 1000);
}
