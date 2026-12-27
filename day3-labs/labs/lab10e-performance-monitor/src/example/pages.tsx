import { Profiler, useSyncExternalStore } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { ms } from '@shared/perf/renderLog';
import { PerformanceMonitor } from './PerformanceMonitor';
import { getSlowRenders, reportSlowRender, subscribe } from './slowRenders';
import { AnalyticsChart, Sidebar, UsersTable } from './widgets';
import { withProfiler } from './withProfiler';

function SlowRenders() {
  const renders = useSyncExternalStore(subscribe, getSlowRenders);
  return (
    <Card title="Slow renders reported">
      {renders.length === 0 && <p className="muted">None yet. Press the buttons a few times.</p>}
      <ul className="list-plain">
        {renders.map((render, i) => (
          <li key={i}>
            <span className="badge badge-danger">{render.id}</span> {render.phase}, {ms(render.actualDuration)}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function WithoutPage() {
  return (
    <>
      <Intro kind="without" title="The same rule, written again and again">
        Three Profilers, three copies of the callback. One of them already has a different limit. Is that on purpose?
      </Intro>
      <Card title="Dashboard">
        <div className="row">
          <Profiler id="UsersTable" onRender={(id, phase, actualDuration, baseDuration) => {
            if (actualDuration > 16) reportSlowRender({ id, phase, actualDuration, baseDuration });
          }}>
            <UsersTable title="Users" />
          </Profiler>
          <Profiler id="AnalyticsChart" onRender={(id, phase, actualDuration, baseDuration) => {
            if (actualDuration > 61) reportSlowRender({ id, phase, actualDuration, baseDuration });
          }}>
            <AnalyticsChart title="Chart" />
          </Profiler>
          <Profiler id="Sidebar" onRender={(id, phase, actualDuration, baseDuration) => {
            if (actualDuration > 16) reportSlowRender({ id, phase, actualDuration, baseDuration });
          }}>
            <Sidebar title="Sidebar" />
          </Profiler>
        </div>
      </Card>
      <SlowRenders />
    </>
  );
}

export function MonitorPage() {
  return (
    <>
      <Intro kind="with" title="PerformanceMonitor: one rule, used three times">
        Press Users twice: every second render takes 40 ms and is reported. The chart takes 25 ms and has its own limit of 30.
      </Intro>
      <Card title="Dashboard">
        <div className="row">
          <PerformanceMonitor id="UsersTable" onSlow={reportSlowRender}>
            <UsersTable title="Users" />
          </PerformanceMonitor>
          <PerformanceMonitor id="AnalyticsChart" threshold={30} onSlow={reportSlowRender}>
            <AnalyticsChart title="Chart" />
          </PerformanceMonitor>
          <PerformanceMonitor id="Sidebar" onSlow={reportSlowRender}>
            <Sidebar title="Sidebar" />
          </PerformanceMonitor>
        </div>
      </Card>
      <SlowRenders />
    </>
  );
}

// Outside the component: one new type, created once.
// The id is written out: a production build makes function names shorter (UsersTable becomes something like "vc").
const MeasuredUsers = withProfiler(UsersTable, { id: 'UsersTable', onSlow: reportSlowRender });
const MeasuredChart = withProfiler(AnalyticsChart, { id: 'AnalyticsChart', threshold: 30, onSlow: reportSlowRender });

export function HocPage() {
  return (
    <>
      <Intro kind="with" title="withProfiler: the component arrives already measured">
        The page does not know about measuring. In React DevTools, Components, look for <code>withProfiler(UsersTable)</code>.
      </Intro>
      <Card title="Dashboard">
        <div className="row">
          <MeasuredUsers title="Users" />
          <MeasuredChart title="Chart" />
        </div>
      </Card>
      <SlowRenders />
      <Card title="Which one do I choose?">
        <table>
          <thead>
            <tr>
              <th />
              <th>PerformanceMonitor</th>
              <th>withProfiler (HOC)</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">You write it</th><td>around the place where it is used</td><td>once, next to the component</td></tr>
            <tr><th scope="row">It measures</th><td>one place, also several components together</td><td>every place that uses the component</td></tr>
            <tr><th scope="row">Good for</th><td>most cases</td><td>a shared component library</td></tr>
          </tbody>
        </table>
      </Card>
    </>
  );
}
