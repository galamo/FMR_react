import { expect, it, vi } from 'vitest';
import { INSURANCE_DEFAULT_DELAY_MS, INSURANCE_ENDPOINT } from '@shared/contracts/insurance';

// The shared test setup routes these requests through the same route table as Express.
it('holds the insurance response until the server timer elapses', async () => {
  vi.useFakeTimers();
  const resolved = vi.fn();
  const response = fetch(INSURANCE_ENDPOINT).then((result) => {
    resolved();
    return result;
  });

  await vi.advanceTimersByTimeAsync(INSURANCE_DEFAULT_DELAY_MS - 1);
  expect(resolved).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);

  const result = await response;
  expect(result.status).toBe(200);
  expect(await result.json()).toMatchObject({
    policyNumber: 'DEMO-HOME-1042',
    monthlyPremium: { amountCents: 12_900, currency: 'ILS' },
    delayMs: INSURANCE_DEFAULT_DELAY_MS,
  });
});

it('supports a custom delay and a simulated failure on the same endpoint', async () => {
  vi.useFakeTimers();
  const success = fetch(INSURANCE_ENDPOINT, { headers: { 'x-sim-latency': '1000' } });
  const failure = fetch(INSURANCE_ENDPOINT, { headers: { 'x-sim-latency': '1000', 'x-sim-fail': '1' } });
  await vi.advanceTimersByTimeAsync(1000);

  expect(await (await success).json()).toMatchObject({ delayMs: 1000 });
  expect((await failure).status).toBe(500);
});
