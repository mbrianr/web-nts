import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode; fallback: ReactNode };

type State = { failed: boolean };

/** Keeps a missing/blocked WebGL context from taking down the whole page. */
export default class CanvasBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('WebGL scene unavailable:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
