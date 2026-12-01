import { memo, useMemo, useRef, useState } from 'react';
import { formatDate, plainText, STATUS_ICON } from './demoData';
import type { Note } from './demoData';

interface NotesListPanelProps {
  notes: Note[];
  currentNoteId: number;
  onSelect: (note: Note) => void;
  onAddNote: () => void;
  onImport: (file: File) => void;
}

const NoteListItem = memo(function NoteListItem({
  note,
  isActive,
  onSelect,
}: {
  note: Note;
  isActive: boolean;
  onSelect: (note: Note) => void;
}) {
  const preview = plainText(note.content);

  return (
    <div className={`note-list-item${isActive ? ' active' : ''}`} onClick={() => onSelect(note)}>
      <div className="note-list-item-title" title={note.name || 'Untitled'}>
        {note.status && (
          <span
            className={`status-icon status-icon-${note.status}`}
            style={{ backgroundImage: `url(${STATUS_ICON[note.status]})`, marginRight: '6px' }}
          />
        )}
        {note.pinned && (
          <svg
            className="pin-icon"
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={2}
            style={{ marginRight: '6px' }}
          >
            <path d="M12 17v5" />
            <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
          </svg>
        )}
        <span>{note.name || 'Untitled'}</span>
      </div>

      {note.tags.length > 0 && (
        <div className="note-list-item-tags">
          {note.tags.map((tag) => (
            <span key={tag} className="note-tag">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className={`note-list-item-preview${preview ? '' : ' note-list-item-empty'}`}>
        {preview || 'Empty note'}
      </div>

      {note.updatedAt && (
        <div className="note-list-item-meta">
          <span>{formatDate(note.updatedAt)}</span>
        </div>
      )}
    </div>
  );
});

export default function NotesListPanel({ notes, currentNoteId, onSelect, onAddNote, onImport }: NotesListPanelProps) {
  const [query, setQuery] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = term ? notes.filter((note) => note.name.toLowerCase().includes(term)) : notes.slice();
    filtered.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
    return filtered;
  }, [notes, query]);

  return (
    <div className="notes-list-panel">
      <div className="panel-header">
        <input
          type="text"
          className="search-input"
          placeholder="Search notes..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="panel-actions">
          <button className="action-btn" title="Import Note" onClick={() => fileRef.current?.click()}>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </button>
          <button className="action-btn" title="Add Note" onClick={onAddNote}>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8z" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".md,.txt,.markdown"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onImport(file);
              event.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="notes-list-body">
        {visible.length === 0 ? (
          <div className="no-items-message">{query ? 'No notes found' : 'No notes'}</div>
        ) : (
          visible.map((note) => (
            <NoteListItem
              key={note.id}
              note={note}
              isActive={currentNoteId === note.id}
              onSelect={onSelect}
            />
          ))
        )}
      </div>
    </div>
  );
}
