import { useEffect, useState } from 'react';
import { onCLS, onINP, onLCP } from 'web-vitals';
import { Card } from '@shared/ui/Card';
import { createVitalsReporter, type MetricReport } from './reporter';

export default function Ex2Demo() {
  const [sent, setSent] = useState<MetricReport[][]>([]);

  useEffect(() => {
    // In production: navigator.sendBeacon('/vitals', JSON.stringify(metrics))
    const reporter = createVitalsReporter((metrics) => setSent((all) => [...all, metrics]));
    const options = { reportAllChanges: true };
    onLCP(reporter.add, options);
    onINP(reporter.add, options);
    onCLS(reporter.add, options);
    return reporter.stop;
  }, []);

  return (
    <Card title="Messages to the server">
      <p>Click a few times, go to another browser tab, and come back.</p>
      <button type="button" className="btn">
        Click me
      </button>
      <ol>
        {sent.map((metrics, i) => (
          <li key={i}>
            <code>{metrics.map((metric) => `${metric.name} ${metric.value.toFixed(2)}`).join(' · ')}</code>
          </li>
        ))}
      </ol>
    </Card>
  );
}
