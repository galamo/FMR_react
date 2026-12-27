import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { EffectEventPage, ReconnectPage, StalePage } from './pages';

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const connections = () => Number(screen.getByTestId('connections').textContent);

beforeEach(() => {
  vi.useFakeTimers();
});

it.each([
  ['theme in the deps', ReconnectPage, { connections: 2, theme: 'dark' }],
  ['theme left out', StalePage, { connections: 1, theme: 'light' }],
  ['useEffectEvent', EffectEventPage, { connections: 1, theme: 'dark' }],
] as const)('%s: after changing the theme', async (_name, Page, expected) => {
  render(<Page />, { reactStrictMode: true });
  await wait(600);
  expect(connections()).toBe(1);

  fireEvent.click(screen.getByRole('checkbox', { name: 'Dark messages' }));
  await wait(3000);
  expect(connections()).toBe(expected.connections);
  expect(screen.getByTestId('toast')).toHaveTextContent(`(${expected.theme})`);
});

it('useEffectEvent still reconnects when the order changes', async () => {
  render(<EffectEventPage />);
  await wait(600);
  fireEvent.change(screen.getByLabelText('Order'), { target: { value: 'ORD-2042' } });
  await wait(3000);
  expect(connections()).toBe(2);
  expect(screen.getByTestId('toast')).toHaveTextContent('ORD-2042');
});
