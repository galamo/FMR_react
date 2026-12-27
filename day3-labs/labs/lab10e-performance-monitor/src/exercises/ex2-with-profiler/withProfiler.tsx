import type { ComponentType, ProfilerOnRenderCallback } from 'react';

// TODO: write the higher-order component.
//  1. Return a new component that renders <Component {...props} /> inside <Profiler>.
//  2. The Profiler id is the component's displayName, or its name.
//  3. The new component's displayName is "withProfiler(Name)".
//  4. TypeScript: the new component accepts exactly the props of the old one.
export function withProfiler<P extends object>(Component: ComponentType<P>, _onRender: ProfilerOnRenderCallback): ComponentType<P> {
  return Component;
}
