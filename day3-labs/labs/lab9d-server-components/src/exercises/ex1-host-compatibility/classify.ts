import type { Host } from './hosts';

export const FEATURES = ['Activity', 'useEffectEvent', 'ViewTransition', 'Server Components', 'Hydration'] as const;
export type Feature = (typeof FEATURES)[number];
export type Verdict = 'use' | 'use with fallback' | 'avoid';

/**
 * TODO: use these facts to classify a feature for a host.
 *
 * | Feature            | Needs                                                                     |
 * |--------------------|---------------------------------------------------------------------------|
 * | Activity           | React 19.2                                                                |
 * | useEffectEvent     | React 19.2                                                                |
 * | ViewTransition     | React 19.3. To animate: Chrome 125, Firefox 147, Safari 18.2.             |
 * |                    | In an older browser the update still works, without the animation.         |
 * | Server Components  | React 19 and a server (or build) that supports them                       |
 * | Hydration          | HTML that React rendered on a server                                      |
 */
export function classify(_feature: Feature, _host: Host): Verdict {
  return 'use';
}
