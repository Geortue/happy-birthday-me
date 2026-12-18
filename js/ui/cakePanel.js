// Buttons and message under the 3D cake: microphone, relight, and the status line.
import { createBlowDetector } from '../audio/mic.js';

export function initCakePanel({ cake, micButton, relightButton, message }) {
  const micLabel = micButton.querySelector('span');
  const mic = createBlowDetector({
    onLevel: (v) => cake.setWind(v),
    onBlow: () => cake.blowOne(),
  });

  function stopMic() {
    if (!mic.active) return;
    mic.stop();
    micButton.classList.remove('on');
    micLabel.textContent = 'Thổi bằng micro';
  }
  async function startMic() {
    try {
      await mic.start();
      micButton.classList.add('on');
      micLabel.textContent = 'Thổi mạnh vào micro nào!';
    } catch {
      micLabel.textContent = 'Không dùng được micro, hãy chạm vào nến nhé';
    }
  }
  micButton.addEventListener('click', () => (mic.active ? stopMic() : startMic()));

  relightButton.addEventListener('click', () => {
    cake.relight();
    message.textContent = '';
    relightButton.hidden = true;
  });

  return {
    candleOut(left) {
      message.textContent = left ? `Còn ${left} ngọn nến nữa...` : '';
    },
    allOut() {
      message.textContent = 'Điều ước của Mẹ sẽ thành hiện thực! 🎉';
      relightButton.hidden = false;
      stopMic();
    },
  };
}
