import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { marked } from 'marked';
import { useNts } from './store';
import {
  FOLDERS,
  STATUS_META,
  STATUS_ORDER,
  childFolders,
  folderColor,
  normalize,
  timeAgo,
} from './data';
import type { Status } from './data';
import { IconArrow, IconChevron, IconClose, IconFolder, IconPlus } from './icons';

export function Lab({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="w-lab">
      <div className="w-lab-head">
        <span>{title}</span>
        {hint ? <span>{hint}</span> : null}
      </div>
      <div className="w-lab-body">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Markdown                                                          */
/* ------------------------------------------------------------------ */

const SAMPLE = `# Escribe aquí dentro

La nota **es** el formato. Nada de bloques que arrastrar:

- [x] negrita con Alt+B
- [ ] una tarea que puedes marcar
- una lista normal

> Una cita queda al margen.

\`código en línea\`, tablas y enlaces como [este](https://github.com/lyfthora/nts).
`;

type MdMode = 'split' | 'edit' | 'view';

export function MarkdownLab() {
  const { noteActivity, saving } = useNts();
  const [text, setText] = useState(SAMPLE);
  const [mode, setMode] = useState<MdMode>('split');
  const area = useRef<HTMLTextAreaElement>(null);

  const html = useMemo(
    () => marked.parse(text, { async: false, gfm: true, breaks: true }) as string,
    [text],
  );

  const select = useCallback((start: number, end: number) => {
    requestAnimationFrame(() => {
      const el = area.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(start, end);
    });
  }, []);

  const wrap = useCallback(
    (before: string, after: string, fallback: string) => {
      const el = area.current;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const chosen = text.slice(start, end) || fallback;
      const next = `${text.slice(0, start)}${before}${chosen}${after}${text.slice(end)}`;
      setText(next);
      select(start + before.length, start + before.length + chosen.length);
      noteActivity();
    },
    [text, select, noteActivity],
  );

  const prefix = useCallback(
    (mark: string, fallback: string) => {
      const el = area.current;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const from = text.lastIndexOf('\n', start - 1) + 1;
      const nextBreak = text.indexOf('\n', end);
      const to = nextBreak === -1 ? text.length : nextBreak;
      const block = text.slice(from, to) || fallback;
      const lines = block.split('\n').map((line) => `${mark}${line}`);
      const joined = lines.join('\n');
      const next = `${text.slice(0, from)}${joined}${text.slice(to)}`;
      setText(next);
      select(from + joined.length, from + joined.length);
      noteActivity();
    },
    [text, select, noteActivity],
  );

  const tools: { label: string; title: string; run: () => void }[] = [
    { label: 'B', title: 'Negrita (Alt+B)', run: () => wrap('**', '**', 'texto') },
    { label: 'I', title: 'Cursiva (Alt+I)', run: () => wrap('*', '*', 'texto') },
    { label: 'H1', title: 'Encabezado (Alt+H)', run: () => prefix('# ', 'Encabezado') },
    { label: '•', title: 'Lista (Alt+8)', run: () => prefix('- ', 'elemento') },
    { label: '☑', title: 'Tarea (Alt+7)', run: () => prefix('- [ ] ', 'tarea') },
    { label: '❝', title: 'Cita (Alt+.)', run: () => prefix('> ', 'una cita') },
    { label: '</>', title: 'Código (Alt+T)', run: () => wrap('\n```\n', '\n```\n', 'código') },
    { label: '↗', title: 'Enlace (Alt+K)', run: () => wrap('[', '](https://)', 'enlace') },
  ];

  return (
    <div className="w-mdlab">
      <div className="w-md-toolbar">
        <div className="w-md-modes" role="group" aria-label="Vista del editor">
          {(['split', 'edit', 'view'] as MdMode[]).map((value) => (
            <button
              key={value}
              type="button"
              className={mode === value ? 'is-active' : ''}
              onClick={() => setMode(value)}
            >
              {value === 'split' ? 'Dividido' : value === 'edit' ? 'Editar' : 'Vista previa'}
            </button>
          ))}
        </div>
        <div className="w-md-tools">
          {tools.map((tool) => (
            <button key={tool.label} type="button" title={tool.title} aria-label={tool.title} onClick={tool.run}>
              {tool.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`w-md-panes is-${mode}`}>
        <textarea
          ref={area}
          className="w-md-input"
          value={text}
          spellCheck={false}
          aria-label="Editor markdown de demostración"
          onChange={(event) => {
            setText(event.target.value);
            noteActivity();
          }}
        />
        <div className="w-md w-md-preview" dangerouslySetInnerHTML={{ __html: html }} />
      </div>

      <div className="w-md-foot">
        <span>CodeMirror 6 · markdown</span>
        <span>{saving ? 'guardando…' : `${text.length} caracteres · guardado`}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Folders                                                           */
/* ------------------------------------------------------------------ */

export function FolderLab() {
  const { view, setView, folderCounts } = useNts();
  const [open, setOpen] = useState<Record<string, boolean>>({ organizar: true, conectar: true });

  const rows: ReactNode[] = [];
  const walk = (parent: string | null, depth: number) => {
    for (const folder of childFolders(parent)) {
      const children = childFolders(folder.id);
      const expanded = open[folder.id] ?? false;
      const active = view === `folder:${folder.id}`;
      rows.push(
        <div
          key={folder.id}
          className={`w-ftree-row${active ? ' is-active' : ''}`}
          style={{ paddingLeft: 8 + depth * 16 }}
        >
          <button
            type="button"
            className={`w-ftree-toggle${expanded ? ' is-open' : ''}`}
            aria-label={children.length ? `${expanded ? 'Cerrar' : 'Abrir'} ${folder.name}` : undefined}
            aria-expanded={children.length ? expanded : undefined}
            disabled={children.length === 0}
            onClick={() => setOpen((state) => ({ ...state, [folder.id]: !expanded }))}
          >
            {children.length ? <IconChevron size={12} /> : <i style={{ background: folder.color }} />}
          </button>
          <button type="button" className="w-ftree-name" onClick={() => setView(`folder:${folder.id}`)}>
            <IconFolder size={14} />
            {folder.name}
            <span>{folderCounts[folder.id] ?? 0}</span>
          </button>
        </div>,
      );
      if (expanded) walk(folder.id, depth + 1);
    }
  };
  walk(null, 0);

  return (
    <div className="w-ftree">
      <div className="w-ftree-head">
        <span>carpetas</span>
        <span>{FOLDERS.length} · 2 niveles</span>
      </div>
      {rows}
      <p className="w-lab-hint">
        Pulsa una carpeta: la lista de la izquierda se queda con su contenido, incluidas las carpetas de dentro.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Tags                                                              */
/* ------------------------------------------------------------------ */

export function TagLab() {
  const { current, addTag, removeTag, tagCounts, view, setView } = useNts();
  const [draft, setDraft] = useState('');

  return (
    <div className="w-tags-lab">
      <div className="w-tag-note">
        <p className="w-lab-label">Etiquetas de «{current.title}»</p>
        <div className="w-chip-row">
          {current.tags.map((tag) => (
            <span key={tag} className="w-chip is-own">
              #{tag}
              <button type="button" aria-label={`Quitar la etiqueta ${tag}`} onClick={() => removeTag(current.id, tag)}>
                <IconClose size={10} />
              </button>
            </span>
          ))}
          {current.tags.length === 0 ? <span className="w-muted">sin etiquetas</span> : null}
        </div>
        <form
          className="w-tag-form"
          onSubmit={(event) => {
            event.preventDefault();
            addTag(current.id, draft);
            setDraft('');
          }}
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="nueva-etiqueta"
            aria-label="Nueva etiqueta para esta nota"
          />
          <button type="submit" className="w-mini-btn">
            <IconPlus size={12} /> Añadir
          </button>
        </form>
      </div>

      <div className="w-tag-cloud">
        <p className="w-lab-label">Todas las etiquetas</p>
        <div className="w-chip-row">
          {tagCounts.map(({ tag, count }) => (
            <button
              key={tag}
              type="button"
              className={`w-chip${view === `tag:${tag}` ? ' is-active' : ''}`}
              onClick={() => setView(`tag:${tag}`)}
            >
              #{tag} <b>{count}</b>
            </button>
          ))}
        </div>
        <p className="w-lab-hint">
          Una nota vive en una carpeta y puede llevar varias etiquetas: dos formas de ordenar lo mismo sin duplicarlo.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Status                                                            */
/* ------------------------------------------------------------------ */

const STATUS_TEXT: Record<Exclude<Status, ''>, string> = {
  active: 'en ello',
  onhold: 'aparcada',
  completed: 'cerrada',
  dropped: 'descartada',
};

export function StatusLab() {
  const { current, setStatus } = useNts();

  return (
    <div className="w-status-lab">
      {STATUS_ORDER.map((status) => {
        const meta = STATUS_META[status];
        return (
          <button
            key={status}
            type="button"
            className={`w-status-option${current.status === status ? ' is-active' : ''}`}
            onClick={() => setStatus(current.id, status)}
            aria-pressed={current.status === status}
          >
            <img src={meta.icon} alt="" width={14} height={14} />
            <span>
              <strong>{meta.label}</strong>
              <small>{STATUS_TEXT[status]}</small>
            </span>
          </button>
        );
      })}
      <button
        type="button"
        className={`w-status-option is-none${current.status === '' ? ' is-active' : ''}`}
        onClick={() => setStatus(current.id, '')}
        aria-pressed={current.status === ''}
      >
        <i aria-hidden="true" />
        <span>
          <strong>Sin estado</strong>
          <small>como una nota normal</small>
        </span>
      </button>
      <p className="w-lab-hint">
        El icono aparece en la lista y el estado cuenta en la barra lateral. Es opcional: ninguna nota está obligada a
        tener uno.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Wiki links                                                        */
/* ------------------------------------------------------------------ */

const LINK_SAMPLE = 'Esto sigue en [[El grafo]] y también se puede buscar desde [[Buscar]].\n';
const LINK_RE = /\[\[([^\]]+)\]\]/g;

export function LinkLab() {
  const { notes, current, select, backlinks } = useNts();
  const [text, setText] = useState(LINK_SAMPLE);

  const refs = useMemo(() => {
    const found: { raw: string; id: string | null; title: string }[] = [];
    for (const match of text.matchAll(LINK_RE)) {
      const raw = match[1].trim();
      const target = notes.find(
        (note) => normalize(note.title) === normalize(raw) || note.id === normalize(raw),
      );
      found.push({ raw, id: target?.id ?? null, title: target?.title ?? raw });
    }
    return found;
  }, [text, notes]);

  const incoming = backlinks(current.id);
  const outgoing = current.links
    .map((id) => notes.find((note) => note.id === id))
    .filter((note): note is NonNullable<typeof note> => Boolean(note));

  return (
    <div className="w-link-lab">
      <div className="w-link-editor">
        <p className="w-lab-label">Escribe un enlace con dobles corchetes</p>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Texto con enlaces wiki de demostración"
        />
        <div className="w-link-resolved">
          {refs.length === 0 ? <span className="w-muted">ningún enlace todavía</span> : null}
          {refs.map((ref, index) =>
            ref.id ? (
              <button key={`${ref.raw}-${index}`} type="button" className="w-wikilink" onClick={() => select(ref.id!)}>
                {ref.title} <IconArrow size={11} />
              </button>
            ) : (
              <span key={`${ref.raw}-${index}`} className="w-wikilink is-missing">
                {ref.raw} · sin nota
              </span>
            ),
          )}
        </div>
      </div>

      <div className="w-link-columns">
        <div>
          <p className="w-lab-label">Enlaza desde aquí ({outgoing.length})</p>
          <ul className="w-link-list">
            {outgoing.map((note) => (
              <li key={note.id}>
                <button type="button" onClick={() => select(note.id)}>
                  {note.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="w-lab-label">Backlinks ({incoming.length})</p>
          <ul className="w-link-list">
            {incoming.map((note) => (
              <li key={note.id}>
                <button type="button" onClick={() => select(note.id)}>
                  {note.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="w-lab-hint">
        nts no adivina relaciones: el enlace lo escribes tú. La nota enlazada devuelve el enlace en sus backlinks.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Search                                                            */
/* ------------------------------------------------------------------ */

const SEARCH_TRIES = ['offline', 'carpetas', 'dibujo', 'grafo', 'etiquetas'];

export function SearchLab() {
  const { query, setQuery, setView, notes, select } = useNts();
  const results = useMemo(() => {
    const active = notes.filter((note) => !note.trashed);
    const value = normalize(query.trim());
    if (!value) return active.slice(0, 5);
    return active.filter((note) =>
      normalize([note.title, note.excerpt, note.keywords, note.tags.join(' ')].join(' ')).includes(value),
    );
  }, [notes, query]);

  return (
    <div className="w-search-lab">
      <div className="w-search-field">
        <input
          value={query}
          onChange={(event) => {
            setView('all-notes');
            setQuery(event.target.value);
          }}
          placeholder="Prueba: offline, carpetas, dibujo…"
          aria-label="Buscar en las notas"
        />
        {query ? (
          <button type="button" aria-label="Limpiar búsqueda" onClick={() => setQuery('')}>
            <IconClose size={12} />
          </button>
        ) : null}
      </div>
      <div className="w-chip-row">
        {SEARCH_TRIES.map((word) => (
          <button
            key={word}
            type="button"
            className={`w-chip${query === word ? ' is-active' : ''}`}
            onClick={() => {
              setView('all-notes');
              setQuery(word);
            }}
          >
            {word}
          </button>
        ))}
      </div>
      <div className="w-search-results">
        <p className="w-lab-label">
          {query ? `${results.length} resultado${results.length === 1 ? '' : 's'}` : 'Todas las notas'}
        </p>
        <ul>
          {results.map((note) => (
            <li key={note.id}>
              <button type="button" onClick={() => select(note.id)}>
                <span>{note.title}</span>
                <small>{note.tags.map((tag) => `#${tag}`).join(' ')}</small>
              </button>
            </li>
          ))}
          {query && results.length === 0 ? <li className="w-empty-line">Nada con «{query}».</li> : null}
        </ul>
      </div>
      <p className="w-lab-hint">
        La búsqueda mira título, cuerpo y etiquetas. En el escritorio, <kbd>Ctrl</kbd> + <kbd>F</kbd> busca carpetas.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Graph                                                             */
/* ------------------------------------------------------------------ */

interface GNode {
  id: string;
  title: string;
  folder: string;
  color: string;
  x: number;
  y: number;
  z: number;
}

interface GPoint {
  id: string;
  x: number;
  y: number;
  scale: number;
}

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function spherePoint(index: number, total: number): [number, number, number] {
  const y = total === 1 ? 0 : 1 - (index / (total - 1)) * 2;
  const radius = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = index * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(theta) * radius, y, Math.sin(theta) * radius];
}

export function GraphLab({ full = false, onOpen }: { full?: boolean; onOpen?: (id: string) => void } = {}) {
  const { notes, currentId, select, folderCounts, setView } = useNts();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const projected = useRef<GPoint[]>([]);
  const hovered = useRef<string | null>(null);
  const [hoverTitle, setHoverTitle] = useState<string | null>(null);

  const nodes = useMemo<GNode[]>(() => {
    const pages = notes.filter((note) => note.kind === 'page');
    const roots = FOLDERS.filter((folder) => !folder.parent).map((folder) => folder.id);
    return pages.map((note) => {
      const root = note.folder ? FOLDERS.find((folder) => folder.id === note.folder)?.parent ?? note.folder : roots[0];
      const center = spherePoint(roots.indexOf(root), roots.length);
      const jx = (hash(note.id) - 0.5) * 0.62;
      const jy = (hash(`${note.id}y`) - 0.5) * 0.62;
      const jz = (hash(`${note.id}z`) - 0.5) * 0.62;
      return {
        id: note.id,
        title: note.title,
        folder: root,
        color: folderColor(note.folder),
        x: center[0] * 0.74 + jx,
        y: center[1] * 0.74 + jy,
        z: center[2] * 0.74 + jz,
      };
    });
  }, [notes]);

  const edges = useMemo(() => {
    const known = new Set(nodes.map((node) => node.id));
    const seen = new Set<string>();
    const list: [string, string][] = [];
    for (const note of notes) {
      if (note.kind !== 'page') continue;
      for (const target of note.links) {
        if (!known.has(target)) continue;
        const key = [note.id, target].sort().join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        list.push([note.id, target]);
      }
    }
    return list;
  }, [nodes, notes]);

  const rotation = useRef({ x: -0.12, y: 0.4, dragging: false, moved: 0, lastX: 0, lastY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const drawLabel = (text: string, x: number, y: number) => {
      ctx.font = '600 11px "Atkinson Hyperlegible", sans-serif';
      const boxWidth = ctx.measureText(text).width + 14;
      const bx = Math.max(6, Math.min(width - boxWidth - 6, x - boxWidth / 2));
      const by = Math.max(6, y - 30);
      ctx.fillStyle = 'rgba(8, 9, 12, 0.9)';
      ctx.fillRect(bx, by, boxWidth, 20);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.strokeRect(bx + 0.5, by + 0.5, boxWidth - 1, 19);
      ctx.fillStyle = '#f0f0f0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + boxWidth / 2, by + 10.5);
    };

    const render = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.44;
      const rotY = rotation.current.y + (reduced ? 0 : time * 0.00009);
      const rotX = rotation.current.x;

      const points = new Map<string, GPoint>();
      for (const node of nodes) {
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const x1 = node.x * cosY - node.z * sinY;
        const z1 = node.x * sinY + node.z * cosY;
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = node.y * sinX + z1 * cosX;
        const scale = 2.4 / (2.4 + z2);
        points.set(node.id, { id: node.id, x: cx + x1 * radius, y: cy + y2 * radius, scale });
      }
      projected.current = Array.from(points.values());

      ctx.lineWidth = 1;
      for (const [from, to] of edges) {
        const a = points.get(from);
        const b = points.get(to);
        if (!a || !b) continue;
        ctx.strokeStyle = `rgba(160, 178, 210, ${0.05 + Math.min(a.scale, b.scale) * 0.07})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      const sorted = [...nodes].sort((a, b) => (points.get(a.id)?.scale ?? 0) - (points.get(b.id)?.scale ?? 0));
      for (const node of sorted) {
        const point = points.get(node.id);
        if (!point) continue;
        const isActive = node.id === currentId;
        const isHover = node.id === hovered.current;
        const size = 2.2 + point.scale * 2.6;
        ctx.globalAlpha = 0.35 + point.scale * 0.55;
        ctx.fillStyle = node.color;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = isActive || isHover ? 16 : 6;
        ctx.beginPath();
        ctx.arc(point.x, point.y, isActive ? size + 1.4 : size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        if (isActive) {
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = node.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(point.x, point.y, size + 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      const hoverNode = nodes.find((node) => node.id === hovered.current);
      const hoverPoint = hoverNode ? points.get(hoverNode.id) : null;
      if (hoverNode && hoverPoint) drawLabel(hoverNode.title, hoverPoint.x, hoverPoint.y);
      else {
        const active = nodes.find((node) => node.id === currentId);
        const activePoint = active ? points.get(active.id) : null;
        if (active && activePoint) drawLabel(active.title, activePoint.x, activePoint.y);
      }

      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [nodes, edges, currentId]);

  const hit = (clientX: number, clientY: number): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best: { id: string; distance: number } | null = null;
    for (const point of projected.current) {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < 13 && (!best || distance < best.distance)) best = { id: point.id, distance };
    }
    return best?.id ?? null;
  };

  const setHover = (id: string | null) => {
    if (hovered.current === id) return;
    hovered.current = id;
    const title = nodes.find((node) => node.id === id)?.title ?? null;
    setHoverTitle(title);
    const canvas = canvasRef.current;
    if (canvas) canvas.style.cursor = id ? 'pointer' : 'grab';
  };

  return (
    <div className={`w-graph${full ? ' is-full' : ''}`}>
      <div className="w-graph-stage" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Grafo de las notas de esta web, agrupadas por carpeta. Arrastra para girarlo y pulsa un nodo para abrir su nota."
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            rotation.current.dragging = true;
            rotation.current.moved = 0;
            rotation.current.lastX = event.clientX;
            rotation.current.lastY = event.clientY;
          }}
          onPointerMove={(event) => {
            if (rotation.current.dragging) {
              const dx = event.clientX - rotation.current.lastX;
              const dy = event.clientY - rotation.current.lastY;
              rotation.current.moved += Math.abs(dx) + Math.abs(dy);
              rotation.current.y += dx * 0.008;
              rotation.current.x = Math.max(-1.1, Math.min(1.1, rotation.current.x + dy * 0.006));
              rotation.current.lastX = event.clientX;
              rotation.current.lastY = event.clientY;
              return;
            }
            setHover(hit(event.clientX, event.clientY));
          }}
          onPointerUp={(event) => {
            rotation.current.dragging = false;
            if (rotation.current.moved < 5) {
              const id = hit(event.clientX, event.clientY);
              if (id) (onOpen ?? select)(id);
            }
          }}
          onPointerLeave={() => setHover(null)}
        />
        <p className="w-graph-caption">
          {hoverTitle ?? 'arrastra para girar · pulsa un nodo para abrir la nota'}
        </p>
      </div>
      <div className="w-graph-legend">
        {FOLDERS.filter((folder) => !folder.parent).map((folder) => (
          <button key={folder.id} type="button" onClick={() => setView(`folder:${folder.id}`)}>
            <i style={{ background: folder.color }} />
            {folder.name}
            <span>{folderCounts[folder.id] ?? 0}</span>
          </button>
        ))}
        <span className="w-graph-legend-note">3D · cortex · folders</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Drawing                                                           */
/* ------------------------------------------------------------------ */

type DrawBg = 'dark' | 'light' | 'grid';
interface Stroke {
  erase: boolean;
  points: { x: number; y: number }[];
}

const BG_FILL: Record<DrawBg, string> = { dark: '#101114', light: '#f2efe7', grid: '#101114' };

export function DrawLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const drawing = useRef(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [bg, setBg] = useState<DrawBg>('dark');
  const [inked, setInked] = useState(false);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const width = rect.width;
    const height = rect.height;

    ctx.fillStyle = BG_FILL[bg];
    ctx.fillRect(0, 0, width, height);

    if (bg === 'grid') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }
    }

    for (const stroke of strokes.current) {
      if (stroke.points.length < 1) continue;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.erase ? 18 : 2.4;
      ctx.strokeStyle = stroke.erase ? BG_FILL[bg] : bg === 'light' ? '#23222a' : '#ecebe4';
      ctx.beginPath();
      const [first] = stroke.points;
      ctx.moveTo(first.x, first.y);
      for (const point of stroke.points.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.lineTo(first.x + 0.01, first.y + 0.01);
      ctx.stroke();
    }
  }, [bg]);

  useEffect(() => {
    render();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(() => render());
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [render]);

  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  return (
    <div className="w-draw">
      <div className="w-draw-bar">
        <div className="w-segmented" role="group" aria-label="Herramienta de dibujo">
          <button type="button" className={tool === 'pen' ? 'is-active' : ''} onClick={() => setTool('pen')}>
            Lápiz
          </button>
          <button type="button" className={tool === 'eraser' ? 'is-active' : ''} onClick={() => setTool('eraser')}>
            Borrador
          </button>
        </div>
        <div className="w-segmented" role="group" aria-label="Fondo del lienzo">
          {(['dark', 'light', 'grid'] as DrawBg[]).map((value) => (
            <button key={value} type="button" className={bg === value ? 'is-active' : ''} onClick={() => setBg(value)}>
              {value === 'dark' ? 'Negro' : value === 'light' ? 'Papel' : 'Cuadrícula'}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="w-mini-btn"
          onClick={() => {
            strokes.current = [];
            setInked(false);
            render();
          }}
        >
          Limpiar
        </button>
      </div>
      <div className="w-draw-stage" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          aria-label="Lienzo de dibujo. Dibuja con el ratón o el dedo."
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drawing.current = true;
            strokes.current.push({ erase: tool === 'eraser', points: [point(event)] });
            setInked(true);
            render();
          }}
          onPointerMove={(event) => {
            if (!drawing.current) return;
            const current = strokes.current[strokes.current.length - 1];
            if (!current) return;
            current.points.push(point(event));
            render();
          }}
          onPointerUp={() => {
            drawing.current = false;
          }}
          onPointerCancel={() => {
            drawing.current = false;
          }}
        />
        {inked ? null : <p className="w-draw-hint">dibuja aquí</p>}
      </div>
      <p className="w-lab-hint">
        El trazo se guarda como datos, no como imagen. En la app hay zoom, borrador y los mismos tres fondos.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Offline                                                           */
/* ------------------------------------------------------------------ */

export function OfflineLab() {
  const { offline, pending, syncing, lastSync, goOffline, queueChange, reconnect } = useNts();

  return (
    <div className="w-offline">
      <div className="w-offline-head">
        <span className={`w-dot${offline ? ' is-off' : ' is-on'}`} aria-hidden="true" />
        <div>
          <strong>{syncing ? 'Sincronizando…' : offline ? 'Sin conexión' : 'Conectado'}</strong>
          <p>
            {syncing
              ? 'Enviando los cambios que esperaban en la cola.'
              : offline
                ? 'Puedes seguir editando: nada se pierde, se queda en cola.'
                : `Todo al día · última sincronización ${timeAgo(lastSync)}`}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={offline}
          aria-label={offline ? 'Volver a conectar' : 'Desconectar la red'}
          className={`w-switch${offline ? ' is-on' : ''}`}
          onClick={() => goOffline(!offline)}
        >
          <span />
        </button>
      </div>

      <div className="w-queue">
        <div>
          <span>cambios en cola</span>
          <strong>{pending}</strong>
        </div>
        <div>
          <span>última sincronización</span>
          <strong>{timeAgo(lastSync)}</strong>
        </div>
      </div>

      <div className="w-offline-actions">
        <button type="button" onClick={queueChange} disabled={!offline || syncing}>
          Añadir un cambio sin red
        </button>
        <button type="button" className="w-mini-btn is-primary" onClick={reconnect} disabled={!offline || syncing}>
          {syncing ? 'Sincronizando…' : 'Reconectar'}
        </button>
      </div>

      <p className="w-lab-hint">
        Simulación. En la app la cola es FIFO, cada operación lleva una <code>Idempotency-Key</code> y los reintentos
        esperan con backoff de 1,5 s a 60 s. Un <code>401</code> espera sesión; un <code>400</code> se queda retenido
        con su error visible.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Export                                                            */
/* ------------------------------------------------------------------ */

function slugify(value: string): string {
  return normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nota';
}

export function ExportLab() {
  const { current, folderPathOf } = useNts();
  const [format, setFormat] = useState<'md' | 'json'>('md');

  const content = current.kind === 'scratch' ? current.content ?? '' : current.excerpt;
  const markdown = `---\ntitle: ${current.title}\ntags: [${current.tags.join(', ')}]\nstatus: ${current.status || 'none'}\nfolder: ${folderPathOf(current.folder) || '/'}\ncreated: 2026-11-29\n---\n\n${content}\n`;
  const json = JSON.stringify(
    {
      name: current.title,
      tags: current.tags,
      status: current.status || null,
      folder: folderPathOf(current.folder) || null,
      content,
    },
    null,
    2,
  );

  const download = () => {
    const blob = new Blob([format === 'md' ? markdown : json], {
      type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slugify(current.title)}.${format}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-export">
      <div className="w-export-bar">
        <div className="w-segmented" role="group" aria-label="Formato de exportación">
          <button type="button" className={format === 'md' ? 'is-active' : ''} onClick={() => setFormat('md')}>
            Markdown
          </button>
          <button type="button" className={format === 'json' ? 'is-active' : ''} onClick={() => setFormat('json')}>
            JSON
          </button>
        </div>
        <button type="button" className="w-mini-btn is-primary" onClick={download}>
          Descargar .{format}
        </button>
      </div>
      <pre className="w-export-code">
        <code>{format === 'md' ? markdown : json}</code>
      </pre>
      <p className="w-lab-hint">
        La app exporta la nota entera con sus metadatos y sus imágenes. El ZIP de una nota, el ZIP de todo y la
        importación de <code>.md</code>, <code>.txt</code>, <code>.json</code> y <code>.zip</code> son parte de la
        versión premium.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shortcuts                                                         */
/* ------------------------------------------------------------------ */

const SHORTCUTS: { keys: string[]; action: string }[] = [
  { keys: ['Ctrl', 'F'], action: 'Buscar carpetas' },
  { keys: ['Ctrl', 'Shift', 'N'], action: 'Modo enfoque' },
  { keys: ['Ctrl', 'Shift', 'D'], action: 'Nota de dibujo' },
  { keys: ['Alt', 'B'], action: 'Negrita' },
  { keys: ['Alt', 'I'], action: 'Cursiva' },
  { keys: ['Alt', 'K'], action: 'Enlace' },
  { keys: ['Ctrl', 'P'], action: 'Vista previa' },
  { keys: ['Esc'], action: 'Cerrar paneles y modales' },
];

export function ShortcutsLab() {
  const { addScratch } = useNts();

  return (
    <div className="w-shortcuts">
      <div className="w-shortcut-actions">
        <button type="button" className="w-mini-btn" onClick={addScratch}>
          Crear una nota
        </button>
      </div>
      <ul className="w-shortcut-list">
        {SHORTCUTS.map((shortcut) => (
          <li key={shortcut.action}>
            <span>{shortcut.action}</span>
            <span className="w-keys">
              {shortcut.keys.map((key) => (
                <kbd key={key}>{key}</kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

