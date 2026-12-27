import { describe, expect, it } from 'vitest';
import { classify, FEATURES } from './classify';
import { hosts, type Host } from './hosts';

const verdicts = (host: Host) => FEATURES.map((feature) => classify(feature, host));

describe('Ex 1 · Host compatibility (Activity, useEffectEvent, ViewTransition, Server Components, Hydration)', () => {
  it('new app: everything', () => {
    expect(verdicts(hosts.newApp)).toEqual(['use', 'use', 'use', 'use', 'use']);
  });

  it('partner portal: old browsers, and no React server', () => {
    expect(verdicts(hosts.portal)).toEqual(['use', 'use', 'use with fallback', 'avoid', 'avoid']);
  });

  it('storefront: React 19.2 has no ViewTransition. HTML from the server is enough to hydrate', () => {
    expect(verdicts(hosts.storefront)).toEqual(['use', 'use', 'avoid', 'avoid', 'use']);
  });

  it('old back office: React 18', () => {
    expect(verdicts(hosts.backOffice)).toEqual(['avoid', 'avoid', 'avoid', 'avoid', 'avoid']);
  });

  it('one old browser is enough to need the fallback, and versions are compared as numbers', () => {
    const withSafari = (major: number, minor: number): Host => ({
      ...hosts.newApp,
      browsers: { ...hosts.newApp.browsers, safari: [major, minor] },
    });
    expect(classify('ViewTransition', withSafari(18, 1))).toBe('use with fallback');
    expect(classify('ViewTransition', withSafari(18, 2))).toBe('use');
    expect(classify('ViewTransition', withSafari(18, 10))).toBe('use');
    expect(classify('Activity', { ...hosts.newApp, react: [19, 10] })).toBe('use');
  });
});
