/**
 * Exercise 1: code review.
 *
 * This widget "works" in the browser, but it contains 5 common React mistakes.
 * 1. Write each finding in REVIEW.md (issue · rule broken · fix).
 * 2. Fix the code.
 * Done when: npm run test:lab1 -- ex1  passes.
 */
import { useEffect, useState } from 'react';
import { api } from '@shared/api';
import { formatMoney } from '@shared/money';
import type { Customer } from '@shared/types';
import type { Invoice } from './types';

interface InvoicePreviewWidgetProps {
  invoice: Invoice;
  customer: Customer;
  onSend: (invoiceId: string, notes: string) => void;
}

export function InvoicePreviewWidget({ invoice, customer, onSend }: InvoicePreviewWidgetProps) {
  const [notes, setNotes] = useState('');
  const [total, setTotal] = useState(0);

  // Show the biggest lines first.
  const lines = invoice.lines.sort((a, b) => b.quantity * b.unitPriceCents - a.quantity * a.unitPriceCents);

  const headingId = 'invoice-heading-' + Math.random().toString(36).slice(2, 8);

  useEffect(() => {
    const subtotal = invoice.lines.reduce((sum, line) => sum + line.quantity * line.unitPriceCents, 0);
    setTotal(Math.round(subtotal * (1 + invoice.taxRate)));
  }, [invoice]);

  return (
    <article className="card stack" aria-labelledby={headingId}>
      <h2 id={headingId}>Invoice {invoice.number}</h2>
      <p className="muted small">Issued {invoice.issuedAt}</p>

      <CustomerBlock customerId={invoice.customerId} />

      <table>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col" className="num">Qty</th>
            <th scope="col" className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.id}>
              <td>{line.description}</td>
              <td className="num">{line.quantity}</td>
              <td className="num">
                {formatMoney({ amountCents: line.quantity * line.unitPriceCents, currency: invoice.currency })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p>
        Total (incl. tax): <strong>{formatMoney({ amountCents: total, currency: invoice.currency })}</strong>
      </p>

      <textarea placeholder="Notes for the customer" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />

      <div className="btn btn-primary" onClick={() => onSend(invoice.id, notes)}>
        Send invoice
      </div>
    </article>
  );
}

function CustomerBlock({ customerId }: { customerId: string }) {
  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    api.getCustomer(customerId).then(setCustomer);
  }, [customerId]);

  if (!customer) return <p className="muted">Loading customer…</p>;
  return (
    <p>
      Bill to: <strong>{customer.name}</strong> · {customer.email}
    </p>
  );
}
