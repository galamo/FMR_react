export interface OrderPageApi {
  getOrder: (id: string) => Promise<{ id: string; customerId: string }>;
  getCustomer: (customerId: string) => Promise<{ name: string }>;
  getNotes: (orderId: string) => Promise<string[]>;
  getProducts: () => Promise<string[]>;
}

export interface OrderPageData {
  order: { id: string; customerId: string };
  customer: { name: string };
  notes: string[];
  products: string[];
}

// TODO: four requests, one after the other. In the Network tab it is a staircase with four steps.
// Only one request really needs the answer of another one. Which one?
// Start everything as early as possible: two steps are enough.
export async function loadOrderPage(orderId: string, api: OrderPageApi): Promise<OrderPageData> {
  const order = await api.getOrder(orderId);
  const customer = await api.getCustomer(order.customerId);
  const notes = await api.getNotes(orderId);
  const products = await api.getProducts();
  return { order, customer, notes, products };
}
