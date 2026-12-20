import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const boxStyle = { height: 'auto', transition: 'height 0.2s', borderRadius: 8, padding: '0.75rem', overflow: 'hidden' } as const;

/** ❌ for DOM sizing: useEffect runs AFTER paint. The browser paints `auto`, then the box grows. */
export function EffectBox() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // CSS cannot animate from `auto`, so pin the painted height first, then grow: you see the frame that was already painted.
    el.style.height = `${el.offsetHeight}px`;
    void el.offsetHeight; // force layout
    el.style.height = '250px';

    function getDataFromApi(){
      // const data = await getData
      // setState(data)
    }
    getDataFromApi()
  }, []);

  
  return (
    <div>
      <h3>useEffect</h3>
      <div ref={ref} style={{ ...boxStyle, background: '#cfe8ff', color: '#0b2540' }}>
        Painted at <code>auto</code> first, then grows to 250px.
      </div>
    </div>
  );
}

/** ✅ useLayoutEffect runs after the DOM update but BEFORE paint: the first frame is already 250px. */
export function LayoutEffectBox() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (ref.current) ref.current.style.height = '250px';
  }, []);
  return (
    <div>
      <h3>useLayoutEffect</h3>
      <div ref={ref} style={{ ...boxStyle, background: '#d4f5df', color: '#0b3017' }}>
        Already 250px on the first paint. No animation.
      </div>
    </div>
  );
}

export function LayoutCompare({ show }: { show: 'effect' | 'layout' | 'both' }) {
  const [run, setRun] = useState(0);
  return (
    <section className="card stack" aria-label="Layout versus effect">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>Layout versus effect</h2>
        <button type="button" className="btn" onClick={() => setRun((r) => r + 1)}>
          Remount boxes
        </button>
      </div>
      <div className="grid-2" key={run}>
        {show !== 'layout' && <EffectBox />}
        {show !== 'effect' && <LayoutEffectBox />}
      </div>
    </section>
  );
}
