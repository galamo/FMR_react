import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { configureApi, failNext } from '@shared/api';
import { products } from '@shared/data/products';
import { ProductEditForm } from './ProductEditForm';

const product = products[0]!; // Studio Headphones, $149.00
const nameInput = () => screen.getByLabelText(/^name/i);
const priceInput = () => screen.getByLabelText(/^price/i);
const saveButton = () => screen.getByRole('button', { name: /^sav(e|ing)/i });

function errorFor(input: HTMLElement): string {
  const ids = input.getAttribute('aria-describedby') ?? '';
  return ids
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ');
}

describe('Ex 1 · accessible product form', () => {
  it('labels every input', () => {
    render(<ProductEditForm product={product} />);
    expect(nameInput()).toHaveValue('Studio Headphones');
    expect(priceInput()).toHaveValue('149.00');
  });

  it('links each validation error to its input', async () => {
    render(<ProductEditForm product={product} />);
    await userEvent.clear(nameInput());
    await userEvent.clear(priceInput());
    await userEvent.type(priceInput(), '0');
    await userEvent.click(saveButton());

    await waitFor(() => expect(nameInput()).toHaveAttribute('aria-invalid', 'true'));
    expect(errorFor(nameInput())).toMatch(/name is required/i);
    expect(priceInput()).toHaveAttribute('aria-invalid', 'true');
    expect(errorFor(priceInput())).toMatch(/price must be greater than 0/i);
  });

  it('disables the button and says "Saving…" while the save is pending', async () => {
    configureApi({ latency: 300 });
    render(<ProductEditForm product={product} />);
    await userEvent.click(saveButton());
    await waitFor(() => expect(saveButton()).toBeDisabled());
    expect(saveButton()).toHaveTextContent('Saving…');
    expect(await screen.findByRole('status')).toHaveTextContent(/saved/i);
    expect(saveButton()).toBeEnabled();
  });

  it('announces a failed save and keeps what the user typed', async () => {
    configureApi({ latency: 20 });
    render(<ProductEditForm product={product} />);
    await userEvent.clear(nameInput());
    await userEvent.type(nameInput(), 'Studio Headphones Pro');
    await userEvent.clear(priceInput());
    await userEvent.type(priceInput(), '199.50');
    failNext('PATCH /products/:sku');
    await userEvent.click(saveButton());

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(nameInput()).toHaveValue('Studio Headphones Pro');
    expect(priceInput()).toHaveValue('199.50');
  });

  it('shows "Saved" after a successful save', async () => {
    configureApi({ latency: 20 });
    render(<ProductEditForm product={product} />);
    await userEvent.clear(nameInput());
    await userEvent.type(nameInput(), 'Studio Headphones II');
    await userEvent.click(saveButton());
    expect(await screen.findByRole('status')).toHaveTextContent(/saved/i);
    expect(nameInput()).toHaveValue('Studio Headphones II');
  });
});
