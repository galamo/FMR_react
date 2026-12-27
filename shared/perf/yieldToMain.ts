type SchedulerWithYield = { yield?: () => Promise<void> };

/** End this task, so the browser can paint and handle input. Then continue. Safari has no scheduler.yield. */
export function yieldToMain(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: SchedulerWithYield }).scheduler;
  if (scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}
