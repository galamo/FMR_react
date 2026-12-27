import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { CommitPanel, createRenderLog } from '@shared/perf/renderLog';
import { FastDashboard, SlowDashboard } from './dashboards';

export function WithoutPage() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Intro kind="without" title="Every part renders on every key">
        Start a recording in the React <strong>Profiler</strong> tab, type “React”, stop. Five keys, five commits. Which part is the slowest? Does it use the search text?
      </Intro>
      <SlowDashboard log={log} />
      <CommitPanel log={log} />
    </>
  );
}

export function WithPage() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Intro kind="with" title="Only the parts that need the text render">
        Record the same five keys. The chart is grey in the Flamegraph: it did not render in this commit.
      </Intro>
      <FastDashboard log={log} />
      <CommitPanel log={log} />
    </>
  );
}

const VIEWS = [
  ['Commit bars', 'One bar for each time React changed the page. A tall yellow bar is a slow commit. Click it.', 'When was it slow?'],
  ['Flamegraph', 'The component tree of one commit. Wide and yellow is slow, blue-green is fast, grey did not render.', 'Which branch was slow?'],
  ['Ranked', 'The same commit as a list, slowest first.', 'Which component do I open first?'],
  ['Render duration', '“12ms of 85ms”: 12 for this component alone, 85 together with its children.', 'Is it me, or my children?'],
  ['Why did this render?', 'First mount, props changed (and which), state or hooks changed, context changed, the parent rendered.', 'What do I need to change?'],
] as const;

export function GuidePage() {
  return (
    <>
      <Intro kind="info" title="How to record">
        <ol>
          <li>Install React Developer Tools, open DevTools, choose the <strong>Profiler</strong> tab.</li>
          <li>Settings (the gear), Profiler: turn on “Record why each component rendered while profiling”.</li>
          <li>Press Record, do <strong>one</strong> action in the app, press Stop.</li>
          <li>Choose the tallest commit, open Ranked, click the first component.</li>
        </ol>
      </Intro>
      <Card title="What each part of the Profiler tells you">
        <table>
          <thead>
            <tr>
              <th>You see</th>
              <th>It means</th>
              <th>It answers</th>
            </tr>
          </thead>
          <tbody>
            {VIEWS.map(([name, meaning, question]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{meaning}</td>
                <td>{question}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
