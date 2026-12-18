// One shared AudioContext, created on first use (browsers require a user gesture to start sound).
let ctx;
export function getAudioContext() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}
/** Silences anything already scheduled, then lets new sounds play again. */
export function hush() {
  if (ctx) ctx.suspend().then(() => ctx.resume());
}
