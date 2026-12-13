export type Timezone = 'UTC' | 'Local';
export type DateFormat = 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
export type Limit = 5 | 10 | 15;

export type SettingsState = {
  timezone: Timezone;
  dateFormat: DateFormat;
  limit: Limit;
};

export type SettingsAction =
  | { type: 'SET_TIMEZONE'; payload: Timezone }
  | { type: 'SET_DATE_FORMAT'; payload: DateFormat }
  | { type: 'SET_LIMIT'; payload: Limit };

export const TIMEZONES: readonly Timezone[] = ['UTC', 'Local'];
export const DATE_FORMATS: readonly DateFormat[] = ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'];
export const LIMITS: readonly Limit[] = [5, 10, 15];

/** Format an ISO instant in the chosen zone and order. */
export function formatDate(iso: string, timezone: Timezone, format: DateFormat): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone === 'UTC' ? 'UTC' : undefined,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const [y, m, d] = [get('year'), get('month'), get('day')];
  if (format === 'MM/DD/YYYY') return `${m}/${d}/${y}`;
  if (format === 'DD/MM/YYYY') return `${d}/${m}/${y}`;
  return `${y}-${m}-${d}`;
}
