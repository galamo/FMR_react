import { useSyncExternalStore } from 'react';
import {
  onCLS,
  onINP,
  onLCP,
  type CLSMetricWithAttribution,
  type INPMetricWithAttribution,
  type LCPMetricWithAttribution,
} from 'web-vitals/attribution';
import './perf.css';

type Vital = LCPMetricWithAttribution | INPMetricWithAttribution | CLSMetricWithAttribution;
type Vitals = Partial<Record<Vital['name'], Vital>>;

let current: Vitals = {};
let started = false;
const listeners = new Set<() => void>();

function save(metric: Vital) {
  current = { ...current, [metric.name]: metric };
  listeners.forEach((listener) => listener());
}

/** Call once, at startup. reportAllChanges is for this live panel; leave it out in production. */
export function startVitals() {
  if (started) return;
  started = true;
  const options = { reportAllChanges: true };
  onLCP(save, options);
  onINP(save, { ...options, durationThreshold: 16 });
  onCLS(save, options);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const ms = (value: number | undefined) => (value === undefined ? '' : `${Math.round(value)} ms`);

/** The attribution fields: which element, and which part of the time. */
function details(metric: Vital): [string, string][] {
  if (metric.name === 'LCP') {
    const a = metric.attribution;
    return [
      ['target', a.target ?? ''],
      ['timeToFirstByte', ms(a.timeToFirstByte)],
      ['resourceLoadDelay', ms(a.resourceLoadDelay)],
      ['resourceLoadDuration', ms(a.resourceLoadDuration)],
      ['elementRenderDelay', ms(a.elementRenderDelay)],
    ];
  }
  if (metric.name === 'INP') {
    const a = metric.attribution;
    return [
      ['interactionTarget', a.interactionTarget],
      ['interactionType', a.interactionType],
      ['inputDelay', ms(a.inputDelay)],
      ['processingDuration', ms(a.processingDuration)],
      ['presentationDelay', ms(a.presentationDelay)],
    ];
  }
  const a = metric.attribution;
  return [
    ['largestShiftTarget', a.largestShiftTarget ?? ''],
    ['largestShiftValue', a.largestShiftValue?.toFixed(3) ?? ''],
    ['largestShiftTime', ms(a.largestShiftTime)],
  ];
}

const HINT = { LCP: 'Reload the page to measure', INP: 'Click or type. The value appears after your next click.', CLS: 'Nothing moved yet' } as const;

export function VitalsPanel({ only }: { only?: readonly Vital['name'][] }) {
  const vitals = useSyncExternalStore(subscribe, () => current);
  const names = only ?? (['LCP', 'INP', 'CLS'] as const);
  return (
    <section className="card" aria-label="Web vitals">
      <header className="card-header">
        <h2>Measured in this page</h2>
        <button type="button" className="btn" onClick={() => location.reload()}>
          Reload and measure again
        </button>
      </header>
      <div className="vitals">
        {names.map((name) => {
          const metric = vitals[name];
          return (
            <div key={name} className="vital">
              <strong>{name}</strong>
              {metric ? (
                <>
                  <div className={`big-number rate-${metric.rating}`}>{name === 'CLS' ? metric.value.toFixed(3) : ms(metric.value)}</div>
                  <span className={`small rate-${metric.rating}`}>{metric.rating}</span>
                  <dl>
                    {details(metric).map(([field, value]) => (
                      <div key={field} style={{ display: 'contents' }}>
                        <dt>{field}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <p className="muted small">{HINT[name]}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
