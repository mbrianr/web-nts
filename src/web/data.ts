export type Status = '' | 'active' | 'onhold' | 'completed' | 'dropped';

export interface Folder {
  id: string;
  name: string;
  parent: string | null;
  color: string;
}

export interface Note {
  id: string;
  title: string;
  folder: string | null;
  tags: string[];
  status: Status;
  pinned: boolean;
  updated: number;
  excerpt: string;
  /** Body words the list search can match, since page bodies are live components. */
  keywords: string;
  /** Outgoing wiki-links, by note id: what the graph and backlinks use. */
  links: string[];
  kind: 'page' | 'scratch';
  content?: string;
  trashed: boolean;
}

export const RELEASES = 'https://github.com/lyfthora/nts/releases';
export const REPO = 'https://github.com/mbrianr/nts';
export const VERSION = '1.3.0';

export const STATUS_META: Record<Exclude<Status, ''>, { label: string; icon: string }> = {
  active: { label: 'Activa', icon: '/icons/button.png' },
  onhold: { label: 'En pausa', icon: '/icons/pause.png' },
  completed: { label: 'Terminada', icon: '/icons/checked.png' },
  dropped: { label: 'Descartada', icon: '/icons/remove.png' },
};

export const STATUS_ORDER: Exclude<Status, ''>[] = ['active', 'onhold', 'completed', 'dropped'];

export const FOLDERS: Folder[] = [
  { id: 'empezar', name: 'empezar', parent: null, color: '#5eead4' },
  { id: 'escribir', name: 'escribir', parent: null, color: '#60a5fa' },
  { id: 'organizar', name: 'organizar', parent: null, color: '#a78bfa' },
  { id: 'etiquetas', name: 'etiquetas', parent: 'organizar', color: '#f472b6' },
  { id: 'conectar', name: 'conectar', parent: null, color: '#fbbf24' },
  { id: 'buscar', name: 'buscar', parent: 'conectar', color: '#34d399' },
  { id: 'datos', name: 'datos', parent: null, color: '#fb7185' },
];

const now = Date.now();
const min = 60_000;
const hour = 60 * min;
const day = 24 * hour;

type PageSeed = Omit<Note, 'kind' | 'content' | 'trashed'>;

