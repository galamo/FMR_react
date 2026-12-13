import { OrderDashboard } from './OrderDashboard';

export default function Ex2Demo() {
  return (
    <div className="stack">
      <div className="callout callout-info">
        This dashboard works. Your job is the code: extract <code>useLatestRequest</code>, <code>useEventListener</code> and{' '}
        <code>useInterval</code>, and remove the Effects that only derive state.
      </div>
      <OrderDashboard />
    </div>
  );
}
