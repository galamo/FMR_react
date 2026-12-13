import { useReducer, type ReactNode } from 'react';
import { SettingsContext } from './context';
import { initialSettings, settingsReducer } from './reducer';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(settingsReducer, initialSettings);
  // React 19: the context itself is the provider (no `.Provider`).
  return <SettingsContext value={{ state, dispatch }}>{children}</SettingsContext>;
}
