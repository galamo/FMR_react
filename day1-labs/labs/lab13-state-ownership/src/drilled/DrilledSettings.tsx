import { useState } from 'react';
import { PREVIEW_ITEMS } from '../data';
import { DATE_FORMATS, formatDate, LIMITS, TIMEZONES, type DateFormat, type Limit, type Timezone } from '../settings/types';

type SettingsProps = {
  timezone: Timezone;
  dateFormat: DateFormat;
  limit: Limit;
};

/**
 * ❌ Prop drilling: three separate useStates at the top, passed through two layers that do not
 * use them. Add a fourth setting and you edit every component on the way down.
 */
export function DrilledSettings() {
  const [timezone, setTimezone] = useState<Timezone>('UTC');
  const [dateFormat, setDateFormat] = useState<DateFormat>('YYYY-MM-DD');
  const [limit, setLimit] = useState<Limit>(5);

  return (
    <section className="card stack" aria-label="Settings (prop drilling)">
      <h2>
        Settings <span className="badge badge-danger">prop drilling</span>
      </h2>
      <div className="row" style={{ alignItems: 'end' }}>
        <label className="field">
          Timezone
          <select value={timezone} onChange={(e) => setTimezone(e.target.value as Timezone)}>
            {TIMEZONES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Date format
          <select value={dateFormat} onChange={(e) => setDateFormat(e.target.value as DateFormat)}>
            {DATE_FORMATS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <label className="field">
          How many
          <select value={limit} onChange={(e) => setLimit(Number(e.target.value) as Limit)}>
            {LIMITS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Layout timezone={timezone} dateFormat={dateFormat} limit={limit} />
    </section>
  );
}

/** Does not use the settings. Forwards them anyway. */
function Layout(props: SettingsProps) {
  return (
    <div className="callout callout-info">
      <PreviewSection {...props} />
    </div>
  );
}

/** Does not use the settings either. Forwards them anyway. */
function PreviewSection(props: SettingsProps) {
  return <DrilledPreview {...props} />;
}

function DrilledPreview({ timezone, dateFormat, limit }: SettingsProps) {
  return (
    <ul>
      {PREVIEW_ITEMS.slice(0, limit).map((item) => (
        <li key={item.id}>
          {item.title} · <code>{formatDate(item.iso, timezone, dateFormat)}</code>
        </li>
      ))}
    </ul>
  );
}
