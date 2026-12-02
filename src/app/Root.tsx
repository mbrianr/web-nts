import { lazy, Suspense } from 'react';
import WebApp from '../web/WebApp';

/* The previous landing carries the old demo and CodeMirror: load it only when asked. */
const PageD = lazy(() => import('../variants/PageD'));

export default function Root() {
  const variant = new URLSearchParams(window.location.search).get('v');
  if (variant === 'd') {
    return (
      <Suspense fallback={null}>
        <div className="site" data-variant="d">
          <PageD />
        </div>
      </Suspense>
    );
  }
  return <WebApp />;
}
