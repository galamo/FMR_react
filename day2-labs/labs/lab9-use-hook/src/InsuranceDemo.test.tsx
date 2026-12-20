import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { INSURANCE_DEFAULT_DELAY_MS, type InsuranceDetails } from '@shared/contracts/insurance';
import { money } from '@shared/money';
import { InsuranceDemo } from './InsuranceDemo';
import { startInsuranceRequest } from './insuranceApi';

vi.mock('./insuranceApi', () => ({ startInsuranceRequest: vi.fn() }));
const startRequest = vi.mocked(startInsuranceRequest);

const policy: InsuranceDetails = {
  policyNumber: 'TEST-123',
  policyholder: 'Test Account',
  insurer: 'Example Mutual',
  coverageType: 'Home insurance',
  monthlyPremium: money(12_900, 'ILS'),
  deductible: money(100_000, 'ILS'),
  coverageLimit: money(60_000_000, 'ILS'),
  renewalDate: '2027-07-01',
  delayMs: INSURANCE_DEFAULT_DELAY_MS,
};

function pendingPolicy() {
  let resolve!: (value: InsuranceDetails) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<InsuranceDetails>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

beforeEach(() => {
  startRequest.mockReset();
});

describe('React use() insurance demo', () => {
  it('keeps the controls visible while the initial promise suspends, then renders the policy', async () => {
    const initial = pendingPolicy();
    await act(async () => { render(<InsuranceDemo initialPolicy={initial.promise} />, { reactStrictMode: true }); });

    expect(screen.getByRole('status')).toHaveTextContent('Loading insurance details');
    expect(screen.getByRole('button', { name: 'Reload details' })).toBeEnabled();
    expect(screen.queryByText(policy.policyNumber)).not.toBeInTheDocument();

    await act(async () => { initial.resolve(policy); });
    expect(await screen.findByText(policy.policyNumber)).toBeVisible();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(startRequest).not.toHaveBeenCalled();
  });

  it('starts a preload while the details are hidden and reuses it when revealed', async () => {
    const preload = pendingPolicy();
    startRequest.mockReturnValueOnce(preload.promise);
    await act(async () => { render(<InsuranceDemo initialPolicy={Promise.resolve(policy)} />, { reactStrictMode: true }); });
    expect(await screen.findByText(policy.policyNumber)).toBeVisible();

    fireEvent.change(screen.getByLabelText('API delay for next request'), { target: { value: '5000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Preload only' }));
    expect(startRequest).toHaveBeenCalledExactlyOnceWith(5000, false);
    expect(screen.queryByText(policy.policyNumber)).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show details' })); });
    expect(screen.getByRole('status')).toHaveTextContent('Loading insurance details');
    await act(async () => { preload.resolve({ ...policy, policyNumber: 'PRELOADED-456' }); });
    expect(await screen.findByText('PRELOADED-456')).toBeVisible();
    expect(startRequest).toHaveBeenCalledTimes(1);
  });

  it('can reveal a policy whose preload finished before the reader mounted', async () => {
    const preload = pendingPolicy();
    startRequest.mockReturnValueOnce(preload.promise);
    await act(async () => { render(<InsuranceDemo initialPolicy={Promise.resolve(policy)} />); });

    fireEvent.click(screen.getByRole('button', { name: 'Preload only' }));
    await act(async () => { preload.resolve({ ...policy, policyNumber: 'READY-789' }); });
    expect(screen.queryByText('READY-789')).not.toBeInTheDocument();

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show details' })); });
    expect(await screen.findByText('READY-789')).toBeVisible();
    expect(startRequest).toHaveBeenCalledTimes(1);
  });

  it('shows rejected requests in an error boundary and starts a fresh request on retry', async () => {
    const failed = pendingPolicy();
    const retry = pendingPolicy();
    startRequest.mockReturnValueOnce(failed.promise).mockReturnValueOnce(retry.promise);
    await act(async () => { render(<InsuranceDemo initialPolicy={Promise.resolve(policy)} />, { onCaughtError: vi.fn() }); });
    expect(await screen.findByText(policy.policyNumber)).toBeVisible();

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Simulate server error' })); });
    expect(startRequest).toHaveBeenCalledExactlyOnceWith(INSURANCE_DEFAULT_DELAY_MS, true);
    await act(async () => { failed.reject(new Error('Simulated server error')); });
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the policy');

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Retry' })); });
    expect(startRequest).toHaveBeenLastCalledWith(INSURANCE_DEFAULT_DELAY_MS, false);
    expect(screen.getByRole('status')).toHaveTextContent('Loading insurance details');
    await act(async () => { retry.resolve(policy); });
    expect(await screen.findByText(policy.policyNumber)).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
