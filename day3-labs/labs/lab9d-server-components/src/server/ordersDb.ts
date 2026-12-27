import 'server-only'; // the build fails if a Client Component imports this file
import { orders } from '@shared/data/orders';
import type { Order } from '@shared/types';

/** Stand-in for a database. It lives in the server's memory and resets when you restart the lab. */
const notes = new Map<string, string[]>([['ORD-2041', ['Customer asked for gift wrapping']]]);

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function findOrders(): Promise<readonly Order[]> {
  await pause(200);
  return orders;
}

export async function findNotes(orderId: string): Promise<readonly string[]> {
  await pause(100);
  return notes.get(orderId) ?? [];
}

export async function insertNote(orderId: string, text: string): Promise<void> {
  await pause(600);
  notes.set(orderId, [...(notes.get(orderId) ?? []), text]);
}
