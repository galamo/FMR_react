import { use } from 'react';
import type { InsuranceDetails as Policy } from '@shared/contracts/insurance';
import { formatMoney } from '@shared/money';

export function InsuranceDetails({ policy }: { policy: Promise<Policy> }) {
  // Pending: suspend this render. Fulfilled: continue rendering. Rejected: throw
  // to the nearest Error Boundary. This component never starts the HTTP request.
  const details = use(policy);

  return (
    <dl className="insurance-fields">
      <div><dt>Policy number</dt><dd>{details.policyNumber}</dd></div>
      <div><dt>Policyholder</dt><dd>{details.policyholder}</dd></div>
      <div><dt>Insurer</dt><dd>{details.insurer}</dd></div>
      <div><dt>Coverage</dt><dd>{details.coverageType}</dd></div>
      <div><dt>Monthly premium</dt><dd>{formatMoney(details.monthlyPremium)}</dd></div>
      <div><dt>Deductible</dt><dd>{formatMoney(details.deductible)}</dd></div>
      <div><dt>Coverage limit</dt><dd>{formatMoney(details.coverageLimit)}</dd></div>
      <div><dt>Renewal date</dt><dd><time dateTime={details.renewalDate}>{details.renewalDate}</time></dd></div>
      <div><dt>Server timer</dt><dd>{details.delayMs.toLocaleString('en-US')} ms</dd></div>
    </dl>
  );
}