const pages: PageSeed[] = [
  {
    id: 'bienvenida',
    title: 'Empieza por aquí',
    folder: 'empezar',
    tags: ['nts'],
    status: 'active',
    pinned: true,
    updated: now - 3 * min,
    excerpt: 'Esta web es la app. Pulsa, filtra, escribe: todo lo que ves funciona, y cada nota explica una parte de nts.',
    keywords:
      'bienvenida introduccion empezar descargar app escritorio electron windows linux gratis demo interactiva',
    links: ['escribir', 'carpetas', 'enlaces', 'grafo', 'buscar', 'offline', 'exportar', 'no-hace'],
  },
  {
    id: 'atajos',
    title: 'Atajos de teclado',
    folder: 'empezar',
    tags: ['atajos', 'editor'],
    status: '',
    pinned: false,
    updated: now - 2 * hour,
    excerpt: 'Ctrl+K para llegar a cualquier nota, N para una nueva, Alt+B para negrita. Los mismos atajos en web y escritorio.',
    keywords: 'teclado atajos shortcuts comandos palette paleta ctrl cmd alt buscar nota nueva foco',
    links: ['escribir', 'buscar'],
  },
  {
    id: 'escribir',
    title: 'Escribir en markdown',
    folder: 'escribir',
    tags: ['markdown', 'editor'],
    status: 'active',
    pinned: true,
    updated: now - 12 * min,
    excerpt: 'CodeMirror 6 con barra de formato, vista previa, checkboxes y tablas. Escribe a la derecha: el markdown es el formato.',
    keywords:
      'markdown editor codemirror formato negrita cursiva listas tablas codigo preview vista previa checkboxes imagenes indice',
    links: ['enlaces', 'atajos', 'dibujo'],
  },
  {
    id: 'dibujo',
    title: 'Dibujar a mano',
    folder: 'escribir',
    tags: ['dibujo'],
    status: '',
    pinned: false,
    updated: now - 5 * hour,
    excerpt: 'Notas de tipo dibujo con lápiz, borrador, zoom y tres fondos. El trazo se guarda como datos, no como captura.',
    keywords: 'dibujo canvas lapiz borrador zoom fondos cuadricula trazo perfect freehand nota dibujar',
    links: ['escribir'],
  },
  {
    id: 'carpetas',
    title: 'Carpetas dentro de carpetas',
    folder: 'organizar',
    tags: ['orden'],
    status: 'active',
    pinned: false,
    updated: now - 8 * hour,
    excerpt: 'Un árbol que se abre hasta donde necesites, con arrastrar y soltar. Abre una carpeta y mira cómo cambia la lista.',
    keywords: 'carpetas folders arbol anidadas arrastrar soltar drag drop mover organizar jerarquia',
    links: ['etiquetas', 'estados'],
  },
  {
    id: 'etiquetas',
    title: 'Etiquetas',
    folder: 'etiquetas',
    tags: ['orden'],
    status: '',
    pinned: false,
    updated: now - 9 * hour,
    excerpt: 'Una nota puede llevar varias etiquetas a la vez. Añade una aquí y filtra la lista sin mover la nota de su carpeta.',
    keywords: 'etiquetas tags filtros transversal clasificar varias nota contar',
    links: ['buscar', 'carpetas'],
  },
  {
    id: 'estados',
    title: 'Cuatro estados',
    folder: 'organizar',
    tags: ['orden', 'estados'],
    status: 'onhold',
    pinned: false,
    updated: now - 10 * hour,
    excerpt: 'Activa, en pausa, terminada o descartada. Sirve para saber en qué anda una nota sin abrirla.',
    keywords: 'estados status activa pausa terminada descartada progreso flujo',
    links: ['carpetas'],
  },
  {
    id: 'enlaces',
    title: 'Enlaces entre notas',
    folder: 'conectar',
    tags: ['enlaces'],
    status: 'active',
    pinned: false,
    updated: now - 13 * hour,
    excerpt: 'Escribe [[otra nota]] y las dos quedan conectadas. Los backlinks te devuelven el enlace, sin salir de la nota.',
    keywords: 'enlaces wiki links backlinks forward linked nota conectar referencias grafo',
    links: ['grafo', 'buscar'],
  },
  {
    id: 'grafo',
    title: 'El grafo',
    folder: 'conectar',
    tags: ['grafo', 'enlaces'],
    status: '',
    pinned: false,
    updated: now - 15 * hour,
    excerpt: 'Un cerebro que gira con tus notas dentro. Toca un nodo para abrirlo; arrastra para mirarlo desde otro lado.',
    keywords: 'grafo brain graph 3d cortex folders nodos conexiones girar arrastrar cerebro',
    links: ['enlaces', 'buscar'],
  },
  {
    id: 'buscar',
    title: 'Buscar',
    folder: 'buscar',
    tags: ['buscar'],
    status: 'completed',
    pinned: false,
    updated: now - 20 * hour,
    excerpt: 'Título, cuerpo y etiquetas. Escribes y la lista se queda con lo que importa; Ctrl+F busca carpetas.',
    keywords: 'buscar search encontrar filtro titulo cuerpo etiquetas resultados query',
    links: ['grafo'],
  },
  {
    id: 'offline',
    title: 'Sin conexión',
    folder: 'datos',
    tags: ['sync'],
    status: 'active',
    pinned: false,
    updated: now - 1 * day,
    excerpt: 'Offline-first: una caché por cuenta y una cola de cambios. Apaga la red aquí y sigue editando; al volver, se pone al día.',
    keywords: 'offline sin conexion sync sincronizar cola cache reintentos backoff cuenta idempotencia',
    links: ['exportar', 'enlaces'],
  },
  {
    id: 'exportar',
    title: 'Tus datos salen contigo',
    folder: 'datos',
    tags: ['datos'],
    status: '',
    pinned: false,
    updated: now - 2 * day,
    excerpt: 'Exporta una nota a JSON o Markdown, o todo el contenido en ZIP. Importa .md, .txt, .json y .zip.',
    keywords: 'exportar importar json markdown zip datos copia seguridad salida archivos',
    links: ['offline'],
  },
  {
    id: 'no-hace',
    title: 'Lo que nts no hace',
    folder: 'empezar',
    tags: ['nts'],
    status: 'dropped',
    pinned: false,
    updated: now - 3 * day,
    excerpt: 'No es una web, no es una app móvil y no tiene IA. Esta página existe para que sepas qué compras antes de bajar nada.',
    keywords: 'no hace limites iva movil ios android colaboracion tiempo real bloques base datos nube premium',
    links: ['bienvenida'],
  },
];

export const SEED_NOTES: Note[] = pages.map((page) => ({ ...page, kind: 'page', trashed: false }));

export function folderById(id: string | null): Folder | undefined {
  return FOLDERS.find((folder) => folder.id === id);
}

export function folderPath(id: string | null): string {
  const parts: string[] = [];
  let cursor = folderById(id);
  while (cursor) {
    parts.unshift(cursor.name);
    cursor = folderById(cursor.parent);
  }
  return parts.join(' / ');
}

export function childFolders(parent: string | null): Folder[] {
  return FOLDERS.filter((folder) => folder.parent === parent);
}

/** A folder view includes everything nested under it, as the desktop tree does. */
export function folderScope(id: string): string[] {
  const ids = [id];
  const walk = (parent: string) => {
    for (const child of FOLDERS.filter((folder) => folder.parent === parent)) {
      ids.push(child.id);
      walk(child.id);
    }
  };
  walk(id);
  return ids;
}

export function rootFolderId(id: string | null): string | null {
  let cursor = folderById(id);
  while (cursor?.parent) cursor = folderById(cursor.parent);
  return cursor?.id ?? null;
}

export function folderColor(id: string | null): string {
  const root = rootFolderId(id);
  return folderById(root)?.color ?? '#8391b0';
}

/** Search ignores case and accents: «carpeta» finds «carpetas». */
export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function timeAgo(timestamp: number): string {
  const diff = Math.max(0, Date.now() - timestamp);
  if (diff < min) return 'hace un momento';
  if (diff < hour) {
    const value = Math.round(diff / min);
    return `hace ${value} min`;
  }
  if (diff < day) {
    const value = Math.round(diff / hour);
    return `hace ${value} h`;
  }
  const value = Math.round(diff / day);
  return value === 1 ? 'ayer' : `hace ${value} días`;
}

export function shortDate(timestamp: number): string {
  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' }).format(timestamp);
}

/** The list shows the hour for today, as the desktop list does. */
export function listDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
  }
  return shortDate(timestamp);
}
