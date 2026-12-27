import { useEffect, useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { VitalsPanel } from '@shared/perf/vitalsPanel';

const BANNER_HEIGHT = 320;

function Banner() {
  return (
    <div className="callout callout-info" style={{ height: BANNER_HEIGHT }}>
      <strong>Free shipping today</strong>
    </div>
  );
}

/** More than 500 ms after the click that opened this page: earlier shifts would not count. */
function useLateBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);
  return ready;
}

function Products() {
  return (
    <Card title="Products">
      <ul style={{ minHeight: 400 }}>
        {['Headphones', 'USB-C cable', 'Laptop stand', 'Webcam', 'Keyboard', 'Mouse'].map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </Card>
  );
}

export function ClsWithoutPage() {
  const ready = useLateBanner();
  return (
    <>
      <Intro kind="without" title="CLS: the banner pushes the page down">
        Reload and wait. The banner arrives late and everything under it moves.
      </Intro>
      {ready && <Banner />}
      <Products />
      <VitalsPanel only={['CLS']} />
    </>
  );
}

export function ClsWithPage() {
  const ready = useLateBanner();
  return (
    <>
      <Intro kind="with" title="CLS: the space is kept from the start">
        Reload and wait. The banner arrives at the same time, inside a box that already has its height.
      </Intro>
      <div style={{ minHeight: BANNER_HEIGHT }}>{ready && <Banner />}</div>
      <Products />
      <VitalsPanel only={['CLS']} />
    </>
  );
}
