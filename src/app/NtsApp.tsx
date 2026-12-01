import { useCallback, useMemo, useState } from 'react';
import EditorPanel from './EditorPanel';
import NotesListPanel from './NotesListPanel';
import { SEED } from './demoData';
import type { Note, NoteStatus } from './demoData';

export default function NtsApp({ embedded = false }: { embedded?: boolean }) {
  const [notes, setNotes] = useState<Note[]>(SEED);
  const [currentId, setCurrentId] = useState<number>(SEED[0].id);

  const current = notes.find((note) => note.id === currentId) ?? notes[0];

  const existingTags = useMemo(
    () => Array.from(new Set(notes.flatMap((note) => note.tags))).sort(),
    [notes],
  );

  const update = useCallback((next: Note) => {
    setNotes((list) => list.map((note) => (note.id === next.id ? next : note)));
  }, []);

  const addNote = useCallback(() => {
    const id = Date.now();
    const note: Note = {
      id,
      name: '',
      content: '',
      tags: [],
      status: '',
      pinned: false,
      folderId: null,
      updatedAt: id,
    };
    setNotes((list) => [note, ...list]);
    setCurrentId(id);
  }, []);

  const removeNote = useCallback(
    (target: Note) => {
      setNotes((list) => {
        const rest = list.filter((note) => note.id !== target.id);
        if (rest.length === 0) return list;
        if (target.id === currentId) setCurrentId(rest[0].id);
        return rest;
      });
    },
    [currentId],
  );

  const importNote = useCallback(async (file: File) => {
    const text = await file.text();
    const id = Date.now();
    const note: Note = {
      id,
      name: file.name.replace(/\.(md|markdown|txt)$/i, ''),
      content: text,
      tags: [],
      status: '',
      pinned: false,
      folderId: null,
      updatedAt: id,
    };
    setNotes((list) => [note, ...list]);
    setCurrentId(id);
  }, []);

  return (
    <div className={`nts-app${embedded ? ' is-embedded' : ''}`}>
      <div className="content-container">
        <NotesListPanel
          notes={notes}
          currentNoteId={current.id}
          onSelect={(note) => setCurrentId(note.id)}
          onAddNote={addNote}
          onImport={importNote}
        />
        <EditorPanel
          note={current}
          onChange={update}
          onDelete={removeNote}
          onPin={(note) => update({ ...note, pinned: !note.pinned })}
          onStatus={(note, status: NoteStatus) => update({ ...note, status })}
          onTagAdd={(note, tag) =>
            update({
              ...note,
              tags: Array.from(new Set([...note.tags, tag])),
              updatedAt: Date.now(),
            })
          }
          onTagRemove={(note, tag) => update({ ...note, tags: note.tags.filter((item) => item !== tag) })}
          existingTags={existingTags}
        />
      </div>
    </div>
  );
}
