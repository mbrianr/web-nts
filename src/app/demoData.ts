export type NoteStatus = '' | 'active' | 'onhold' | 'completed' | 'dropped';

export interface Note {
  id: number;
  name: string;
  content: string;
  tags: string[];
  status: NoteStatus;
  pinned: boolean;
  folderId: number | null;
  updatedAt: number;
}

export const STATUS_ICON: Record<string, string> = {
  active: '/icons/button.png',
  onhold: '/icons/pause.png',
  completed: '/icons/checked.png',
  dropped: '/icons/remove.png',
};

const minutes = 60_000;
const now = Date.now();

export const SEED: Note[] = [
  {
    id: 1,
    name: 'Lo que apunté en el tren',
    content:
      'El tren de las 7:40. La diferencia entre apuntar y recordar:\n\n**apuntar es decidir que eso importa.**\n\nEl resto lo hace el *margen*.',
    tags: ['viaje', 'idea'],
    status: 'active',
    pinned: true,
    folderId: null,
    updatedAt: now - 4 * minutes,
  },
  {
    id: 2,
    name: 'Comprar café',
    content:
      'El de tueste medio, no el de siempre.\n\n- pasar por la tienda de la esquina antes del jueves\n- preguntar si tienen el de Etiopía\n\n> Si no lo tienen, esperar al pedido de diciembre.',
    tags: ['casa'],
    status: '',
    pinned: false,
    folderId: null,
    updatedAt: now - 26 * minutes,
  },
  {
    id: 3,
    name: 'Idea para el ensayo',
    content:
      '# La atención como hospitalidad\n\nEscribir sobre la atención como forma de hospitalidad: lo que miramos es lo que cuidamos.\n\n- `Simone Weil` — la atención\n- Berger — *Ways of Seeing*\n\nBuscar la cita exacta antes de cerrar el primer apartado.',
    tags: ['ensayo', 'idea'],
    status: 'onhold',
    pinned: false,
    folderId: null,
    updatedAt: now - 3 * 60 * minutes,
  },
  {
    id: 4,
    name: 'Reunión del lunes',
    content:
      'Tres decisiones:\n\n1. mover el lanzamiento al 14\n2. cerrar el presupuesto de noviembre\n3. hablar con diseño antes del viernes',
    tags: ['trabajo'],
    status: 'completed',
    pinned: false,
    folderId: null,
    updatedAt: now - 26 * 60 * minutes,
  },
  {
    id: 5,
    name: 'Lecturas de invierno',
    content:
      '- [x] Berger, *Ways of Seeing*\n- [ ] Weil, *La atención*\n- [ ] Un ensayo sobre el aburrimiento, todavía sin autor\n\n~~Dejar de comprar libros hasta terminar estos.~~',
    tags: ['libros'],
    status: '',
    pinned: false,
    folderId: null,
    updatedAt: now - 3 * 24 * 60 * minutes,
  },
];

const timeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const monthDayFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const fullDateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function formatDate(timestamp?: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const today = new Date();

  const timeStr = timeFormatter.format(date);
  if (date.toDateString() === today.toDateString()) return timeStr;

  const startOfWeek = new Date(today);
  const dayOfWeek = today.getDay();
  startOfWeek.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  startOfWeek.setHours(0, 0, 0, 0);

  if (date >= startOfWeek) return `${weekdayFormatter.format(date)} ${timeStr}`;
  if (date.getFullYear() === today.getFullYear()) return `${monthDayFormatter.format(date)}, ${timeStr}`;
  return `${fullDateFormatter.format(date)}, ${timeStr}`;
}

/** Markdown source, flattened to the one grey line the list shows. */
export function plainText(content: string): string {
  return content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
