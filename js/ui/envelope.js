// Red envelope: tap to open the flap, then the letter replaces it.
export function initEnvelope({ envelope, wrap, letter, onOpen, reducedMotion = false }) {
  envelope.addEventListener('click', () => {
    if (envelope.classList.contains('open')) return;
    envelope.classList.add('open');
    setTimeout(() => {
      wrap.classList.add('gone');
      letter.hidden = false;
      requestAnimationFrame(() => letter.classList.add('show'));
      onOpen && onOpen();
    }, reducedMotion ? 0 : 1300);
  });
}
