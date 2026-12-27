/** What this browser and this user can get. */
export type MotionTier = 'view-transition' | 'css' | 'none';

export function supportsViewTransitions(): boolean {
  return typeof document.startViewTransition === 'function';
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function motionTier(): MotionTier {
  if (prefersReducedMotion()) return 'none'; // the user's choice wins over what the browser can do
  return supportsViewTransitions() ? 'view-transition' : 'css';
}
