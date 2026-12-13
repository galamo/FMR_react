import { DATE_FORMATS, LIMITS, TIMEZONES, type DateFormat, type Limit, type Timezone } from './types';
import { useSettings } from './useSettings';

export function SettingsForm() {
  const { state, dispatch } = useSettings();
  return (
    <div className="row" style={{ alignItems: 'end' }}>
      <label className="field">
        Timezone
        <select value={state.timezone} onChange={(e) => dispatch({ type: 'SET_TIMEZONE', payload: e.target.value as Timezone })}>
          {TIMEZONES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="field">
        Date format
        <select value={state.dateFormat} onChange={(e) => dispatch({ type: 'SET_DATE_FORMAT', payload: e.target.value as DateFormat })}>
          {DATE_FORMATS.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <label className="field">
        How many
        <select value={state.limit} onChange={(e) => dispatch({ type: 'SET_LIMIT', payload: Number(e.target.value) as Limit })}>
          {LIMITS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
