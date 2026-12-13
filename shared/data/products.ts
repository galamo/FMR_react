import type { Product } from '../types';

export const products: readonly Product[] = [
  { sku: 'SKU-1001', name: 'Studio Headphones', category: 'audio', price: { amountCents: 14900, currency: 'USD' }, stock: 12, rating: 4.6 },
  { sku: 'SKU-1002', name: 'Bluetooth Speaker', category: 'audio', price: { amountCents: 7900, currency: 'USD' }, stock: 0, rating: 4.1 },
  { sku: 'SKU-1003', name: 'USB-C Cable 2m', category: 'cables', price: { amountCents: 1500, currency: 'USD' }, stock: 140, rating: 4.4 },
  { sku: 'SKU-1004', name: 'HDMI Cable 3m', category: 'cables', price: { amountCents: 1900, currency: 'USD' }, stock: 35, rating: 3.9 },
  { sku: 'SKU-1005', name: 'Portable SSD 1TB', category: 'storage', price: { amountCents: 10900, currency: 'USD' }, stock: 8, rating: 4.8 },
  { sku: 'SKU-1006', name: 'microSD Card 256GB', category: 'storage', price: { amountCents: 3400, currency: 'USD' }, stock: 60, rating: 4.5 },
  { sku: 'SKU-1007', name: 'Laptop Stand', category: 'accessories', price: { amountCents: 4500, currency: 'USD' }, stock: 22, rating: 4.3 },
  { sku: 'SKU-1008', name: 'Wireless Mouse', category: 'accessories', price: { amountCents: 2900, currency: 'USD' }, stock: 3, rating: 4.0 },
  { sku: 'SKU-1009', name: 'Mechanical Keyboard', category: 'accessories', price: { amountCents: 11900, currency: 'USD' }, stock: 15, rating: 4.7 },
  { sku: 'SKU-1010', name: 'USB-C Hub', category: 'cables', price: { amountCents: 5900, currency: 'USD' }, stock: 0, rating: 4.2 },
  { sku: 'SKU-1011', name: 'Noise-cancelling Earbuds', category: 'audio', price: { amountCents: 19900, currency: 'USD' }, stock: 5, rating: 4.5 },
  { sku: 'SKU-1012', name: 'External HDD 4TB', category: 'storage', price: { amountCents: 9900, currency: 'USD' }, stock: 17, rating: 4.2 },
];
