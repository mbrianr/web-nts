import { useEffect, useId, useState } from 'react';

const NODES = [
  { id: 'tren', label: 'lo que apunté en el tren', tag: 'viaje' },
  { id: 'ensayo', label: 'idea para el ensayo', tag: 'idea' },
  { id: 'lunes', label: 'reunión del lunes', tag: 'trabajo' },
];

export default function Chapters() {
  return (
    <section className="chapters" id="capitulos" aria-labelledby="chapters-title">
      <header className="section-head">
        <p className="eyebrow">04 — tres cosas que hace bien</p>
        <h2 id="chapters-title">Menos ceremonia, más frases encontradas.</h2>
      </header>

      <div className="chapter-list">
        <article className="chapter">
          <div className="chapter-copy">
            <p className="chapter-num">01</p>
            <h3>Captura</h3>
            <p className="chapter-lead">Abre y escribe.</p>
            <p>Sin nombre de archivo y sin elegir carpeta. La nota existe en cuanto escribes la primera letra.</p>
          </div>
          <CaptureMini />
        </article>

        <article className="chapter">
          <div className="chapter-copy">
            <p className="chapter-num">02</p>
            <h3>Hilos</h3>
            <p className="chapter-lead">El enlace lo pones tú.</p>
            <p>nts no adivina de qué hablan dos notas. Escribes [[Nota]] dentro de una y la otra te devuelve el enlace en backlinks, sin salir de la que escribes.</p>
          </div>
          <div className="chapter-minis">
            <CaptureMini />
            <ThreadMini />
          </div>
        </article>

        <article className="chapter">
          <div className="chapter-copy">
            <p className="chapter-num">03</p>
            <h3>Sin cobertura</h3>
            <p className="chapter-lead">Funciona en el avión.</p>
            <p>Todo vive en tu dispositivo. Cuando vuelve la red se pone al día sola, sin preguntarte nada.</p>
          </div>
          <div className="chapter-minis">
            <CaptureMini />
            <ThreadMini />
            <OfflineMini />
          </div>
        </article>
      </div>
    </section>
  );
}

function CaptureMini() {
  const [line, setLine] = useState('');
  const id = useId();
  return (
    <div className="mini mini-capture">
      <div className="mini-bar">
        <span>nueva nota</span>
        <span>sin nombre</span>
      </div>
      <label className="visually-hidden" htmlFor={id}>
        Prueba de captura: escribe la primera línea
      </label>
      <input
        id={id}
        value={line}
        onChange={(event) => setLine(event.target.value)}
        placeholder="la primera línea…"
        autoComplete="off"
        spellCheck={false}
      />
      <p className="mini-meta">
        {line.length} caracteres <span>· guardado mientras escribes</span>
      </p>
    </div>
  );
}

export function ThreadMini() {
  const [selected, setSelected] = useState('tren');
  const active = NODES.find((node) => node.id === selected) ?? NODES[0];

  return (
    <div className="mini mini-thread">
      <div className="mini-bar">
        <span>hilo</span>
        <span>wiki-link</span>
      </div>
      <div className="thread-nodes" role="group" aria-label="Notas de la carpeta">
        {NODES.map((node) => (
          <button
            key={node.id}
            type="button"
            className={`thread-node${node.id === selected ? ' is-selected' : ''}`}
            aria-pressed={node.id === selected}
            onClick={() => setSelected(node.id)}
          >
            <span className="thread-tag">{node.tag}</span>
            {node.label}
          </button>
        ))}
      </div>
      <p className="thread-link">
        <span className="thread-link-mark">[[</span>
        {active.label}
        <span className="thread-link-mark">]]</span>
      </p>
      <p className="mini-meta">Se escribe dentro de otra nota · aparece en backlinks</p>
    </div>
  );
}

const PHRASE = 'comprar café en el mercado';

type SyncPhase = 'offline' | 'saved' | 'online' | 'syncing' | 'synced';

const SYNC_LABEL: Record<SyncPhase, string> = {
  offline: 'se guarda aquí mismo',
  saved: 'guardado en el dispositivo',
  online: 'vuelve la conexión',
  syncing: 'sincronizando…',
  synced: 'todo sincronizado',
};

export function OfflineSyncMini() {
  const [phase, setPhase] = useState<SyncPhase>('offline');
  const [typed, setTyped] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => {
      timers.push(setTimeout(fn, ms));
    };

    setPhase('offline');
    setTyped(0);

    const start = 900;
    const per = 55;
    for (let index = 1; index <= PHRASE.length; index += 1) {
      at(start + index * per, () => setTyped(index));
    }

    const typedFor = start + PHRASE.length * per;
    at(typedFor + 420, () => setPhase('saved'));
    at(typedFor + 1700, () => setPhase('online'));
    at(typedFor + 2400, () => setPhase('syncing'));
    at(typedFor + 3900, () => setPhase('synced'));
    at(typedFor + 6200, () => setCycle((value) => value + 1));

    return () => timers.forEach(clearTimeout);
  }, [cycle]);

  const online = phase !== 'offline' && phase !== 'saved';

  return (
    <div className="mini mini-sync" data-phase={phase} data-online={online}>
      <div className="mini-bar">
        <span>dispositivo</span>
        <span className={`sync-net${online ? ' is-online' : ''}`}>
          <i aria-hidden="true" />
          {online ? 'en línea' : 'sin red'}
        </span>
      </div>
      <div className="sync-body">
        <div className="sync-editor" aria-hidden="true">
          <p className="sync-editor-title">sábado</p>
          <p className="sync-text">
            {PHRASE.slice(0, typed)}
            <span className="sync-caret" />
          </p>
        </div>
        <p className="sync-state">{SYNC_LABEL[phase]}</p>
        <div className="sync-rail" aria-hidden="true">
          <span className="sync-track">
            <span className="sync-dot" />
          </span>
          <span className="sync-dest">{phase === 'synced' ? '✓' : 'nube'}</span>
        </div>
      </div>
    </div>
  );
}

export function OfflineMini() {
  const [offline, setOffline] = useState(true);
  return (
    <div className="mini mini-offline">
      <div className="mini-bar">
        <span>dispositivo</span>
        <span>{offline ? 'sin red' : 'en línea'}</span>
      </div>
      <div className="offline-body">
        <button
          type="button"
          role="switch"
          aria-checked={offline}
          className="offline-switch"
          onClick={() => setOffline((current) => !current)}
        >
          <span>sin conexión</span>
          <span className="offline-knob" aria-hidden="true" />
        </button>
        <p className="offline-state">{offline ? '3 cambios en cola' : 'todo al día'}</p>
        <p className="mini-meta">
          {offline ? 'cuando vuelvas, se sincroniza sin avisar' : 'nada pendiente · última subida hace un momento'}
        </p>
      </div>
    </div>
  );
}
