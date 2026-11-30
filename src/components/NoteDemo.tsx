import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'motion/react';
import { useInView } from '../lib/observe';

type Note = { id: string; title: string; body: string; tags: string[] };

const SEED: Note[] = [
  {
    id: 'n1',
    title: 'Cómo funciona Margen',
    body: 'Escribe sin decidir dónde va. Etiqueta después, cuando ya sabes qué es.\n\nBusca con ⌘K cuando lo necesites: dos letras suelen bastar.',
    tags: ['trabajo', 'ideas'],
  },
  {
    id: 'n2',
    title: 'Comprar café',
    body: 'El de tueste medio, no el de siempre. Pasar por la tienda de la esquina antes del jueves.',
    tags: ['casa'],
  },
  {
    id: 'n3',
    title: 'Idea para el ensayo',
    body: 'La diferencia entre apuntar y recordar: apuntar es decidir que eso importa.',
    tags: ['ideas'],
  },
  {
    id: 'n4',
    title: 'Reunión del lunes',
    body: 'Tres decisiones: mover el lanzamiento, cerrar el presupuesto, hablar con diseño.',
    tags: ['trabajo'],
  },
];

const normalise = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

export default function NoteDemo() {
  const [noteId, setNoteId] = useState(SEED[0].id);
  const [title, setTitle] = useState(SEED[0].title);
  const [body, setBody] = useState(SEED[0].body);
  const [tags, setTags] = useState<string[]>(SEED[0].tags);
  const [draftTag, setDraftTag] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);

  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const { ref: sectionRef, inView } = useInView<HTMLDivElement>('0px');

  const notes = useMemo<Note[]>(
    () => SEED.map((note) => (note.id === noteId ? { ...note, title, body, tags } : note)),
    [noteId, title, body, tags],
  );

  const results = useMemo(() => {
    const term = normalise(query.trim());
    if (!term) return notes;
    return notes.filter((note) => normalise(`${note.title} ${note.body} ${note.tags.join(' ')}`).includes(term));
  }, [notes, query]);

  useEffect(() => {
    for (const textarea of [titleRef.current, bodyRef.current]) {
      if (!textarea) continue;
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [title, body]);

  const openPalette = (opener?: HTMLElement | null) => {
    openerRef.current = opener ?? (document.activeElement as HTMLElement | null);
    setQuery('');
    setActive(0);
    setOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  };

  const closePalette = () => {
    setOpen(false);
    const opener = openerRef.current;
    requestAnimationFrame(() => opener?.focus?.());
  };

  const pickNote = (note: Note) => {
    setNoteId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setTags(note.tags);
    setStatus(`Nota «${note.title}» abierta.`);
    closePalette();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (!inView) return;
        event.preventDefault();
        if (open) closePalette();
        else openPalette();
        return;
      }
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        closePalette();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const addTag = (raw: string) => {
    const value = raw.trim().replace(/,$/, '');
    if (!value) return;
    if (tags.some((tag) => normalise(tag) === normalise(value))) {
      setStatus(`«${value}» ya está en el margen.`);
      setDraftTag('');
      return;
    }
    setTags((current) => [...current, value]);
    setStatus(`Etiqueta «${value}» añadida al margen.`);
    setDraftTag('');
  };

  const removeTag = (tag: string) => {
    setTags((current) => current.filter((item) => item !== tag));
    setStatus(`Etiqueta «${tag}» quitada.`);
  };

  const pin = (message = 'Cita fijada al margen.') => {
    if (!tags.includes('cita')) setTags((current) => [...current, 'cita']);
    setPinned(true);
    setStatus(message);
  };

  const onDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const rail = railRef.current?.getBoundingClientRect();
    if (!rail) return;
    // PanInfo.point is page-relative; the rail rect is viewport-relative.
    const x = info.point.x - window.scrollX;
    const y = info.point.y - window.scrollY;
    if (x >= rail.left && x <= rail.right && y >= rail.top && y <= rail.bottom) pin();
  };

  const onPaletteKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current + delta + results.length) % results.length);
      return;
    }
    if (event.key === 'Enter' && results[active]) {
      event.preventDefault();
      pickNote(results[active]);
    }
  };

  return (
    <section className="demo" ref={sectionRef} aria-labelledby="demo-title">
      <div className="demo-head">
        <div>
          <p className="eyebrow" id="demo-title">
            La nota, en vivo
          </p>
          <p className="demo-sub">Esto no es un vídeo. Escribe, etiqueta, busca.</p>
        </div>
        <div className="demo-actions">
          <p className="demo-honest">Demo: nada se guarda en la nube</p>
          <button
            type="button"
            className="palette-trigger"
            onClick={(event) => openPalette(event.currentTarget)}
          >
            Buscar notas <kbd>⌘K</kbd>
          </button>
        </div>
      </div>

      <div className="demo-frame" ref={frameRef}>
        <div className="demo-doc">
          <div className="demo-bar">
            <span className="demo-dot" aria-hidden="true" />
            <span>Sin título no. Esta sí.</span>
            <span className="demo-session">editando en esta sesión</span>
          </div>

          <textarea
            ref={titleRef}
            className="demo-title"
            value={title}
            rows={1}
            aria-label="Título de la nota"
            onChange={(event) => {
              setTitle(event.target.value);
              setStatus('Editando el título de la nota.');
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              bodyRef.current?.focus();
            }}
            spellCheck={false}
          />

          <div className="demo-tags demo-tags-mobile" aria-label="Etiquetas de la nota">
            {tags.map((tag) => (
              <TagChip key={tag} tag={tag} onRemove={removeTag} />
            ))}
            <TagForm value={draftTag} onChange={setDraftTag} onSubmit={addTag} compact />
          </div>

          <textarea
            ref={bodyRef}
            className="demo-body"
            value={body}
            aria-label="Cuerpo de la nota"
            onChange={(event) => {
              setBody(event.target.value);
              setStatus('Editando el cuerpo de la nota.');
            }}
            rows={4}
            spellCheck={false}
          />

          <div className="demo-foot">
            <motion.div
              className="demo-cite"
              drag={reduce ? false : true}
              dragConstraints={frameRef}
              dragElastic={0.14}
              dragMomentum={false}
              whileDrag={reduce ? undefined : { scale: 1.02 }}
              onDragEnd={onDragEnd}
            >
              <span className="demo-cite-label">cita suelta</span>
              <span>«apuntar es decidir que eso importa»</span>
            </motion.div>
            <div>
              <button type="button" className="demo-pin" onClick={() => pin('Cita fijada desde el botón.')}>
                Fijar al margen →
              </button>
              <p className="demo-hint">
                Arrastra la cita al margen, o usa el botón. <kbd>⌘K</kbd> abre la búsqueda.
              </p>
            </div>
          </div>
        </div>

        <aside className="demo-rail" ref={railRef} aria-label="Al margen de la nota">
          <p className="rail-label">al margen</p>
          <ul className="rail-tags">
            {tags.map((tag) => (
              <TagChip key={tag} tag={tag} onRemove={removeTag} />
            ))}
          </ul>
          <TagForm value={draftTag} onChange={setDraftTag} onSubmit={addTag} />
          <p className="rail-note">{pinned ? 'una cita vive aquí hasta que la necesitas' : 'las etiquetas caen aquí'}</p>
          <p className="rail-meta">
            {tags.length} etiqueta{tags.length === 1 ? '' : 's'} · {body.trim().split(/\s+/).filter(Boolean).length} palabras
          </p>
        </aside>

        {open && (
          <div
            className="palette-scrim"
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) closePalette();
            }}
          >
            <div className="palette" role="dialog" aria-modal="true" aria-label="Buscar notas">
              <input
                ref={searchRef}
                className="palette-input"
                value={query}
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-autocomplete="list"
                aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
                placeholder="Buscar en tus notas…"
                aria-label="Buscar en tus notas"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={onPaletteKey}
              />
              <ul className="palette-list" id="palette-list" role="listbox" aria-label="Resultados">
                {results.map((note, index) => (
                  <li
                    key={note.id}
                    id={`palette-${note.id}`}
                    role="option"
                    aria-selected={index === active}
                    className="palette-item"
                    onPointerEnter={() => setActive(index)}
                    onClick={() => pickNote(note)}
                  >
                    <span className="palette-item-title">{note.title}</span>
                    <span className="palette-item-tags">{note.tags.join(' · ')}</span>
                  </li>
                ))}
                {results.length === 0 && (
                  <li className="palette-empty" role="presentation">
                    Nada con «{query}». Prueba «café» o «idea».
                  </li>
                )}
              </ul>
              <div className="palette-foot">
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
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>
    </section>
  );
}

function TagChip({ tag, onRemove }: { tag: string; onRemove: (tag: string) => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="tag"
    >
      <span>{tag}</span>
      <button type="button" className="tag-remove" aria-label={`Quitar etiqueta ${tag}`} onClick={() => onRemove(tag)}>
        ×
      </button>
    </motion.li>
  );
}

function TagForm({
  value,
  onChange,
  onSubmit,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  compact?: boolean;
}) {
  return (
    <form
      className={compact ? 'tag-form tag-form-compact' : 'tag-form'}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
    >
      <input
        type="text"
        value={value}
        placeholder="nueva etiqueta…"
        aria-label="Añadir etiqueta"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === ',' || event.key === 'Enter') {
            event.preventDefault();
            onSubmit(value);
          }
        }}
      />
      <button type="submit" aria-label="Añadir etiqueta">
        +
      </button>
    </form>
  );
}
