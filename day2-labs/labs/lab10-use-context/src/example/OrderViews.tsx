import { useId } from 'react';

export type Tenant = 'acme' | 'globex';

export interface OrderFilters {
  tenant: Tenant;
  onlyOpen: boolean;
  toggleOnlyOpen: () => void;
}

export const tenantNames: Record<Tenant, string> = {
  acme: 'Acme Corp',
  globex: 'Globex',
};

const orders = {
  acme: [
    { id: 'AC-101', name: 'Packing labels', open: true },
    { id: 'AC-102', name: 'Shipping cartons', open: false },
    { id: 'AC-103', name: 'Barcode scanners', open: true },
  ],
  globex: [
    { id: 'GL-201', name: 'Returns labels', open: true },
    { id: 'GL-202', name: 'Pallet wrap', open: false },
  ],
} satisfies Record<Tenant, Array<{ id: string; name: string; open: boolean }>>;

// Both versions reuse the leaf UI. Only how it receives its data changes.
export function FilterButton({ tenant, onlyOpen, toggleOnlyOpen }: OrderFilters) {
  return (
    <>
      <button className="btn btn-primary" type="button" aria-pressed={onlyOpen} onClick={toggleOnlyOpen}>
        Only open orders
      </button>
      <p className="demo-note">Filtering orders for {tenantNames[tenant]}.</p>
    </>
  );
}

export function OrderResultsView({ tenant, onlyOpen }: Pick<OrderFilters, 'tenant' | 'onlyOpen'>) {
  const headingId = useId();
  const tenantOrders = orders[tenant];
  const visible = onlyOpen ? tenantOrders.filter((order) => order.open) : tenantOrders;

  return (
    <section className="card" aria-labelledby={headingId}>
      <h2 id={headingId}>Orders · {tenantNames[tenant]}</h2>
      <p role="status">Showing {visible.length} of {tenantOrders.length} orders</p>
      <ul className="list-plain">
        {visible.map((order) => (
          <li key={order.id} className="row">
            <code>{order.id}</code>
            <span>{order.name}</span>
            <span className="badge">{order.open ? 'Open' : 'Shipped'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
