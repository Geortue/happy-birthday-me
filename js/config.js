// Shared constants and small helpers used across the site.

export const BIRTH = new Date(1969, 11, 18); // 18/12/1969, Kỷ Dậu

/** Mom's age today (counts a birthday only once it has arrived this year). */
export function getAge(now = new Date()) {
  let age = now.getFullYear() - BIRTH.getFullYear();
  const beforeBirthday = now.getMonth() < BIRTH.getMonth()
    || (now.getMonth() === BIRTH.getMonth() && now.getDate() < BIRTH.getDate());
  if (beforeBirthday) age--;
  return age;
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True when the browser can draw WebGL; checked before loading any 3D code. */
export function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
