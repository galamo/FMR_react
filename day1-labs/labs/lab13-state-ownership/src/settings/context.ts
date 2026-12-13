import { createContext, type Dispatch } from 'react';
import type { SettingsAction, SettingsState } from './types';

export type SettingsContextValue = { state: SettingsState; dispatch: Dispatch<SettingsAction> };

export const SettingsContext = createContext<SettingsContextValue | null>(null);
