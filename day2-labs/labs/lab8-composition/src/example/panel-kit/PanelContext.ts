import { createContext, use } from 'react';

export type Density = 'comfortable' | 'compact';

/** What the slots (Header, Body, Actions) need from their Panel. Internal: not exported from index.ts. */
export interface PanelContextValue {
  density: Density;
  headingLevel: 2 | 3 | 4;
  headingId: string;
  bodyId: string;
  open: boolean;
  /** undefined when the panel is not collapsible */
  toggle: (() => void) | undefined;
}

export const PanelContext = createContext<PanelContextValue | null>(null);

export function usePanel(slot: string): PanelContextValue {
  const value = use(PanelContext);
  if (!value) throw new Error(`<Panel.${slot}> must be rendered inside <Panel>.`);
  return value;
}
