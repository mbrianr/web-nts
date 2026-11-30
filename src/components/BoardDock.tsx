import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GlassContainer, setGlassSnapshot } from '../vendor/liquidGlass';
import type { BoardView } from '../variants/boardNodes';

type Props = {
  view: BoardView;
  zoom: number;
  onView: (view: Exclude<BoardView, 'libre'>) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
};

function Icon({ name }: { name: 'home' | 'grid' | 'graph' | 'play' | 'note' | 'download' | 'fit' | 'minus' | 'plus' }) {
  const paths: Record<string, ReactNode> = {
    home: <path d="M4 10.5 11 4l7 6.5V18a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1Z" />,
    grid: (
      <>
        <rect x="3.5" y="3.5" width="6" height="6" rx="1" />
        <rect x="12.5" y="3.5" width="6" height="6" rx="1" />
        <rect x="3.5" y="12.5" width="6" height="6" rx="1" />
        <rect x="12.5" y="12.5" width="6" height="6" rx="1" />
      </>
    ),
    graph: (
      <>
        <circle cx="6" cy="6" r="1.7" />
        <circle cx="16" cy="8" r="1.7" />
        <circle cx="9.5" cy="16" r="1.7" />
        <path d="m7.6 6.6 6.8 1M7 7.5l2 6.7M14.8 9.3l-4 5.2" />
      </>
    ),
    play: <path d="M8 5.5v11l8-5.5Z" />,
    note: (
      <>
        <path d="M5 3.5h9l3 3V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
        <path d="M8 9h6M8 12.5h6M8 16h4" />
      </>
    ),
    download: <path d="M11 3.5v10m0 0 4-4m-4 4-4-4M4 16v2.5h14V16" />,
    fit: <path d="M4 9V4h5M18 9V4h-5M4 13v5h5M18 13v5h-5" />,
    minus: <path d="M5 11h12" />,
    plus: <path d="M11 5v12M5 11h12" />,
  };
  return (
    <svg viewBox="0 0 22 22" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/** Ruffled colour the glass rail refracts; same palette as the live backdrop. */
function makeSnapshot() {
  const width = Math.max(1, Math.min(window.innerWidth, 1600));
  const height = Math.max(1, Math.min(window.innerHeight, 1000));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const base = ctx.createLinearGradient(0, 0, width * 0.7, height);
  base.addColorStop(0, '#140c19');
  base.addColorStop(0.4, '#24101f');
  base.addColorStop(0.7, '#1a1014');
  base.addColorStop(1, '#0a1324');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  const blob = (x: number, y: number, radius: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  };
  blob(width * 0.03, height * 0.32, width * 0.26, 'rgba(255, 90, 54, 0.5)');
  blob(width * 0.12, height * 0.7, width * 0.21, 'rgba(92, 62, 160, 0.5)');
  blob(width * 0.34, height * 0.18, width * 0.3, 'rgba(15, 104, 120, 0.45)');

  return canvas;
}

const ITEMS: { id: Exclude<BoardView, 'libre'>; label: string; icon: 'home' | 'grid' | 'graph' | 'play' | 'note' | 'download' }[] = [
  { id: 'inicio', label: 'Inicio', icon: 'home' },
  { id: 'app', label: 'La app', icon: 'grid' },
  { id: 'grafo', label: 'Grafo', icon: 'graph' },
  { id: 'film', label: 'Film', icon: 'play' },
  { id: 'notas', label: 'Notas', icon: 'note' },
  { id: 'descargar', label: 'Descargar', icon: 'download' },
];

export default function BoardDock({ view, zoom, onView, onZoomIn, onZoomOut, onFit }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [surface, setSurface] = useState<HTMLDivElement | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setGlassSnapshot(makeSnapshot());
    const glass = new GlassContainer({
      type: 'rounded',
      borderRadius: 26,
      tintOpacity: 0.08,
      controls: { blurRadius: 9, rimIntensity: 0.14, cornerBoost: 0.028, rippleEffect: 0.05 },
    });
    glass.mount(host);
    glass.element.classList.add('e-rail-glass');
    glass.element.dataset.glass = 'pending';
    setSurface(glass.element);
    setLive(Boolean(glass.gl));
    return () => {
      setSurface(null);
      glass.destroy();
    };
  }, []);

  return (
    <div className={`e-rail${live ? ' is-live' : ''}`} ref={hostRef} data-no-pan>
      {surface &&
        createPortal(
          <div className="e-rail-ui">
            <nav className="e-rail-nav" aria-label="Navegar el tablero">
              {ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`e-rail-btn${view === item.id ? ' is-active' : ''}`}
                  aria-current={view === item.id ? 'true' : undefined}
                  onClick={() => onView(item.id)}
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <span className="e-rail-rule" aria-hidden="true" />
            <div className="e-rail-zoom">
              <button type="button" onClick={onZoomOut} aria-label="Alejar el tablero">
                <Icon name="minus" />
              </button>
              <span aria-live="off">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={onZoomIn} aria-label="Acercar el tablero">
                <Icon name="plus" />
              </button>
            </div>
            <button type="button" className="e-rail-fit" onClick={onFit}>
              <Icon name="fit" />
              <span>Encuadrar</span>
            </button>
          </div>,
          surface,
        )}
    </div>
  );
}
