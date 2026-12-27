import { useLayoutEffect, useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { AnimatedCatalog } from './AnimatedCatalog';
import { motionTier, prefersReducedMotion, supportsViewTransitions, type MotionTier } from './supports';

const TIERS: readonly { tier: MotionTier; label: string; sees: string }[] = [
  { tier: 'view-transition', label: 'View Transition', sees: 'The photo moves, pages slide by direction' },
  { tier: 'css', label: 'CSS fallback', sees: 'The new page fades in' },
  { tier: 'none', label: 'No motion', sees: 'An instant change' },
];

/** Demo only: pretend the browser has no View Transitions while this is mounted. */
function useOldBrowser(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    Object.defineProperty(document, 'startViewTransition', { value: undefined, configurable: true });
    return () => {
      // Removes our override. The browser's own method is on the prototype.
      Reflect.deleteProperty(document, 'startViewTransition');
    };
  }, [active]);
}

export function FallbackPage() {
  const [detected] = useState(() => ({ tier: motionTier(), api: supportsViewTransitions(), reduced: prefersReducedMotion() }));
  const [tier, setTier] = useState(detected.tier);
  useOldBrowser(tier !== 'view-transition');

  return (
    <>
      <Intro kind="info" title="One component, three results">
        Pick a tier and open a product. The React code is the same. Without browser support, React applies the update with no animation, so
        nothing breaks.
      </Intro>
      <Card title="What does the user get?">
        <fieldset>
          <legend>Motion tier</legend>
          {TIERS.map((item) => (
            <label key={item.tier} className="row">
              <input type="radio" name="tier" checked={tier === item.tier} onChange={() => setTier(item.tier)} />
              <strong>{item.label}</strong> <span className="muted">{item.sees}</span>
            </label>
          ))}
        </fieldset>
        <p className="demo-note">
          Your browser: <code>document.startViewTransition</code> {detected.api ? 'is available' : 'is missing'}, reduced motion is{' '}
          {detected.reduced ? 'on' : 'off'}. To test the real setting, open DevTools → Rendering → “Emulate CSS prefers-reduced-motion”.
        </p>
      </Card>
      <AnimatedCatalog fallbackClass={tier === 'css' ? 'fade-in' : undefined} />
    </>
  );
}
