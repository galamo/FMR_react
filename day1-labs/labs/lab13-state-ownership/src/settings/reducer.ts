import type { SettingsAction, SettingsState } from './types';

export const initialSettings: SettingsState = { timezone: 'UTC', dateFormat: 'YYYY-MM-DD', limit: 5 };

export function settingsReducer(state: SettingsState, action: SettingsAction): SettingsState {
  switch (action.type) {
    case 'SET_TIMEZONE':
      return { ...state, timezone: action.payload };
    case 'SET_DATE_FORMAT':
      return { ...state, dateFormat: action.payload };
    case 'SET_LIMIT':
      return { ...state, limit: action.payload };
    default:
      return state;
  }
}
