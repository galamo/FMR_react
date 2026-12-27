import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { installViewTransitionStub, removeViewTransitionStub } from '../testing/stubViewTransition';
import { AnimatedCatalog } from './AnimatedCatalog';

const click = (name: string | RegExp) => act(async () => { fireEvent.click(screen.getByRole('button', { name })); });

afterEach(removeViewTransitionStub);

describe('AnimatedCatalog', () => {
  it('uses the transition type to choose the direction', async () => {
    const transitions = installViewTransitionStub();
    render(<AnimatedCatalog />);

    await click('Studio Headphones');
    expect(transitions).toHaveLength(1);
    expect(transitions[0]?.types).toEqual(['nav-forward']);
    expect(transitions[0]?.oldClasses).toContain('to-left');
    expect(transitions[0]?.newClasses).toContain('from-right');

    await click(/Back/);
    expect(transitions[1]?.types).toEqual(['nav-back']);
    expect(transitions[1]?.newClasses).toContain('from-left');
  });

  it('still navigates in a browser without View Transitions', async () => {
    render(<AnimatedCatalog fallbackClass="fade-in" />);
    await click('Studio Headphones');
    expect(screen.getByRole('heading', { name: 'Studio Headphones' })).toBeVisible();
  });
});
