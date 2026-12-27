import { useEffect, useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { VitalsPanel } from '@shared/perf/vitalsPanel';

const HERO = '/hero.jpg';
const heroStyle = { width: '100%', height: 'auto', display: 'block', borderRadius: 8 } as const;

/** Without: the browser learns about the image only after JavaScript and a request. */
function LateHero() {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    // Stands for an API call that returns the image address.
    const timer = setTimeout(() => setSrc(HERO), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={{ aspectRatio: '1200 / 500' }}>
      {src && <img src={src} width={1200} height={500} alt="New headphones" style={heroStyle} />}
    </div>
  );
}

/** With: the address is known on the first render, and the browser is told that it matters. */
function EarlyHero() {
  return <img src={HERO} width={1200} height={500} alt="New headphones" fetchPriority="high" style={heroStyle} />;
}

export function LcpWithoutPage() {
  return (
    <>
      <Intro kind="without" title="LCP: the big image is found late">
        The image address comes from a slow request. Look at <code>resourceLoadDelay</code>: the browser waited before it even started to download.
      </Intro>
      <VitalsPanel only={['LCP']} />
      <Card title="Shop home">
        <LateHero />
      </Card>
    </>
  );
}

export function LcpWithPage() {
  return (
    <>
      <Intro kind="with" title="LCP: the big image is requested at once">
        The same image, known on the first render. Press “Reload and measure again”: LCP is measured once per page load.
      </Intro>
      <VitalsPanel only={['LCP']} />
      <Card title="Shop home">
        <EarlyHero />
      </Card>
    </>
  );
}
