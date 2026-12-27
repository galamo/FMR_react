import { useEffect, useState } from 'react';
import { VitalsPanel } from '@shared/perf/vitalsPanel';
import { ProductPage } from './ProductPage';

export default function Ex2Demo() {
  const [promo, setPromo] = useState<string>();
  useEffect(() => {
    const timer = setTimeout(() => setPromo('Today: 20% off'), 1500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <>
      <ProductPage promo={promo} />
      <VitalsPanel only={['LCP', 'CLS']} />
    </>
  );
}
