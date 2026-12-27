import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import './checkout.css';

const STEPS = [
  { title: 'Address', text: 'Ship to 12 Herzl St, Givatayim' },
  { title: 'Delivery', text: 'Courier, arrives tomorrow' },
  { title: 'Payment', text: 'Card ending in 4242' },
] as const;

export function Checkout() {
  const [index, setIndex] = useState(0);
  const step = STEPS[index] ?? STEPS[0];

  // TODO 1: make each move a Transition, and say which one it is: 'step-next' or 'step-back'.
  const next = () => setIndex(index + 1);
  const back = () => setIndex(index - 1);

  return (
    <Card title={`Checkout · step ${index + 1} of ${STEPS.length}`}>
      {/* TODO 2: wrap the step in <ViewTransition>. The CSS classes are ready in checkout.css:
          next: step-out-left and step-in-right · back: step-out-right and step-in-left */}
      <div key={index} className="checkout-step">
        <h3>{step.title}</h3>
        <p>{step.text}</p>
      </div>
      <div className="row">
        <Button disabled={index === 0} onClick={back}>
          Back
        </Button>
        <Button variant="primary" disabled={index === STEPS.length - 1} onClick={next}>
          Next
        </Button>
      </div>
    </Card>
  );
}
