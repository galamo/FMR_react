import { useEffect, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { busyWait, Heartbeat } from '@shared/ui/perf';
import { yieldToMain } from '@shared/perf/yieldToMain';

const ORDERS = 60;
const checkOrder = () => busyWait(8);

/** The browser tells us about every task longer than 50 ms (Chrome and Edge). */
function useLongTasks() {
  const [tasks, setTasks] = useState<readonly number[]>([]);
  useEffect(() => {
    if (!PerformanceObserver.supportedEntryTypes?.includes('longtask')) return;
    const observer = new PerformanceObserver((list) => {
      const durations = list.getEntries().map((entry) => Math.round(entry.duration));
      setTasks((old) => [...old, ...durations]);
    });
    observer.observe({ type: 'longtask' });
    return () => observer.disconnect();
  }, []);
  return tasks;
}

function LongTasks() {
  const tasks = useLongTasks();
  return (
    <Card title="Long tasks since this page opened" actions={<Heartbeat />}>
      <p>
        <span className="big-number">{tasks.length}</span> {tasks.length > 0 && <>longest: {Math.max(...tasks)} ms</>}
      </p>
    </Card>
  );
}

export function LongTaskPage() {
  const [checked, setChecked] = useState(0);
  return (
    <>
      <Intro kind="without" title="One long task">
        60 orders, 8 ms each, in one loop. In the Performance panel it is one block with a red corner. The dot stops.
      </Intro>
      <Card title="Check all orders">
        <Button
          onClick={() => {
            for (let i = 0; i < ORDERS; i++) checkOrder();
            setChecked(ORDERS);
          }}
        >
          Check {ORDERS} orders
        </Button>
        <p>{checked} checked</p>
      </Card>
      <LongTasks />
    </>
  );
}

export function ShortTasksPage() {
  const [checked, setChecked] = useState(0);
  return (
    <>
      <Intro kind="with" title="Many short tasks">
        The same work with <code>yieldToMain()</code>. The total time is about the same, but the page keeps moving.
      </Intro>
      <Card title="Check all orders">
        <Button
          onClick={async () => {
            for (let i = 0; i < ORDERS; i++) {
              checkOrder();
              setChecked(i + 1);
              await yieldToMain();
            }
          }}
        >
          Check {ORDERS} orders
        </Button>
        <p>{checked} checked</p>
      </Card>
      <LongTasks />
    </>
  );
}
