import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { useReducedMotion } from 'motion/react';
import ShaderBackdrop from '../components/ShaderBackdrop';
import LiquidMark from '../components/LiquidMark';
import BoardDock from '../components/BoardDock';
import BoardMap from '../components/BoardMap';
import BoardFilm from '../components/BoardFilm';
import NoteOrbit from '../components/NoteOrbit';
import {
  BOARD_NODES,
  HERO,
  WORLD,
  nodeCenter,
  type BoardNodeId,
  type BoardView,
  type Camera,
} from './boardNodes';

const RELEASES = 'https://github.com/lyfthora/nts/releases';

const SHOTS: Record<'escribir' | 'ordenar' | 'encontrar', { img: string; alt: string; title: string; line: string }> = {
  escribir: {
    img: '/media/nts-escribir.png',
    alt: 'La nota «Japón 2026: itinerario» abierta en nts, con títulos markdown, etiquetas y la carpeta Travel',
    title: 'Se escribe solo',
    line: 'Markdown con títulos, tablas y código. No hay botón de guardar.',
  },
  ordenar: {
    img: '/media/nts-carpetas.png',
    alt: 'La barra lateral de nts con Finanzas, Inversiones y Bolsa expandidas, y la lista de las 44 notas de Bolsa',
    title: 'Carpetas hasta el fondo',
    line: 'Finanzas guarda Inversiones, que guarda Bolsa. Sin fondo.',
  },
  encontrar: {
    img: '/media/nts-buscar.png',
    alt: 'La búsqueda «lisboa» en nts con la lista filtrada y la nota «Llegada a Lisboa · 8» abierta',
    title: 'Aparece mientras escribes',
    line: '«lisboa» deja la lista en las notas del viaje. Título, cuerpo y etiquetas.',
  },
};

const VIEW_LABELS: Record<BoardView, string> = {
  inicio: 'inicio',
  app: 'la app',
  grafo: 'grafo',
  film: 'film',
  notas: 'notas',
  descargar: 'descargar',
  libre: 'tablero',
};

const THREAD_IDS: BoardNodeId[] = ['escribir', 'ordenar', 'encontrar', 'conectar'];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function homeK(width: number) {
  return width < 1180 ? 0.82 : 1;
}

function heroTarget(width: number) {
  return { x: 0, y: -20, k: homeK(width) };
}

