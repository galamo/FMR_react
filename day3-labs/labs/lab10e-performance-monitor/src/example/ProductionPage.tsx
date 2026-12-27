import { Profiler, useEffect, useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { createRenderLog, useRenderLog, type RenderLog } from '@shared/perf/renderLog';

function Clock() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  return <p>Seconds: {seconds}</p>;
}

function ProfilingStatus({ log }: { log: RenderLog }) {
  const calls = useRenderLog(log).length;
  return (
    <>
      <p>
        Mode: <strong>{import.meta.env.MODE}</strong>. onRender was called <strong className="count">{calls}</strong> times.
      </p>
      <p className={`callout ${calls > 0 ? 'callout-success' : 'callout-danger'}`}>
        {calls > 0 ? 'Profiling is on in this build.' : 'Profiling is off in this build: the callback is never called.'}
      </p>
    </>
  );
}

export function ProductionPage() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Intro kind="info" title="Does the Profiler work in production?">
        Not in a normal build. Run the two builds from the README and open this page in each one.
      </Intro>
      <Card title="This build">
        <Profiler id="clock" onRender={log.onRender}>
          <Clock />
        </Profiler>
        <ProfilingStatus log={log} />
      </Card>
    </>
  );
}
