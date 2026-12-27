import { createContext, useContext, useState, type ReactNode } from 'react';
import type { OrderFilters, Tenant } from './OrderViews';

const OrderFiltersContext = createContext<OrderFilters | null>(null);

export function OrderFiltersProvider({ tenant, children }: { tenant: Tenant; children: ReactNode }) {
  const [onlyOpen, setOnlyOpen] = useState(false);

  function toggleOnlyOpen() {
    setOnlyOpen((previous) => !previous);
  }

  // tenant is a live prop from the parent; onlyOpen is state owned here.
  return (
    <OrderFiltersContext value={{ tenant, onlyOpen, toggleOnlyOpen }}>
      {children}
    </OrderFiltersContext>
  );
}



export function useOrderFilters() {
  const filters = useContext(OrderFiltersContext);

  if (filters === null) {
    throw new Error('useOrderFilters must be used inside an OrderFiltersProvider');
  }

  return filters;
}



