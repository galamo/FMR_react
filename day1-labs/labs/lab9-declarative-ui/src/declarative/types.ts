export type Task = { id: string; title: string; done: boolean };

export const INITIAL_TASKS: readonly Task[] = [
  { id: 't1', title: 'Write the agenda', done: false },
  { id: 't2', title: 'Review props', done: true },
];
