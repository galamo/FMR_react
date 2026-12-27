import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CallPanel } from './CallPanel';

const pause = vi.fn();
const toggle = (name: 'Hide' | 'Show') => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  pause.mockClear();
  HTMLMediaElement.prototype.pause = pause;
  document.title = 'ShopOps';
});

describe('Ex 2 · Hidden, but still causing side effects', () => {
  it('pauses the music when the panel is hidden, and keeps the same <audio> node', () => {
    render(<CallPanel customer="Grace Hopper" music="blob:test" />);
    const audio = screen.getByLabelText<HTMLAudioElement>('Hold music');
    audio.currentTime = 12;

    toggle('Hide');
    expect(pause).toHaveBeenCalledOnce();

    toggle('Show');
    expect(screen.getByLabelText('Hold music')).toBe(audio);
    expect(audio.currentTime).toBe(12);
  });

  it('puts the old tab title back while hidden, and sets it again when shown', () => {
    render(<CallPanel customer="Grace Hopper" music="blob:test" />);
    expect(document.title).toBe('On call: Grace Hopper');
    toggle('Hide');
    expect(document.title).toBe('ShopOps');
    toggle('Show');
    expect(document.title).toBe('On call: Grace Hopper');
  });

  it('does not pause the music when only the customer changes', () => {
    const { rerender } = render(<CallPanel customer="Grace Hopper" music="blob:test" />);
    rerender(<CallPanel customer="Ada Lovelace" music="blob:test" />);
    expect(document.title).toBe('On call: Ada Lovelace');
    expect(pause).not.toHaveBeenCalled();
  });
});
