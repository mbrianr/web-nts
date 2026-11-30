import { useEffect, useMemo, useRef, useState } from 'react';

type Note = {
  id: string;
  title: string;
  body: string;
  tags: string[];
  stamp: string;
  pinned: boolean;
};

const SEED: Note[] = [
  {
    id: 'n1',
    title: 'Lo que apunté en el tren',
    body: 'El tren de las 7:40. La diferencia entre apuntar y recordar:\napuntar es decidir que eso importa.\n\nEl resto lo hace el margen.',
    tags: ['viaje', 'idea'],
    stamp: 'hoy 07:41',
    pinned: false,
  },
  {
    id: 'n2',
    title: 'Comprar café',
    body: 'El de tueste medio, no el de siempre. Pasar por la tienda de la esquina antes del jueves.\n\nPreguntar si tienen el de Etiopía.',
    tags: ['casa'],
    stamp: 'ayer 18:02',
    pinned: false,
  },
  {
    id: 'n3',
    title: 'Idea para el ensayo',
    body: 'Escribir sobre la atención como forma de hospitalidad: lo que miramos es lo que cuidamos.\n\nBuscar la cita de Simone Weil.',
    tags: ['ensayo', 'idea'],
    stamp: '26 nov',
    pinned: false,
  },
  {
    id: 'n4',
    title: 'Reunión del lunes',
    body: 'Tres decisiones: mover el lanzamiento al 14, cerrar el presupuesto de noviembre, hablar con diseño antes del viernes.',
    tags: ['trabajo'],
    stamp: '24 nov',
    pinned: false,
  },
  {
    id: 'n5',
    title: 'Lecturas de invierno',
    body: 'Berger, Ways of Seeing.\nWeil, La atención.\nUn ensayo sobre el aburrimiento, todavía sin autor.',
    tags: ['libros'],
    stamp: '21 nov',
    pinned: false,
  },
];

const QUOTE = 'apuntar es decidir que eso importa';

const normalise = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

const firstLine = (body: string) => body.split('\n').find((line) => line.trim().length > 0) ?? 'nota vacía';

const words = (body: string) => body.trim().split(/\s+/).filter(Boolean).length;

