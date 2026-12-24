import React, { Suspense, lazy } from "react";

const Spline = lazy(() => import("@splinetool/react-spline"));

// The 3D scene is hosted remotely. If it cannot load (weak signal, blocked
// host, no WebGL), show the fallback instead of taking the whole page down.
class SceneBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function SplineScene({ scene, className, fallback = null }) {
  return (
    <div className="spline-transparent h-full w-full">
      <SceneBoundary fallback={fallback}>
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-cyan-300" />
            </div>
          }
        >
          <Spline scene={scene} className={className} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}
