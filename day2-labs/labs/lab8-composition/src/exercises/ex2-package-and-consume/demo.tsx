import { Card } from '@shared/ui/Card';
import { ReturnsWidget } from './ReturnsWidget';

export default function Ex2Demo() {
  return (
    <Card title="Ex 2 · Package and consume">
      <ReturnsWidget />
      <p className="small muted">Click outside the search and press “/”: the search should get focus. Then run npm run lint:lab8.</p>
    </Card>
  );
}
