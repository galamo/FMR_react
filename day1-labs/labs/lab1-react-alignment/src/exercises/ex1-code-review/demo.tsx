import { useState } from 'react';
import { createSampleInvoice, sampleCustomer } from './fixtures';
import { InvoicePreviewWidget } from './InvoicePreviewWidget';

const invoice = createSampleInvoice();

export default function Ex1Demo() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <div className="grid-2">
      <InvoicePreviewWidget
        invoice={invoice}
        customer={sampleCustomer}
        onSend={(id, notes) => setSent(`Sent ${id} with notes: "${notes}"`)}
      />
      <div className="card stack">
        <h2>Review checklist</h2>
        <ul className="small">
          <li>Does render change anything outside itself?</li>
          <li>Would two renders with the same props give the same output?</li>
          <li>Is any value stored in state that could be calculated?</li>
          <li>Can you use it with only a keyboard and a screen reader?</li>
          <li>Who owns each piece of data? Is anything fetched twice?</li>
        </ul>
        {sent && <p className="callout callout-success">{sent}</p>}
      </div>
    </div>
  );
}
