import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { installViewTransitionStub, removeViewTransitionStub, type RecordedTransition } from '../../testing/stubViewTransition';
import { Checkout } from './Checkout';

const here = path.dirname(fileURLToPath(import.meta.url));
const click = (name: string) => act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
let transitions: RecordedTransition[];

beforeEach(() => {
  transitions = installViewTransitionStub();
});
afterEach(removeViewTransitionStub);

describe('Ex 1 · Checkout steps', () => {
  it('Next: type step-next, old step goes left, new step comes from the right', async () => {
    render(<Checkout />);
    await click('Next');
    expect(screen.getByRole('heading', { name: 'Delivery' })).toBeInTheDocument();
    expect(transitions).toEqual([{ types: ['step-next'], oldClasses: ['step-out-left'], newClasses: ['step-in-right'] }]);
  });

  it('Back: the same step change, the other direction', async () => {
    render(<Checkout />);
    await click('Next');
    await click('Back');
    expect(transitions[1]).toEqual({ types: ['step-back'], oldClasses: ['step-out-right'], newClasses: ['step-in-left'] });
  });

  it('turns the animation off for people who prefer reduced motion', () => {
    const css = readFileSync(path.join(here, 'checkout.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const reduced = css.slice(css.search(/@media[^{]*prefers-reduced-motion:\s*reduce/));
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(reduced).toMatch(/::view-transition-(old|new)\(\*\)/);
    expect(reduced).toMatch(/animation:\s*none/);
  });
});
