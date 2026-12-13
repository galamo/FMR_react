import { act, fireEvent, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHostStore, HOST_USERS, type HostSession } from './hostStore';
import { mountWidgets } from './mountWidgets';

const here = path.dirname(fileURLToPath(import.meta.url));
const [ada, grace, hank] = HOST_USERS as [(typeof HOST_USERS)[0], (typeof HOST_USERS)[0], (typeof HOST_USERS)[0]];
let cleanups: (() => void)[] = [];

function mountTwoRoots() {
  const session = createHostStore<HostSession>({ user: ada });
  const headerEl = document.body.appendChild(document.createElement('div'));
  const ordersEl = document.body.appendChild(document.createElement('div'));
  let unmount = () => {};
  act(() => {
    unmount = mountWidgets(session, headerEl, ordersEl);
  });
  const dispose = () => {
    act(() => unmount());
    headerEl.remove();
    ordersEl.remove();
  };
  cleanups.push(dispose);
  return { session, header: within(headerEl), orders: within(ordersEl), dispose };
}

afterEach(() => {
  cleanups.forEach((c) => c());
  cleanups = [];
});

describe('Ex 2 · createHostStore', () => {
  it('notifies subscribers on set, stops after unsubscribe, and skips identical values', () => {
    const store = createHostStore({ n: 1 });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    const next = { n: 2 };
    store.set(next);
    expect(store.get()).toBe(next);
    expect(listener).toHaveBeenCalledTimes(1);

    store.set(next); // same object: nothing changed
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.set({ n: 3 });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('Ex 2 · two roots, one host-owned user', () => {
  it('switching the user in the header root updates the orders root', () => {
    const { header, orders } = mountTwoRoots();
    expect(orders.getByText('Ada Lovelace')).toBeInTheDocument();

    act(() => {
      fireEvent.change(header.getByRole('combobox'), { target: { value: grace.id } });
    });
    expect(orders.getByText('Grace Hopper')).toBeInTheDocument();
  });

  it('a change made by the host updates BOTH roots', () => {
    const { session, header, orders } = mountTwoRoots();
    act(() => session.set({ user: hank }));
    expect(header.getByRole('combobox')).toHaveValue(hank.id);
    expect(orders.getByText('Globex')).toBeInTheDocument();
    expect(orders.getByText('Hank Scorpio')).toBeInTheDocument();
  });

  it('does not loop: no "getSnapshot should be cached" warning', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { session } = mountTwoRoots();
    act(() => session.set({ user: grace }));
    const messages = error.mock.calls.map((args) => String(args[0]));
    expect(messages.filter((m) => /getSnapshot|Maximum update depth/.test(m))).toEqual([]);
  });

  it('unsubscribes from the host store when the widgets unmount', () => {
    const session = createHostStore<HostSession>({ user: ada });
    let active = 0;
    const original = session.subscribe;
    session.subscribe = (listener) => {
      active += 1;
      const unsubscribe = original(listener);
      return () => {
        active -= 1;
        unsubscribe();
      };
    };
    const headerEl = document.body.appendChild(document.createElement('div'));
    const ordersEl = document.body.appendChild(document.createElement('div'));
    let unmount = () => {};
    act(() => {
      unmount = mountWidgets(session, headerEl, ordersEl);
    });
    expect(active).toBeGreaterThanOrEqual(2);
    act(() => unmount());
    expect(active).toBe(0);
    headerEl.remove();
    ordersEl.remove();
  });

  it('keeps no private copy of the user in either widget', () => {
    for (const file of ['HeaderWidget.tsx', 'OrdersWidget.tsx']) {
      const source = readFileSync(path.join(here, file), 'utf8');
      expect(source, file).not.toMatch(/useState/);
    }
  });
});
