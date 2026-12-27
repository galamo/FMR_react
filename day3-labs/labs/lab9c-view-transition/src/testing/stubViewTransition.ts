/**
 * jsdom has no View Transitions. This stub does the minimum React needs, and records
 * the types and the classes of every transition so tests can read them.
 */
export interface RecordedTransition {
  types: string[];
  /** view-transition-class values set on the old and the new DOM. */
  oldClasses: string[];
  newClasses: string[];
}

type Style = CSSStyleDeclaration & { viewTransitionClass?: string };

function classes(): string[] {
  return [...document.querySelectorAll<HTMLElement>('*')].map((el) => (el.style as Style).viewTransitionClass ?? '').filter(Boolean);
}

export function installViewTransitionStub(): RecordedTransition[] {
  const recorded: RecordedTransition[] = [];
  const done = Promise.resolve();

  const startViewTransition = (input: { update: () => unknown; types?: string[] | null } | (() => unknown)) => {
    const { update, types } = typeof input === 'function' ? { update: input, types: null } : input;
    const oldClasses = classes();
    void update();
    recorded.push({ types: [...(types ?? [])], oldClasses, newClasses: classes() });
    return { ready: done, finished: done, updateCallbackDone: done, skipTransition() {} };
  };

  Object.defineProperty(document, 'startViewTransition', { value: startViewTransition, configurable: true });
  Object.defineProperty(document, 'fonts', { value: { status: 'loaded', ready: done }, configurable: true });
  document.documentElement.getAnimations = () => [];
  Element.prototype.animate ??= () => ({ cancel() {} }) as unknown as Animation;
  return recorded;
}

export function removeViewTransitionStub(): void {
  Reflect.deleteProperty(document, 'startViewTransition');
}
