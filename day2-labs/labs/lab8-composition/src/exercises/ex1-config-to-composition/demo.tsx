import { Card } from '@shared/ui/Card';
import { Usages } from './usages';

export default function Ex1Demo() {
  return (
    <Card title="Ex 1 · From config props to composition">
      <Usages />
      <p className="small muted">Try it with the keyboard only (Tab, Enter, Space). Then check the accessibility tree in DevTools.</p>
    </Card>
  );
}
