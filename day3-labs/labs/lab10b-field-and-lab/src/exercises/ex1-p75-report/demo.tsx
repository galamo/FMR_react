import { Card } from '@shared/ui/Card';
import { simulateVisits } from '../../example/visits';
import { reportByDevice } from './report';

const VISITS = simulateVisits(1000);

export default function Ex1Demo() {
  return (
    <Card title="p75 for each device">
      <table>
        <thead>
          <tr>
            <th>Device</th>
            <th className="num">Visits</th>
            <th className="num">LCP</th>
            <th className="num">INP</th>
            <th className="num">CLS</th>
            <th>Passes</th>
          </tr>
        </thead>
        <tbody>
          {reportByDevice(VISITS).map((row) => (
            <tr key={row.device}>
              <td>{row.device}</td>
              <td className="num">{row.visits}</td>
              <td className="num">{row.LCP} ms</td>
              <td className="num">{row.INP} ms</td>
              <td className="num">{row.CLS}</td>
              <td>{row.passes ? 'yes' : 'no'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="demo-note">Question for the class: which device would you fix first, and which metric?</p>
    </Card>
  );
}
