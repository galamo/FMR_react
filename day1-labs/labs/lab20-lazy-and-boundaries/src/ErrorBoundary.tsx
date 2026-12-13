import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode; resetKey: number; fallback?: ReactNode };
type State = { hasError: boolean };

/** Still a class: there is no hook for catching render errors. */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  override componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) this.setState({ hasError: false });
  }

  override render() {
    if (this.state.hasError) return this.props.fallback ?? <div className="callout callout-danger">Details failed.</div>;
    return this.props.children;
  }
}
