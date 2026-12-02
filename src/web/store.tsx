import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { FOLDERS, SEED_NOTES, folderById, folderPath, folderScope, normalize } from './data';
import type { Note, Status } from './data';

/**
 * Dashboard state with the desktop app's views: all notes, pinned, trash,
 * folders, tags and statuses. Notes marked as trashed leave every view except
 * Trash, exactly as in the Electron build.
 */

export type View = 'all-notes' | 'pinned' | 'trash' | 'brain' | string;

export interface NtsApi {
  notes: Note[];
  current: Note;
  currentId: string;
  select: (id: string) => void;
  query: string;
  setQuery: (value: string) => void;
  view: View;
  setView: (view: View) => void;
  filtered: Note[];
  folderCounts: Record<string, number>;
  tagCounts: { tag: string; count: number }[];
  statusCounts: Record<string, number>;
  pinnedCount: number;
  trashCount: number;
  existingTags: string[];
  setStatus: (id: string, status: Status) => void;
  togglePin: (id: string) => void;
  addTag: (id: string, tag: string) => void;
  removeTag: (id: string, tag: string) => void;
  renameNote: (id: string, title: string) => void;
  addScratch: () => void;
  updateScratch: (id: string, patch: Partial<Pick<Note, 'content'>>) => void;
  trashNote: (id: string) => void;
  restoreNote: (id: string) => void;
  deletePermanently: (id: string) => void;
  saving: boolean;
  noteActivity: () => void;
  offline: boolean;
  pending: number;
  syncing: boolean;
  lastSync: number;
  goOffline: (value: boolean) => void;
  queueChange: () => void;
  reconnect: () => void;
  backlinks: (id: string) => Note[];
  folderPathOf: (id: string | null) => string;
  folderName: (id: string) => string;
}

const NtsContext = createContext<NtsApi | null>(null);

export function useNts(): NtsApi {
  const api = useContext(NtsContext);
  if (!api) throw new Error('useNts must be used inside NtsProvider');
  return api;
}

function cleanTag(value: string): string {
  return value
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, '-')
    .toLowerCase();
}

