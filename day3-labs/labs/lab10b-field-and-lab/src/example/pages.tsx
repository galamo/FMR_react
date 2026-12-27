import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { VitalsPanel } from '@shared/perf/vitalsPanel';
import { percentile, simulateVisits, type Device } from './visits';

const VISITS = simulateVisits(1000);
const LAB_RUN = { LCP: 1180, TBT: 40, CLS: 0.02 };
const GOOD_LCP = 2500;

export function LabOnlyPage() {
  return (
    <>
      <Intro kind="without" title="Lab data only: one visit, on my laptop">
        One Lighthouse run on a fast computer. Everything is green, so the team ships.
      </Intro>
      <Card title="Lighthouse, one run (example numbers)">
        <div className="row">
          <div><span className="big-number rate-good">{LAB_RUN.LCP} ms</span> LCP</div>
          <div><span className="big-number rate-good">{LAB_RUN.TBT} ms</span> TBT</div>
          <div><span className="big-number rate-good">{LAB_RUN.CLS}</span> CLS</div>
        </div>
        <p className="demo-note">There is no INP here: a page-load run has no user who clicks. TBT is the stand-in.</p>
      </Card>
    </>
  );
}

function Histogram({ values, limit }: { values: readonly number[]; limit: number }) {
  const step = 500;
  const bins = Array.from({ length: 18 }, (_, i) => values.filter((v) => v >= i * step && v < (i + 1) * step).length);
  const max = Math.max(...bins);
  return (
    <svg viewBox="0 0 720 200" role="img" aria-label="LCP of all visits, in steps of 500 ms">
      {bins.map((count, i) => (
        <g key={i}>
          <rect x={i * 40 + 2} width={36} y={170 - (count / max) * 150} height={(count / max) * 150} fill={i * step < limit ? 'var(--success)' : 'var(--danger)'} />
          {i % 2 === 0 && (
            <text x={i * 40} y={190} fontSize={13} fill="var(--muted)">
              {(i * step) / 1000} s
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function FieldPage() {
  const [device, setDevice] = useState<Device | 'all'>('all');
  const values = VISITS.filter((visit) => device === 'all' || visit.device === device).map((visit) => visit.LCP);
  return (
    <>
      <Intro kind="with" title="Field data: every visit, on every device">
        1,000 simulated visits. The median looks fine. p75 is the value Google uses: 75% of the visits are this fast or faster.
      </Intro>
      <Card title="LCP of real visits (simulated)">
        <label className="row">
          Device
          <select value={device} onChange={(event) => setDevice(event.target.value as Device | 'all')}>
            <option value="all">All</option>
            <option value="phone">Phone</option>
            <option value="laptop">Laptop</option>
          </select>
        </label>
        <Histogram values={values} limit={GOOD_LCP} />
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th className="num">LCP</th>
              <th>Good? (up to 2500 ms)</th>
            </tr>
          </thead>
          <tbody>
            {([['Median (p50)', 50], ['p75', 75], ['p95', 95]] as const).map(([name, p]) => {
              const value = percentile(values, p);
              return (
                <tr key={name}>
                  <td>{name}</td>
                  <td className="num">{value} ms</td>
                  <td>{value <= GOOD_LCP ? 'yes' : 'no'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}

export function LivePage() {
  return (
    <>
      <Intro kind="info" title="web-vitals: your own field data">
        The library runs in the user’s browser. Click around, then open the Console: <code>metric</code> is the object you would send to your server.
      </Intro>
      <VitalsPanel />
      <Card title="The fields of a metric">
        <table>
          <tbody>
            {[
              ['name', 'LCP, INP, CLS, FCP or TTFB'],
              ['value', 'the current value'],
              ['delta', 'the change since the last report'],
              ['rating', 'good, needs-improvement or poor'],
              ['id', 'one id for this metric in this page view: use it to replace old values'],
              ['navigationType', 'navigate, reload, back-forward, prerender…'],
              ['entries', 'the browser entries behind the number'],
              ['attribution', 'why: the element and the parts (only from web-vitals/attribution)'],
            ].map(([field, meaning]) => (
              <tr key={field}>
                <th scope="row"><code>{field}</code></th>
                <td>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
