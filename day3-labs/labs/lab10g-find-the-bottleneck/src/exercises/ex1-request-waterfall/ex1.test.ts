import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadOrderPage, type OrderPageApi } from './loadOrderPage';

const wait = <T,>(ms: number, answer: T) => new Promise<T>((resolve) => setTimeout(() => resolve(answer), ms));

function fakeApi(): OrderPageApi {
  return {
    getOrder: vi.fn((id: string) => wait(100, { id, customerId: 'C-7' })),
    getCustomer: vi.fn(() => wait(100, { name: 'Ada' })),
    getNotes: vi.fn(() => wait(100, ['note'])),
    getProducts: vi.fn(() => wait(100, ['Headphones'])),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});

describe('Ex 1 · Request waterfall', () => {
  it('starts the order, the notes and the products together', async () => {
    const api = fakeApi();
    const page = loadOrderPage('ORD-1', api);
    await vi.advanceTimersByTimeAsync(0);
    expect(api.getOrder).toHaveBeenCalledWith('ORD-1');
    expect(api.getNotes).toHaveBeenCalledWith('ORD-1');
    expect(api.getProducts).toHaveBeenCalledTimes(1);
    expect(api.getCustomer).not.toHaveBeenCalled();
    await vi.runAllTimersAsync();
    await page;
  });

  it('asks for the customer as soon as the order is here, also when the notes are slow', async () => {
    const api = fakeApi();
    api.getNotes = vi.fn(() => wait(1000, ['note']));
    const page = loadOrderPage('ORD-1', api);
    await vi.advanceTimersByTimeAsync(100);
    expect(api.getCustomer).toHaveBeenCalledWith('C-7');
    await vi.runAllTimersAsync();
    await page;
  });

  it('is ready after two steps, with all the data', async () => {
    const done = vi.fn();
    void loadOrderPage('ORD-1', fakeApi()).then(done);
    await vi.advanceTimersByTimeAsync(200);
    expect(done).toHaveBeenCalledExactlyOnceWith({
      order: { id: 'ORD-1', customerId: 'C-7' },
      customer: { name: 'Ada' },
      notes: ['note'],
      products: ['Headphones'],
    });
  });
});
