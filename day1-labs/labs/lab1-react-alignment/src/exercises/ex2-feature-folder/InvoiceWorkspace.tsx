/**
 * Exercise 2: feature folder and ownership (stretch-safe).
 *
 * Everything lives in one file, the currency picker doesn't change anything,
 * and `npm run lint:lab1` reports Hook-rule errors here.
 *
 * Goal:
 *   1. Move the code into  features/invoices/{components,hooks,types.ts}
 *      (keep this file as the entry point: it can just re-export InvoiceWorkspace).
 *   2. Give the selected currency ONE owner, so the list and the summary follow the picker.
 *   3. Zero `react-hooks/rules-of-hooks` errors in this exercise.
 * Done when: npm run test:lab1 -- ex2  passes.
 */
import { useMemo, useState } from 'react';
import { CURRENCIES, convertMoney, formatMoney, sumMoney } from '@shared/money';
import type { Currency } from '@shared/types';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import type { InvoiceSummaryRecord } from './data';

function CurrencyPicker() {
  const [currency, setCurrency] = useState<Currency>('USD');
  return (
    <label className="row small">
      Currency
      <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
        {CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </label>
  );
}

function InvoiceList({ invoices }: { invoices: readonly InvoiceSummaryRecord[] }) {
  const [currency] = useState<Currency>('USD');
  return (
    <ul className="list-plain">
      {invoices.map((invoice) => {
        const [expanded, setExpanded] = useState(false);
        return (
          <li key={invoice.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span>
                {invoice.number} · {invoice.customer}
              </span>
              <span data-testid="invoice-amount">{formatMoney(convertMoney(invoice.amount, currency))}</span>
              <Button variant="ghost" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                {expanded ? 'Hide' : 'Details'}
              </Button>
            </div>
            {expanded && <p className="small muted">Status: {invoice.status}</p>}
          </li>
        );
      })}
    </ul>
  );
}

function InvoiceSummary({ invoices }: { invoices: readonly InvoiceSummaryRecord[] }) {
  const [currency] = useState<Currency>('USD');
  if (invoices.length === 0) {
    return <p>No invoices yet.</p>;
  }
  const outstanding = useMemo(
    () => sumMoney(invoices.filter((i) => i.status !== 'paid').map((i) => i.amount), currency),
    [invoices, currency],
  );
  return (
    <p>
      Outstanding: <strong data-testid="outstanding">{formatMoney(outstanding)}</strong>
    </p>
  );
}

export function InvoiceWorkspace({ invoices }: { invoices: readonly InvoiceSummaryRecord[] }) {
  return (
    <Card title="Invoices" actions={<CurrencyPicker />}>
      <InvoiceSummary invoices={invoices} />
      <InvoiceList invoices={invoices} />
    </Card>
  );
}
