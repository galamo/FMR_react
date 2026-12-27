import { Card } from '@shared/ui/Card';
import { classify, FEATURES } from './classify';
import { hosts } from './hosts';

const badge = { use: 'badge badge-success', 'use with fallback': 'badge badge-warning', avoid: 'badge badge-danger' } as const;

export default function Ex1Demo() {
  return (
    <Card title="Which feature is safe where?">
      <table>
        <thead>
          <tr>
            <th scope="col">Host</th>
            {FEATURES.map((feature) => (
              <th key={feature} scope="col">
                {feature}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.values(hosts).map((host) => (
            <tr key={host.name}>
              <th scope="row">{host.name}</th>
              {FEATURES.map((feature) => {
                const verdict = classify(feature, host);
                return (
                  <td key={feature}>
                    <span className={badge[verdict]}>{verdict}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