/** Screen offset that keeps a world point centred, slightly right of the rail. */
function screenTarget(world: { x: number; y: number; k: number }) {
  return {
    x: window.innerWidth / 2 + 20 - world.x * world.k,
    y: window.innerHeight / 2 - world.y * world.k,
    k: world.k,
  };
}

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 860px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 860px)');
    const onChange = () => setNarrow(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

function useBodyLock() {
  useEffect(() => {
    document.body.classList.add('e-lock');
    return () => document.body.classList.remove('e-lock');
  }, []);
}

function ShotCard({ id, index }: { id: 'escribir' | 'ordenar' | 'encontrar'; index: number }) {
  const node = BOARD_NODES[id];
  const shot = SHOTS[id];
  return (
    <article
      className="e-node e-node-shot"
      data-node-id={id}
      style={{ left: node.x, top: node.y, width: node.w, '--i': index } as CSSProperties}
    >
      <div className="e-sheet e-sheet-paper" style={{ '--rot': `${node.rot}deg` } as CSSProperties}>
        <span className="e-pin" aria-hidden="true" />
        <img
          src={shot.img}
          alt={shot.alt}
          width={1600}
          height={1000}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <div className="e-shot-caption">
          <p className="e-sheet-title">{shot.title}</p>
          <p className="e-sheet-line">{shot.line}</p>
        </div>
      </div>
    </article>
  );
}

function Hero() {
  return (
    <section className="e-node e-hero" data-node-id="hero" style={{ left: HERO.x, top: HERO.y, width: HERO.w }}>
      <div className="e-hero-mark">
        <LiquidMark label={null} />
      </div>
      <h1 className="e-hero-title">
        Un tablero para
        <br />
        todo lo que apuntas.
      </h1>
      <p className="e-hero-copy">
        Markdown, carpetas y un grafo que vive en tu equipo. La app está aquí dentro: arrastra el lienzo y mírala.
      </p>
      <div className="e-hero-actions">
        <a className="e-btn e-btn-paper" href="?app=1">
          Abrir la demo
        </a>
        <a className="e-btn e-btn-ghost" href={RELEASES} target="_blank" rel="noreferrer">
          Descargar
        </a>
      </div>
      <p className="e-hero-note">
        <span className="e-live-dot" aria-hidden="true" />
        Capturas y film grabados con la app real, no mockups.
      </p>
    </section>
  );
}

function FilmNode() {
  const node = BOARD_NODES.film;
  return (
    <article className="e-node e-node-film" data-node-id="film" style={{ left: node.x, top: node.y, width: node.w }}>
      <div className="e-sheet e-sheet-paper e-film-card" style={{ '--rot': `${node.rot}deg` } as CSSProperties}>
        <span className="e-pin" aria-hidden="true" />
        <header className="e-card-head">
          <p className="e-sheet-title">Doce segundos dentro de nts</p>
          <p className="e-sheet-line">La app real, sin montaje. Se reproduce al llegar.</p>
        </header>
        <BoardFilm />
      </div>
    </article>
  );
}

function OrbitNode() {
  const node = BOARD_NODES.conectar;
  return (
    <article className="e-node e-node-orbit" data-node-id="conectar" style={{ left: node.x, top: node.y, width: node.w }}>
      <div className="e-sheet e-sheet-paper e-orbit-card" style={{ '--rot': `${node.rot}deg` } as CSSProperties}>
        <span className="e-pin" aria-hidden="true" />
        <header className="e-card-head">
          <p className="e-sheet-title">El grafo es el índice</p>
          <p className="e-sheet-line">El grafo completo, aquí reducido a una muestra de nueve notas.</p>
        </header>
        <div className="e-orbit-screen">
          <NoteOrbit />
        </div>
      </div>
    </article>
  );
}

function ManifestoNode() {
  const node = BOARD_NODES.manifiesto;
  return (
    <article className="e-node e-node-note" data-node-id="manifiesto" style={{ left: node.x, top: node.y, width: node.w }}>
      <div className="e-sheet e-sheet-paper e-note-card" style={{ '--rot': `${node.rot}deg` } as CSSProperties}>
        <span className="e-pin" aria-hidden="true" />
        <p className="e-sheet-title e-serif">Lo que no hace</p>
        <ul className="e-note-list">
          <li>No te pide una cuenta para escribir.</li>
          <li>No reescribe lo que escribes.</li>
          <li>No encierra tus notas en un formato.</li>
        </ul>
        <p className="e-note-sign">nts, en tu equipo.</p>
      </div>
    </article>
  );
}

function TicketNode() {
  const node = BOARD_NODES.descargar;
  return (
    <article className="e-node e-node-ticket" data-node-id="descargar" style={{ left: node.x, top: node.y, width: node.w }}>
      <div className="e-sheet e-sheet-paper e-ticket" style={{ '--rot': `${node.rot}deg` } as CSSProperties}>
        <div className="e-ticket-top">
          <p className="e-ticket-brand">
            nts<span>.</span>
          </p>
          <p className="e-ticket-kind">Windows + Linux</p>
        </div>
        <div className="e-ticket-cut" aria-hidden="true" />
        <p className="e-ticket-copy">Tus notas, la app y el grafo. Sin cuenta y sin suscripción.</p>
        <div className="e-ticket-actions">
          <a className="e-btn e-btn-dark" href={RELEASES} target="_blank" rel="noreferrer">
            Descargar
          </a>
          <a className="e-link" href="?app=1">
            probar en el navegador
          </a>
        </div>
        <p className="e-ticket-meta">v1.3.0</p>
      </div>
    </article>
  );
}

function Threads() {
  return (
    <svg
      className="e-threads"
      viewBox={`${WORLD.x} ${WORLD.y} ${WORLD.w} ${WORLD.h}`}
      style={{ left: WORLD.x, top: WORLD.y, width: WORLD.w, height: WORLD.h }}
      aria-hidden="true"
    >
      {THREAD_IDS.map((id) => {
        const end = nodeCenter(BOARD_NODES[id]);
        const start =
          id === 'escribir'
            ? { x: -360, y: -290 }
            : id === 'ordenar'
              ? { x: 360, y: -290 }
              : id === 'encontrar'
                ? { x: -360, y: 250 }
                : { x: 360, y: 250 };
        const midX = (start.x + end.x) / 2;
        return (
          <g key={id}>
            <path
              d={`M ${start.x} ${start.y} C ${midX} ${start.y} ${midX} ${end.y} ${end.x} ${end.y}`}
              fill="none"
              stroke="rgba(244, 236, 223, 0.4)"
              strokeWidth="1.8"
              strokeDasharray="3 9"
            />
            <circle cx={start.x} cy={start.y} r="2.4" fill="rgba(244, 236, 223, 0.5)" />
          </g>
        );
      })}
    </svg>
  );
}

function DesktopBoard() {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<Camera>({ x: 0, y: 0, k: 1 });
  const dragRef = useRef<{ id: number; sx: number; sy: number; cx: number; cy: number; moved: boolean } | null>(null);
  const flyRef = useRef(0);
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [camera, setCamera] = useState<Camera>(() => screenTarget(heroTarget(window.innerWidth)));
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<BoardView>('inicio');
  const [interacted, setInteracted] = useState(false);
  const [dragging, setDragging] = useState(false);

  cameraRef.current = camera;

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    const frame = requestAnimationFrame(() => setReady(true));
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(flyRef.current);
    };
  }, []);

  const flyTo = useCallback(
    (target: { x: number; y: number; k: number }) => {
      const destination = screenTarget(target);
      cancelAnimationFrame(flyRef.current);
      if (reduce) {
        setCamera(destination);
        return;
      }
      const from = cameraRef.current;
      const started = performance.now();
      const duration = 680;
      const step = (now: number) => {
        const progress = Math.min(1, (now - started) / duration);
        const ease = 1 - Math.pow(1 - progress, 4);
        setCamera({
          x: from.x + (destination.x - from.x) * ease,
          y: from.y + (destination.y - from.y) * ease,
          k: from.k + (destination.k - from.k) * ease,
        });
        if (progress < 1) flyRef.current = requestAnimationFrame(step);
      };
      flyRef.current = requestAnimationFrame(step);
    },
    [reduce],
  );

  const goView = (id: Exclude<BoardView, 'libre'>) => {
    setInteracted(true);
    setView(id);
    if (id === 'inicio') flyTo(heroTarget(window.innerWidth));
    if (id === 'app') flyTo({ x: 0, y: -40, k: 0.6 });
    if (id === 'grafo') flyTo({ ...nodeCenter(BOARD_NODES.conectar), k: 0.95 });
    if (id === 'film') flyTo({ ...nodeCenter(BOARD_NODES.film), k: 0.92 });
    if (id === 'notas') flyTo({ ...nodeCenter(BOARD_NODES.manifiesto), k: 1.16 });
    if (id === 'descargar') flyTo({ ...nodeCenter(BOARD_NODES.descargar), k: 1.16 });
  };

  const zoomAtCentre = (factor: number) => {
    setCamera((current) => {
      const k = clamp(current.k * factor, 0.45, 1.5);
      const px = window.innerWidth / 2;
      const py = window.innerHeight / 2;
      return { k, x: px - (px - current.x) * (k / current.k), y: py - (py - current.y) * (k / current.k) };
    });
  };

  const goPoint = (world: { x: number; y: number }) => {
    setInteracted(true);
    setView('libre');
    flyTo({ x: world.x, y: world.y, k: Math.max(cameraRef.current.k, 0.7) });
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setInteracted(true);
      if (event.ctrlKey || event.metaKey) {
        const rect = stage.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        const factor = Math.exp(-event.deltaY * 0.0024);
        setCamera((current) => {
          const k = clamp(current.k * factor, 0.45, 1.5);
          return { k, x: px - (px - current.x) * (k / current.k), y: py - (py - current.y) * (k / current.k) };
        });
      } else {
        setCamera((current) => ({ ...current, x: current.x - event.deltaX, y: current.y - event.deltaY }));
        setView('libre');
      }
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('a,button,video,input,textarea,.e-map,[data-no-pan]')) return;
    const stage = stageRef.current;
    if (!stage) return;
    stage.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      sx: event.clientX,
      sy: event.clientY,
      cx: cameraRef.current.x,
      cy: cameraRef.current.y,
      moved: false,
    };
    cancelAnimationFrame(flyRef.current);
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.sx;
    const dy = event.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 3) {
      drag.moved = true;
      setInteracted(true);
      setView('libre');
    }
    setCamera((current) => ({ ...current, x: drag.cx + dx, y: drag.cy + dy }));
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (stageRef.current?.hasPointerCapture(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }
  };

  const focusWorld = (target: HTMLElement) => {
    const host = target.closest<HTMLElement>('[data-node-id]');
    const id = host?.dataset.nodeId;
    if (!host || !id) return;
    if (id === 'hero') {
      const heroRect = host.getBoundingClientRect();
      if (heroRect.top < 70 || heroRect.bottom > window.innerHeight - 70 || heroRect.left < 60 || heroRect.right > window.innerWidth - 60) {
        flyTo(heroTarget(window.innerWidth));
      }
      return;
    }
    const node = BOARD_NODES[id as BoardNodeId];
    if (!node) return;
    const rect = host.getBoundingClientRect();
    const margin = 56;
    if (rect.left >= margin && rect.right <= window.innerWidth - margin && rect.top >= 86 && rect.bottom <= window.innerHeight - 86) return;
    flyTo({ ...nodeCenter(node), k: Math.max(cameraRef.current.k, 0.92) });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 90;
    if (event.key === 'ArrowLeft') {
      setCamera((current) => ({ ...current, x: current.x + step }));
      setView('libre');
    } else if (event.key === 'ArrowRight') {
      setCamera((current) => ({ ...current, x: current.x - step }));
      setView('libre');
    } else if (event.key === 'ArrowUp') {
      setCamera((current) => ({ ...current, y: current.y + step }));
      setView('libre');
    } else if (event.key === 'ArrowDown') {
      setCamera((current) => ({ ...current, y: current.y - step }));
      setView('libre');
    } else if (event.key === '+' || event.key === '=') {
      zoomAtCentre(1.18);
    } else if (event.key === '-') {
      zoomAtCentre(0.85);
    } else if (event.key === '0') {
      goView('inicio');
    } else {
      return;
    }
    event.preventDefault();
    setInteracted(true);
  };

  return (
    <>
      <ShaderBackdrop />
      <header className="e-top">
        <div className="e-top-left">
          <a className="e-brand" href="?v=e" aria-label="nts, inicio del tablero">
            nts<span>.</span>
          </a>
          <span className="e-view-label">{VIEW_LABELS[view]}</span>
        </div>
        <div className="e-top-right">
          <a className="e-top-link" href="?app=1">
            Abrir la demo
          </a>
          <a className="e-download" href={RELEASES} target="_blank" rel="noreferrer">
            Descargar
          </a>
        </div>
      </header>

      <div
        ref={stageRef}
        className={`e-stage${ready ? ' is-ready' : ''}${dragging ? ' is-dragging' : ''}`}
        tabIndex={0}
        role="region"
        aria-label="Tablero espacial de nts. Arrastra para moverte, rueda para desplazarte y Control o Cmd con rueda para acercar."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onFocusCapture={(event) => focusWorld(event.target as HTMLElement)}
        onKeyDown={handleKeyDown}
      >
        <div
          className="e-grid"
          style={{
            backgroundSize: `${32 * camera.k}px ${32 * camera.k}px`,
            backgroundPosition: `${camera.x}px ${camera.y}px`,
          }}
        />
        <div
          className="e-world"
          style={{ transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.k})` }}
        >
          <Threads />
          <Hero />
          <ShotCard id="escribir" index={1} />
          <ShotCard id="ordenar" index={2} />
          <ShotCard id="encontrar" index={3} />
          <OrbitNode />
          <FilmNode />
          <ManifestoNode />
          <TicketNode />
        </div>

        <BoardDock
          view={view}
          zoom={camera.k}
          onView={goView}
          onZoomIn={() => zoomAtCentre(1.18)}
          onZoomOut={() => zoomAtCentre(0.85)}
          onFit={() => goView('inicio')}
        />
        <BoardMap camera={camera} viewport={viewport} onNavigate={goPoint} />
        <p className={`e-hint${interacted ? ' is-quiet' : ''}`}>
          <span aria-hidden="true">↔</span>
          Arrastra para moverte · rueda para desplazarte · ⌘/Ctrl + rueda para acercar
        </p>
      </div>
    </>
  );
}

type Slide = { id: string; label: string; content: ReactNode };

function MobileBoard() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const width = track.clientWidth || 1;
      setActive(Math.round(track.scrollLeft / width));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, []);

  const go = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
  };

  const slides: Slide[] = [
    {
      id: 'inicio',
      label: 'inicio',
      content: (
        <div className="e-m-hero">
          <div className="e-m-mark">
            <LiquidMark label={null} />
          </div>
          <h1>Un tablero para todo lo que apuntas.</h1>
          <p>Markdown, carpetas y un grafo que vive en tu equipo. La demo es la app real.</p>
          <div className="e-m-actions">
            <a className="e-btn e-btn-paper" href="?app=1">
              Abrir la demo
            </a>
            <a className="e-btn e-btn-ghost" href={RELEASES} target="_blank" rel="noreferrer">
              Descargar
            </a>
          </div>
          <p className="e-m-swipe">Desliza para ver la app por dentro →</p>
        </div>
      ),
    },
    ...(['escribir', 'ordenar', 'encontrar'] as const).map((id) => ({
      id,
      label: SHOTS[id].title,
      content: (
        <div className="e-m-paper-wrap">
          <div className="e-sheet e-sheet-paper e-m-paper">
            <img src={SHOTS[id].img} alt={SHOTS[id].alt} width={1600} height={1000} loading="lazy" decoding="async" />
            <p className="e-sheet-title">{SHOTS[id].title}</p>
            <p className="e-sheet-line">{SHOTS[id].line}</p>
          </div>
        </div>
      ),
    })),
    {
      id: 'conectar',
      label: 'El grafo es el índice',
      content: (
        <div className="e-m-paper-wrap">
          <div className="e-sheet e-sheet-paper e-m-paper">
            <header className="e-card-head">
              <p className="e-sheet-title">El grafo es el índice</p>
              <p className="e-sheet-line">Una muestra de nueve notas del grafo.</p>
            </header>
            <div className="e-orbit-screen">
              <NoteOrbit />
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'film',
      label: 'Doce segundos dentro de nts',
      content: (
        <div className="e-m-paper-wrap">
          <div className="e-sheet e-sheet-paper e-m-paper">
            <header className="e-card-head">
              <p className="e-sheet-title">Doce segundos dentro de nts</p>
              <p className="e-sheet-line">La app real, sin montaje.</p>
            </header>
            <BoardFilm />
          </div>
        </div>
      ),
    },
    {
      id: 'notas',
      label: 'Lo que no hace',
      content: (
        <div className="e-m-paper-wrap">
          <div className="e-sheet e-sheet-paper e-m-paper">
            <p className="e-sheet-title e-serif">Lo que no hace</p>
            <ul className="e-note-list">
              <li>No te pide una cuenta para escribir.</li>
              <li>No reescribe lo que escribes.</li>
              <li>No encierra tus notas en un formato.</li>
            </ul>
            <p className="e-note-sign">nts, en tu equipo.</p>
          </div>
        </div>
      ),
    },
    {
      id: 'descargar',
      label: 'Descargar nts',
      content: (
        <div className="e-m-paper-wrap">
          <div className="e-sheet e-sheet-paper e-ticket e-m-paper">
            <div className="e-ticket-top">
              <p className="e-ticket-brand">
                nts<span>.</span>
              </p>
              <p className="e-ticket-kind">Windows + Linux</p>
            </div>
            <div className="e-ticket-cut" aria-hidden="true" />
            <p className="e-ticket-copy">Tus notas, la app y el grafo. Sin cuenta y sin suscripción.</p>
            <div className="e-ticket-actions">
              <a className="e-btn e-btn-dark" href={RELEASES} target="_blank" rel="noreferrer">
                Descargar
              </a>
              <a className="e-link" href="?app=1">
                probar en el navegador
              </a>
            </div>
            <p className="e-ticket-meta">v1.3.0</p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <ShaderBackdrop />
      <header className="e-m-top">
        <a className="e-brand" href="?v=e" aria-label="nts, inicio">
          nts<span>.</span>
        </a>
        <a className="e-top-link" href="?app=1">
          Abrir la demo
        </a>
      </header>
      <div className="e-m-track" ref={trackRef}>
        {slides.map((slide, index) => (
          <section
            key={slide.id}
            className="e-m-slide"
            aria-label={`${slide.label}, ${index + 1} de ${slides.length}`}
          >
            {slide.content}
          </section>
        ))}
      </div>
      <nav className={`e-m-dots${active > 0 ? ' is-quiet' : ''}`} aria-label="Secciones del tablero">
        <span className="e-m-count">
          {String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
        <span className="e-m-dot-row">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={`e-m-dot${active === index ? ' is-active' : ''}`}
              aria-label={`Ir a ${slide.label}`}
              aria-current={active === index ? 'true' : undefined}
              onClick={() => go(index)}
            />
          ))}
        </span>
        <span className="e-m-dots-hint">desliza</span>
      </nav>
    </>
  );
}

export default function PageE() {
  const narrow = useNarrow();
  useBodyLock();

  return <div className="e">{narrow ? <MobileBoard /> : <DesktopBoard />}</div>;
}
