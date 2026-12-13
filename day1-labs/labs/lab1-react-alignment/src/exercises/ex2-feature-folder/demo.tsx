import { invoices } from './data';
import { InvoiceWorkspace } from './InvoiceWorkspace';

export default function Ex2Demo() {
  return (
    <div className="stack">
      <div className="callout callout-info">
        Change the currency. Does anything else on the page follow? Then run <code>npm run lint:lab1</code>.
      </div>
      <InvoiceWorkspace invoices={invoices} />
    </div>
  );
}
