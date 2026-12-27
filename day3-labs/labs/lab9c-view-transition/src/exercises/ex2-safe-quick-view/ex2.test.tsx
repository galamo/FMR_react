import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { installViewTransitionStub, removeViewTransitionStub } from '../../testing/stubViewTransition';
import { ProductQuickView } from './ProductQuickView';

const click = (name: string) => act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
const view = () => screen.getByTestId('quick-view');

function preferReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn((query: string) => ({ matches: reduced && query.includes('reduce') }) as MediaQueryList);
}

afterEach(removeViewTransitionStub);

describe('Ex 2 · Safe quick view', () => {
  it('modern browser: one View Transition per click, with the quick-swap class and no CSS fallback', async () => {
    preferReducedMotion(false);
    const transitions = installViewTransitionStub();
    render(<ProductQuickView />);
    await click('Bluetooth Speaker');
    expect(screen.getByRole('heading', { name: 'Bluetooth Speaker' })).toBeInTheDocument();
    expect(transitions).toHaveLength(1);
    expect(transitions[0]?.newClasses).toEqual(['quick-swap']);
    expect(view()).not.toHaveClass('quick-fade');
  });

  it('no View Transitions: the product still changes, and the new one fades in with CSS', async () => {
    preferReducedMotion(false);
    render(<ProductQuickView />);
    const before = view();
    await click('Bluetooth Speaker');
    expect(screen.getByRole('heading', { name: 'Bluetooth Speaker' })).toBeInTheDocument();
    expect(view()).toHaveClass('quick-fade');
    expect(view()).not.toBe(before); // a CSS animation only restarts on a new element
  });

  it('reduced motion: the product changes with no fade', async () => {
    preferReducedMotion(true);
    render(<ProductQuickView />);
    await click('Bluetooth Speaker');
    expect(screen.getByRole('heading', { name: 'Bluetooth Speaker' })).toBeInTheDocument();
    expect(view()).not.toHaveClass('quick-fade');
  });
});
