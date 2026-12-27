import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getOpenConnections } from './connections';
import { MediaTrapPage } from './MediaTrapPage';
import { PrerenderPage } from './PrerenderPage';
import { WithActivity } from './WithActivity';
import { WithoutActivity } from './WithoutActivity';

const openTab = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

function typeEverywhereAndComeBack() {
  fireEvent.change(screen.getByLabelText('Customer'), { target: { value: 'ada' } });
  openTab('Notes');
  fireEvent.change(screen.getByLabelText('Note for the warehouse'), { target: { value: 'Half a sen' } });
  openTab('Live feed');
  expect(getOpenConnections()).toBe(1);
  openTab('Notes');
}

describe('switching tabs', () => {
  it('without Activity: the filter and the draft are lost', () => {
    render(<WithoutActivity />, { reactStrictMode: true });
    typeEverywhereAndComeBack();
    expect(screen.getByLabelText('Note for the warehouse')).toHaveValue('');
    openTab('Orders');
    expect(screen.getByLabelText('Customer')).toHaveValue('');
    expect(getOpenConnections()).toBe(0);
  });

  it('with Activity: both survive, and the hidden feed is disconnected', () => {
    render(<WithActivity />, { reactStrictMode: true });
    typeEverywhereAndComeBack();
    expect(screen.getByLabelText('Note for the warehouse')).toHaveValue('Half a sen');
    openTab('Orders');
    expect(screen.getByLabelText('Customer')).toHaveValue('ada');
    expect(getOpenConnections()).toBe(0);
  });
});

it('a hidden Activity loads the report before it is opened', async () => {
  vi.useFakeTimers();
  await act(async () => { render(<PrerenderPage />); });
  await act(() => vi.advanceTimersByTimeAsync(2500));

  const [without, withActivity] = screen.getAllByRole('button', { name: 'Open report' });
  await act(async () => { fireEvent.click(withActivity!); });
  expect(screen.getByText(/North region/)).toBeVisible();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();

  await act(async () => { fireEvent.click(without!); });
  expect(screen.getByRole('status')).toHaveTextContent('Loading report');
});

describe('the media trap', () => {
  const pause = vi.fn();
  beforeEach(() => {
    pause.mockClear();
    URL.createObjectURL = () => 'blob:test';
    HTMLMediaElement.prototype.pause = pause;
  });

  it('only the player with a cleanup pauses, and the <audio> node is never replaced', () => {
    render(<MediaTrapPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Hide panel' }));
    expect(pause).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Show panel' }));

    fireEvent.click(screen.getByRole('checkbox'));
    const node = screen.getByLabelText('Hold music');
    fireEvent.click(screen.getByRole('button', { name: 'Hide panel' }));
    expect(pause).toHaveBeenCalledOnce();
    expect(node).toBeInTheDocument();
    expect(node).not.toBeVisible();
  });
});