export function NtsProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>(SEED_NOTES);
  const [currentId, setCurrentId] = useState('bienvenida');
  const [query, setQueryState] = useState('');
  const [view, setViewState] = useState<View>('all-notes');
  const [saving, setSaving] = useState(false);
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(() => Date.now() - 40_000);
  const saveTimer = useRef<number | undefined>(undefined);
  const syncTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(saveTimer.current);
      window.clearTimeout(syncTimer.current);
    },
    [],
  );

  const noteActivity = useCallback(() => {
    setSaving(true);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setSaving(false), 900);
    if (offline) setPending((value) => value + 1);
  }, [offline]);

  const select = useCallback((id: string) => setCurrentId(id), []);

  const setQuery = useCallback((value: string) => setQueryState(value), []);

  const setView = useCallback((next: View) => {
    setViewState(next);
    setQueryState('');
  }, []);

  const mutate = useCallback(
    (id: string, change: (note: Note) => Note) => {
      setNotes((list) => list.map((note) => (note.id === id ? { ...change(note), updated: Date.now() } : note)));
      noteActivity();
    },
    [noteActivity],
  );

  const setStatus = useCallback(
    (id: string, status: Status) => mutate(id, (note) => ({ ...note, status })),
    [mutate],
  );

  const togglePin = useCallback(
    (id: string) => mutate(id, (note) => ({ ...note, pinned: !note.pinned })),
    [mutate],
  );

  const addTag = useCallback(
    (id: string, raw: string) => {
      const tag = cleanTag(raw);
      if (!tag) return;
      mutate(id, (note) => ({ ...note, tags: Array.from(new Set([...note.tags, tag])) }));
    },
    [mutate],
  );

  const removeTag = useCallback(
    (id: string, tag: string) =>
      mutate(id, (note) => ({ ...note, tags: note.tags.filter((item) => item !== tag) })),
    [mutate],
  );

  const renameNote = useCallback(
    (id: string, title: string) => mutate(id, (note) => ({ ...note, title })),
    [mutate],
  );

  const addScratch = useCallback(() => {
    const id = `scratch-${Date.now()}`;
    const note: Note = {
      id,
      title: '',
      folder: null,
      tags: [],
      status: '',
      pinned: false,
      updated: Date.now(),
      excerpt: '',
      keywords: '',
      links: [],
      kind: 'scratch',
      content: '',
      trashed: false,
    };
    setNotes((list) => [note, ...list]);
    setCurrentId(id);
    setViewState('all-notes');
    setQueryState('');
    noteActivity();
  }, [noteActivity]);

  const updateScratch = useCallback(
    (id: string, patch: Partial<Pick<Note, 'content'>>) => {
      setNotes((list) =>
        list.map((note) => {
          if (note.id !== id) return note;
          const content = patch.content ?? note.content ?? '';
          return { ...note, ...patch, excerpt: content.slice(0, 140), updated: Date.now() };
        }),
      );
      noteActivity();
    },
    [noteActivity],
  );

  const trashNote = useCallback(
    (id: string) => {
      const remaining = notes.filter((note) => !note.trashed && note.id !== id);
      setNotes((list) => list.map((note) => (note.id === id ? { ...note, trashed: true } : note)));
      if (id === currentId && remaining.length > 0) setCurrentId(remaining[0].id);
      noteActivity();
    },
    [notes, currentId, noteActivity],
  );

  const restoreNote = useCallback(
    (id: string) => {
      setNotes((list) => list.map((note) => (note.id === id ? { ...note, trashed: false } : note)));
      noteActivity();
    },
    [noteActivity],
  );

  const deletePermanently = useCallback(
    (id: string) => {
      const remaining = notes.filter((note) => note.id !== id);
      setNotes(remaining);
      if (id === currentId && remaining.length > 0) setCurrentId(remaining[0].id);
      noteActivity();
    },
    [notes, currentId, noteActivity],
  );

  const queueChange = useCallback(() => {
    setPending((value) => value + 1);
    setSaving(true);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setSaving(false), 700);
  }, []);

  const reconnect = useCallback(() => {
    if (!offline || syncing) return;
    setSyncing(true);
    window.clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(() => {
      setOffline(false);
      setSyncing(false);
      setPending(0);
      setLastSync(Date.now());
    }, 1200);
  }, [offline, syncing]);

  const goOffline = useCallback(
    (value: boolean) => {
      if (value) {
        setOffline(true);
        setLastSync(Date.now());
      } else {
        reconnect();
      }
    },
    [reconnect],
  );

  const activeNotes = useMemo(() => notes.filter((note) => !note.trashed), [notes]);
  const current = notes.find((note) => note.id === currentId) ?? activeNotes[0] ?? notes[0];

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { '': 0, active: 0, onhold: 0, completed: 0, dropped: 0 };
    for (const note of activeNotes) counts[note.status] += 1;
    return counts;
  }, [activeNotes]);

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const folder of FOLDERS) {
      const scope = new Set(folderScope(folder.id));
      counts[folder.id] = activeNotes.filter((note) => note.folder && scope.has(note.folder)).length;
    }
    return counts;
  }, [activeNotes]);

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of activeNotes) {
      for (const tag of note.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return Array.from(counts, ([tag, count]) => ({ tag, count })).sort(
      (a, b) => b.count - a.count || a.tag.localeCompare(b.tag),
    );
  }, [activeNotes]);

  const existingTags = useMemo(() => tagCounts.map((item) => item.tag), [tagCounts]);

  const pinnedCount = useMemo(() => activeNotes.filter((note) => note.pinned).length, [activeNotes]);
  const trashCount = useMemo(() => notes.filter((note) => note.trashed).length, [notes]);

  const filtered = useMemo(() => {
    const scope =
      view === 'trash'
        ? notes.filter((note) => note.trashed)
        : view === 'pinned'
          ? activeNotes.filter((note) => note.pinned)
          : view.startsWith('folder:')
            ? activeNotes.filter((note) => {
                const ids = new Set(folderScope(view.slice(7)));
                return note.folder ? ids.has(note.folder) : false;
              })
            : view.startsWith('tag:')
              ? activeNotes.filter((note) => note.tags.includes(view.slice(4)))
              : view.startsWith('status:')
                ? activeNotes.filter((note) => note.status === view.slice(7))
                : activeNotes;

    const titleQuery = normalize(query.trim());
    const matched = titleQuery
      ? scope.filter((note) => normalize(note.title).includes(titleQuery))
      : scope;

    return [...matched].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated);
  }, [activeNotes, notes, query, view]);

  const backlinks = useCallback(
    (id: string) => activeNotes.filter((note) => note.links.includes(id) && note.kind === 'page'),
    [activeNotes],
  );

  const api: NtsApi = {
    notes,
    current,
    currentId,
    select,
    query,
    setQuery,
    view,
    setView,
    filtered,
    folderCounts,
    tagCounts,
    statusCounts,
    pinnedCount,
    trashCount,
    existingTags,
    setStatus,
    togglePin,
    addTag,
    removeTag,
    renameNote,
    addScratch,
    updateScratch,
    trashNote,
    restoreNote,
    deletePermanently,
    saving,
    noteActivity,
    offline,
    pending,
    syncing,
    lastSync,
    goOffline,
    queueChange,
    reconnect,
    backlinks,
    folderPathOf: folderPath,
    folderName: (id: string) => folderById(id)?.name ?? id,
  };

  return <NtsContext.Provider value={api}>{children}</NtsContext.Provider>;
}
