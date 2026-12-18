// Speech bubble above the rooster, cycling through a few lines.
const LINES = ['Ò ó o o! 🎉', 'Chúc Mẹ sinh nhật vui vẻ!', 'Mẹ tuổi Gà, Mẹ giỏi nhất!', 'Ò ó o! Mẹ mãi trẻ đẹp!'];

export function createBubble(el, { lines = LINES, ms = 2200 } = {}) {
  let i = 0, timer;
  return {
    say() {
      el.textContent = lines[i++ % lines.length];
      el.classList.remove('pop');
      void el.offsetWidth; // restart the pop animation
      el.classList.add('pop');
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('pop'), ms);
    },
  };
}
