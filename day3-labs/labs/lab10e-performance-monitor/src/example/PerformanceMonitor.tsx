import { Profiler, type ProfilerOnRenderCallback, type ReactNode } from 'react';

export interface SlowRender {
  id: string;
  phase: 'mount' | 'update' | 'nested-update';
  actualDuration: number;
  baseDuration: number;
}

interface PerformanceMonitorProps {
  id: string;
  children: ReactNode;
  /** Report renders longer than this. 16 ms is one frame on a 60 Hz screen, and React is not alone in that frame. */
  threshold?: number;
  onSlow?: (render: SlowRender) => void;
}

const warn = (render: SlowRender) => console.warn('Slow render', render);

/** The rule lives in one place. Every part of the app only gives an id. */
export function PerformanceMonitor({ id, children, threshold = 16, onSlow = warn }: PerformanceMonitorProps) {
  const onRender: ProfilerOnRenderCallback = (profilerId, phase, actualDuration, baseDuration) => {
    if (actualDuration > threshold) onSlow({ id: profilerId, phase, actualDuration, baseDuration });
  };
  return (
    <Profiler id={id} onRender={onRender}>
      {children}
    </Profiler>
  );
}
