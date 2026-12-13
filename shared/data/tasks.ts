import type { Task } from '../types';

export const tasks: readonly Task[] = [
  { id: 'T-1', title: 'Restock USB-C cables', status: 'todo', priority: 'medium', assignee: 'Noa', createdAt: '2026-12-01' },
  { id: 'T-2', title: 'Refund ORD-2045', status: 'todo', priority: 'high', assignee: 'Dan', createdAt: '2026-12-02' },
  { id: 'T-3', title: 'Update speaker photos', status: 'todo', priority: 'low', assignee: 'Maya', createdAt: '2026-12-03' },
  { id: 'T-4', title: 'Call supplier about SSD delay', status: 'doing', priority: 'high', assignee: 'Noa', createdAt: '2026-12-03' },
  { id: 'T-5', title: 'Write holiday banner copy', status: 'doing', priority: 'medium', assignee: 'Maya', createdAt: '2026-12-04' },
  { id: 'T-6', title: 'Audit HDMI cable stock', status: 'doing', priority: 'low', assignee: 'Dan', createdAt: '2026-12-05' },
  { id: 'T-7', title: 'Ship ORD-2042', status: 'done', priority: 'high', assignee: 'Dan', createdAt: '2026-11-28' },
  { id: 'T-8', title: 'Fix typo on keyboard page', status: 'done', priority: 'low', assignee: 'Maya', createdAt: '2026-11-29' },
];