export default function NtsApp({ embedded = false }: { embedded?: boolean }) {
  const [notes, setNotes] = useState<Note[]>(SEED);
  const [activeId, setActiveId] = useState(SEED[0].id);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [tagDraft, setTagDraft] = useState('');
  const [saved, setSaved] = useState('guardado localmente');
  const [announce, setAnnounce] = useState('');

  const titleRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const paletteRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLButtonElement>(null);
  const saveTimer = useRef<number | undefined>(undefined);

  const active = notes.find((note) => note.id === activeId) ?? notes[0];

  const results = useMemo(() => {
    const term = normalise(query.trim());
    if (!term) return notes;
    return notes.filter((note) => normalise(`${note.title} ${note.body} ${note.tags.join(' ')}`).includes(term));
  }, [notes, query]);

  useEffect(() => {
    if (embedded) return;
    document.title = 'nts — la nota es la página';
    return () => {
      document.title = 'nts — notas que no se pierden';
    };
  }, [embedded]);

  useEffect(() => {
    for (const field of [titleRef.current, bodyRef.current]) {
      if (!field) continue;
      field.style.height = 'auto';
      field.style.height = `${field.scrollHeight}px`;
    }
  }, [active.id, active.title, active.body]);

  useEffect(() => () => window.clearTimeout(saveTimer.current), []);

  const markSaved = () => {
    setSaved('guardando…');
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setSaved('guardado localmente'), 700);
  };

  const updateActive = (patch: Partial<Note>) => {
    setNotes((current) => current.map((note) => (note.id === activeId ? { ...note, ...patch } : note)));
    markSaved();
  };

  const openPalette = () => {
    setPalette(true);
    setQuery('');
    setCursor(0);
    requestAnimationFrame(() => paletteRef.current?.focus());
  };

  const closePalette = () => {
    setPalette(false);
    requestAnimationFrame(() => searchRef.current?.focus());
  };

  const pickNote = (note: Note) => {
    setActiveId(note.id);
    setPalette(false);
    setTagDraft('');
    setAnnounce(`Nota «${note.title || 'sin título'}» abierta.`);
  };

  const addNote = () => {
    const id = `n${Date.now()}`;
    const note: Note = { id, title: '', body: '', tags: [], stamp: 'ahora', pinned: false };
    setNotes((current) => [note, ...current]);
    setActiveId(id);
    setTagDraft('');
    setAnnounce('Nota nueva. Escribe la primera línea.');
    requestAnimationFrame(() => titleRef.current?.focus());
  };

  const addTag = (raw: string) => {
    const value = raw.trim().replace(/,$/, '');
    if (!value) return;
    if (active.tags.some((tag) => normalise(tag) === normalise(value))) {
      setAnnounce(`«${value}» ya está en el margen.`);
      setTagDraft('');
      return;
    }
    updateActive({ tags: [...active.tags, value] });
    setTagDraft('');
    setAnnounce(`Etiqueta «${value}» añadida al margen.`);
  };

  const removeTag = (tag: string) => {
    updateActive({ tags: active.tags.filter((item) => item !== tag) });
    setAnnounce(`Etiqueta «${tag}» quitada.`);
  };

  const togglePin = () => {
    updateActive({ pinned: !active.pinned });
    setAnnounce(active.pinned ? 'Cita quitada del margen.' : 'Cita fijada al margen.');
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && palette) {
        event.preventDefault();
        closePalette();
        return;
      }
      if (embedded) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openPalette();
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        addNote();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onPaletteKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setCursor((current) => (current + delta + results.length) % results.length);
      return;
    }
    if (event.key === 'Enter' && results[cursor]) {
      event.preventDefault();
      pickNote(results[cursor]);
    }
  };

  return (
    <div className={`nts-app${embedded ? ' is-embedded' : ''}`}>
      <header className="nts-top">
        <span className="nts-mark">
          nts<i>.</i>
        </span>
        <p className="nts-top-meta">{embedded ? 'demo en vivo · se puede escribir' : 'todo en este dispositivo'}</p>
        <div className="nts-top-actions">
          <button ref={searchRef} type="button" className="nts-search-btn" onClick={openPalette}>
            Buscar <kbd>⌘K</kbd>
          </button>
          <button type="button" className="nts-new-btn" onClick={addNote}>
            Nueva <kbd>N</kbd>
          </button>
        </div>
      </header>

      <div className="nts-grid">
        <aside className="nts-list" aria-label="Notas">
          <div className="nts-panel-head">
            <span>todas</span>
            <span>{notes.length}</span>
          </div>
          <ul>
            {notes.map((note) => (
              <li key={note.id}>
                <button
                  type="button"
                  className="nts-note"
                  aria-current={note.id === active.id ? 'true' : undefined}
                  onClick={() => pickNote(note)}
                >
                  <span className="nts-note-title">{note.title || 'sin título'}</span>
                  <span className="nts-note-line">{firstLine(note.body)}</span>
                  <span className="nts-note-foot">
                    <span>{note.stamp}</span>
                    {note.tags.length > 0 && <span>· {note.tags.join(' · ')}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="nts-list-foot">
            <i aria-hidden="true" /> sin cuenta · local primero
          </p>
        </aside>

        <main className="nts-editor" aria-label="Nota abierta">
          <div className="nts-meta">
            <span>
              nota {String(notes.indexOf(active) + 1).padStart(2, '0')} · {active.stamp}
            </span>
            <span>
              <i aria-hidden="true" /> {saved}
            </span>
          </div>

          <textarea
            ref={titleRef}
            className="nts-title"
            rows={1}
            value={active.title}
            placeholder="Nota nueva"
            aria-label="Título de la nota"
            spellCheck={false}
            onChange={(event) => updateActive({ title: event.target.value })}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              bodyRef.current?.focus();
            }}
          />

          <textarea
            ref={bodyRef}
            className="nts-body"
            value={active.body}
            rows={6}
            placeholder="Escribe. Ya está."
            aria-label="Cuerpo de la nota"
            spellCheck={false}
            onChange={(event) => updateActive({ body: event.target.value })}
          />

          <div className={`nts-quote${active.pinned ? ' is-pinned' : ''}`}>
            <span className="nts-quote-label">{active.pinned ? 'en el margen' : 'cita suelta'}</span>
            <p>«{QUOTE}»</p>
            <button type="button" onClick={togglePin} aria-pressed={active.pinned}>
              {active.pinned ? 'quitarla del margen' : 'fijar al margen →'}
            </button>
          </div>

          <div className="nts-editor-foot">
            <span>{words(active.body)} palabras</span>
            <span>{active.tags.map((tag) => `#${tag}`).join(' ') || 'sin etiquetas'}</span>
            <span>markdown al exportar</span>
          </div>
        </main>

        <aside className="nts-margin" aria-label="Al margen de la nota">
          <p className="nts-label">al margen</p>
          <ul className="nts-tags">
            {active.tags.map((tag) => (
              <li key={tag} className="nts-tag">
                <span>{tag}</span>
                <button type="button" aria-label={`Quitar etiqueta ${tag}`} onClick={() => removeTag(tag)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
          <form
            className="nts-tag-form"
            onSubmit={(event) => {
              event.preventDefault();
              addTag(tagDraft);
            }}
          >
            <input
              value={tagDraft}
              placeholder="+ etiqueta"
              aria-label="Añadir etiqueta"
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== ',' && event.key !== 'Enter') return;
                event.preventDefault();
                addTag(tagDraft);
              }}
            />
          </form>

          {active.pinned && (
            <div className="nts-pinned">
              <p className="nts-pinned-label">cita fijada</p>
              <p>«{QUOTE}»</p>
            </div>
          )}

          <p className="nts-label">hilos</p>
          <ul className="nts-threads">
            {notes
              .filter((note) => note.id !== active.id)
              .slice(0, 2)
              .map((note) => (
                <li key={note.id}>
                  <button type="button" onClick={() => pickNote(note)}>
                    <span>{note.tags[0] ?? 'nota'}</span>
                    {note.title || 'sin título'}
                  </button>
                </li>
              ))}
          </ul>

          <p className="nts-label">en este dispositivo</p>
          <ul className="nts-devices">
            <li>
              <i aria-hidden="true" /> macbook · ahora
            </li>
            <li>
              <i aria-hidden="true" className="is-dim" /> iphone · hace 2 min
            </li>
          </ul>

          <p className="nts-build">v1.0 · build 114</p>
        </aside>
      </div>

      {palette && (
        <div
          className="nts-palette-scrim"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) closePalette();
          }}
        >
          <div className="nts-palette" role="dialog" aria-modal="true" aria-label="Buscar notas">
            <input
              ref={paletteRef}
              className="nts-palette-input"
              value={query}
              role="combobox"
              aria-expanded="true"
              aria-controls="nts-results"
              aria-autocomplete="list"
              aria-activedescendant={results[cursor] ? `nts-result-${results[cursor].id}` : undefined}
              placeholder="Buscar en tus notas…"
              aria-label="Buscar en tus notas"
              onChange={(event) => {
                setQuery(event.target.value);
                setCursor(0);
              }}
              onKeyDown={onPaletteKey}
            />
            <ul className="nts-palette-list" id="nts-results" role="listbox" aria-label="Resultados">
              {results.map((note, index) => (
                <li
                  key={note.id}
                  id={`nts-result-${note.id}`}
                  role="option"
                  aria-selected={index === cursor}
                  className="nts-palette-item"
                  onPointerEnter={() => setCursor(index)}
                  onClick={() => pickNote(note)}
                >
                  <span className="nts-palette-title">{note.title || 'sin título'}</span>
                  <span className="nts-palette-tags">{note.tags.join(' · ') || '—'}</span>
                </li>
              ))}
              {results.length === 0 && (
                <li className="nts-palette-empty" role="presentation">
                  Nada con «{query}». Prueba «café» o «idea».
                </li>
              )}
            </ul>
            <div className="nts-palette-foot">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> moverse
              </span>
              <span>
                <kbd>↵</kbd> abrir
              </span>
              <span>
                <kbd>esc</kbd> cerrar
              </span>
            </div>
          </div>
        </div>
      )}

      <p className="visually-hidden" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
