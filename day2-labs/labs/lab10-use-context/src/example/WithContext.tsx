import { useContext } from 'react';
import { OrderFiltersProvider, useOrderFilters } from './OrderFiltersProvider';
import { FilterButton, OrderResultsView, type Tenant } from './OrderViews';

export function WithContext({ tenant }: { tenant: Tenant }) {
  return (
    <OrderFiltersProvider tenant={tenant}>
      <div className="grid-2">
        <OrdersWorkspace />
        <OrderResults />
      </div>
    </OrderFiltersProvider>
  );
}

// Same nesting as before, but the layout components don't accept filter props.
function OrdersWorkspace() {
  return (
    <section className="card">
      <h2>Orders workspace</h2>
      <OrdersSidebar />
    </section>
  );
}

function OrdersSidebar() {
  return (
    <fieldset>
      <legend>Sidebar filters</legend>
      <StatusToggle />
    </fieldset>
  );
}

function StatusToggle() {
  const { tenant, onlyOpen, toggleOnlyOpen } = useOrderFilters();
  return <FilterButton tenant={tenant} onlyOpen={onlyOpen} toggleOnlyOpen={toggleOnlyOpen} />;
}

function OrderResults() {
  const { tenant, onlyOpen } = useOrderFilters();
  return <OrderResultsView tenant={tenant} onlyOpen={onlyOpen} />;
}
