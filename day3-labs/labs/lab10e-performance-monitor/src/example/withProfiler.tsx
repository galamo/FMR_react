import type { ComponentType } from 'react';
import { PerformanceMonitor, type SlowRender } from './PerformanceMonitor';

interface WithProfilerOptions {
  /** Default: the name of the function. Write it out if you profile a production build, where names are minified. */
  id?: string;
  threshold?: number;
  onSlow?: (render: SlowRender) => void;
}

/**
 * A higher-order component: it takes a component and returns a measured one with the same props.
 * React's own Profiler is a normal component. This HOC only wraps it.
 *
 * Call it once, outside of any component. Inside a render it would create a new type every time,
 * and React would throw away the state.
 */
export function withProfiler<P extends object>(Component: ComponentType<P>, options: WithProfilerOptions = {}) {
  const name = Component.displayName ?? Component.name;
  const { id = name, ...rest } = options;

  function WithProfiler(props: P) {
    return (
      <PerformanceMonitor id={id} {...rest}>
        <Component {...props} />
      </PerformanceMonitor>
    );
  }
  WithProfiler.displayName = `withProfiler(${name})`;
  return WithProfiler;
}
