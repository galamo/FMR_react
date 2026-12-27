import { Card } from '@shared/ui/Card';
import { rate, slowestPart, type InpParts, type VitalName } from './metrics';

const VALUES: [VitalName, number][] = [
  ['LCP', 2500],
  ['LCP', 3100],
  ['INP', 640],
  ['CLS', 0.02],
  ['CLS', 0.3],
];
const CLICK: InpParts = { inputDelay: 12, processingDuration: 410, presentationDelay: 38 };

export default function Ex1Demo() {
  return (
    <Card title="Read the metric">
      <table>
        <thead>
          <tr>
            <th>Metric</th>
            <th className="num">Value</th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {VALUES.map(([name, value]) => (
            <tr key={`${name}-${value}`}>
              <td>{name}</td>
              <td className="num">{value}</td>
              <td>{rate(name, value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="demo-note">
        A click with input delay 12, processing 410, presentation 38. Slowest part: <strong>{slowestPart(CLICK)}</strong>
      </p>
    </Card>
  );
}
