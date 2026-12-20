import { useState } from 'react';
import { FilterButton, OrderResultsView, type OrderFilters, type Tenant } from './OrderViews';

export function WithoutContext({ tenant }: { tenant: Tenant }) {
  const [onlyOpen, setOnlyOpen] = useState(false);

  function toggleOnlyOpen() {
    setOnlyOpen((previous) => !previous);
  }

  return (
    <div className="grid-2">
      <OrdersWorkspace tenant={tenant} onlyOpen={onlyOpen} toggleOnlyOpen={toggleOnlyOpen} />
      <OrderResultsView tenant={tenant} onlyOpen={onlyOpen} />
    </div>
  );
}

// Neither layout component uses these values; both only forward them.
function OrdersWorkspace(props: OrderFilters) {
  return (
    <section className="card">
      <h2>Orders workspace</h2>
      <OrdersSidebar {...props} />
    </section>
  );
}

function OrdersSidebar(props: OrderFilters) {
  return (
    <fieldset>
      <legend>Sidebar filters</legend>
      <StatusToggle {...props} />
    </fieldset>
  );
}

function StatusToggle(props: OrderFilters) {
  return <FilterButton {...props} />;
}
