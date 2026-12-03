import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { NtsProvider, useNts } from './store';
import type { View } from './store';
import { FOLDERS, STATUS_META, STATUS_ORDER, childFolders } from './data';
import type { Status } from './data';
import { NoteView } from './views';
import MarkdownToolbar from './MarkdownToolbar';

/* Three.js only loads when the graph view opens. */
const BrainGraph = lazy(() => import('./BrainGraph'));

/* Dates, formatted as the desktop list does. */
const timeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const monthDayFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const fullDateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const syncTimeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
const syncDateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const time = timeFormatter.format(date);
  if (date.toDateString() === now.toDateString()) return time;

  const startOfWeek = new Date(now);
  const dayOfWeek = now.getDay();
  startOfWeek.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  startOfWeek.setHours(0, 0, 0, 0);
  if (date >= startOfWeek) return `${weekdayFormatter.format(date)} ${time}`;
  if (date.getFullYear() === now.getFullYear()) return `${monthDayFormatter.format(date)}, ${time}`;
  return `${fullDateFormatter.format(date)}, ${time}`;
}

function formatSyncDate(timestamp: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const time = syncTimeFormatter.format(date);
  if (date.toDateString() === new Date().toDateString()) return time;
  return `${syncDateFormatter.format(date)}, ${time}`;
}

/* ---------------- icons, paths taken from the desktop components ---------------- */

function IconFile() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

function IconBrainNav() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.54Z" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.54Z" />
    </svg>
  );
}

function IconPinNav({ filled = false }: { filled?: boolean }) {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2}>
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  );
}

function IconTrash({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function IconFolder() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function IconGear() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx={12} cy={12} r={3} />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function IconExport() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1={12} y1={15} x2={12} y2={3} />
    </svg>
  );
}

function IconImport() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1={12} y1={3} x2={12} y2={15} />
    </svg>
  );
}

function IconAddNote() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8z" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function IconRestore() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

/* ---------------- window bar ---------------- */

function WindowBar() {
  return (
    <div className="note-window-bar">
      <div className="window-title" />
      <div className="window-controls" aria-hidden="true">
        <span className="window-btn minimize-btn" />
        <span className="window-btn close-btn" />
      </div>
    </div>
  );
}

/* ---------------- sidebar ---------------- */

function Sidebar({
  settingsOpen,
  onSettings,
  onCloseSettings,
}: {
  settingsOpen: boolean;
  onSettings: () => void;
  onCloseSettings: () => void;
}) {
  const {
    view,
    setView,
    notes,
    pinnedCount,
    trashCount,
    statusCounts,
    tagCounts,
    folderCounts,
    lastSync,
  } = useNts();
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(FOLDERS.map((folder) => [folder.id, true])),
  );
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const go = (next: View) => {
    onCloseSettings();
    setView(next);
  };

  const rows: ReactNode[] = [];
  const walk = (parent: string | null, level: number) => {
    for (const folder of childFolders(parent)) {
      const kids = childFolders(folder.id);
      const open = expandedFolders[folder.id] ?? false;
      rows.push(
        <div
          key={folder.id}
          className={`folder-item${view === `folder:${folder.id}` ? ' active' : ''}`}
          style={{ paddingLeft: 2 + level * 12 }}
          onClick={() => go(`folder:${folder.id}`)}
        >
          <button
            className="folder-chevron"
            style={{ visibility: kids.length ? 'visible' : 'hidden' }}
            aria-label={`${open ? 'Collapse' : 'Expand'} ${folder.name}`}
            onClick={(event) => {
              event.stopPropagation();
              setExpandedFolders((state) => ({ ...state, [folder.id]: !open }));
            }}
          >
            <svg
              width={12}
              height={12}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
          <IconFolder />
          <span className="folder-name">{folder.name}</span>
          <span className="nav-count">{folderCounts[folder.id] ?? 0}</span>
        </div>,
      );
      if (open) walk(folder.id, level + 1);
    }
  };
  walk(null, 0);

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <pre className="ascii-logo">{`     
██████╗   ██████╗     ██████╗
██╔═══██╗ ╚═██╔═╝   ████╔═══╝
██║   ██║   ██║     ╚═══████╗
██║   ██║   ╚═████╗ ██████╔═╝
╚═╝   ╚═╝     ╚═══╝ ╚═════╝`}</pre>
      </div>
      <div className="sidebar-scroll-container">
        <nav className="sidebar-nav">
          <div className="sidebar-nav-content">
            {!settingsOpen ? (
              <>
                <div className="nav-section" id="mainLinksSection">
                  <a
                    href="#"
                    className={`nav-item${view === 'all-notes' ? ' active' : ''}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go('all-notes');
                    }}
                  >
                    <IconFile />
                    <span>All Notes</span>
                    <span className="nav-count">{notes.filter((note) => !note.trashed).length}</span>
                  </a>
                  <a
                    href="#"
                    className={`nav-item${view === 'brain' ? ' active' : ''}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go('brain');
                    }}
                  >
                    <IconBrainNav />
                    <span>Brain Graph</span>
                  </a>
                  <a
                    href="#"
                    className={`nav-item${view === 'pinned' ? ' active' : ''}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go('pinned');
                    }}
                  >
                    <IconPinNav />
                    <span>Pinned Notes</span>
                    <span className="nav-count">{pinnedCount}</span>
                  </a>
                  <a
                    href="#"
                    className={`nav-item${view === 'trash' ? ' active' : ''}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go('trash');
                    }}
                  >
                    <IconTrash />
                    <span>Trash</span>
                    <span className="nav-count">{trashCount}</span>
                  </a>
                </div>

                <div className="nav-section">
                  <div className="nav-section-header">
                    <button
                      className={`nav-collapse-btn${collapsed.folders ? ' collapsed' : ''}`}
                      onClick={() => setCollapsed((state) => ({ ...state, folders: !state.folders }))}
                      aria-label="Toggle notebooks"
                    >
                      <svg className="chevron" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                    <span>Notebooks</span>
                    <div className="section-actions">
                      <button className="section-action-btn export-btn disabled-premium" title="Premium feature" disabled>
                        <IconExport />
                      </button>
                      <button
                        className="section-action-btn new-folder-btn"
                        title="New Folder"
                        onClick={() => setCollapsed((state) => ({ ...state, folders: false }))}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className={`nav-subsection${collapsed.folders ? ' collapsed' : ''}`} id="foldersSection">
                    <div className="folder-tree">{rows}</div>
                  </div>
                </div>

                <div className="nav-section">
                  <div className="nav-section-header">
                    <button
                      className={`nav-collapse-btn${collapsed.status ? ' collapsed' : ''}`}
                      onClick={() => setCollapsed((state) => ({ ...state, status: !state.status }))}
                      aria-label="Toggle statuses"
                    >
                      <svg className="chevron" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                    <span>Status</span>
                  </div>

                  <div className={`nav-subsection${collapsed.status ? ' collapsed' : ''}`} id="statusSection">
                    {STATUS_ORDER.map((status) => (
                      <a
                        key={status}
                        href="#"
                        className={`nav-item${view === `status:${status}` ? ' active' : ''}`}
                        onClick={(event) => {
                          event.preventDefault();
                          go(`status:${status}`);
                        }}
                      >
                        <span
                          className={`status-dot status-${status}`}
                          style={{ backgroundImage: `url(${STATUS_META[status].icon})` }}
                        />
                        <span>
                          {status === 'onhold' ? 'On Hold' : status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                        <span className="nav-count">{statusCounts[status] ?? 0}</span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="nav-section">
                  <div className="nav-section-header">
                    <button
                      className={`nav-collapse-btn${collapsed.tags ? ' collapsed' : ''}`}
                      onClick={() => setCollapsed((state) => ({ ...state, tags: !state.tags }))}
                      aria-label="Toggle tags"
                    >
                      <svg className="chevron" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                    <span>Tags</span>
                  </div>

                  <div className={`nav-subsection${collapsed.tags ? ' collapsed' : ''}`} id="tagsSection">
                    {tagCounts.map(({ tag, count }) => (
                      <a
                        key={tag}
                        href="#"
                        className={`nav-item nav-nested${view === `tag:${tag}` ? ' active' : ''}`}
                        onClick={(event) => {
                          event.preventDefault();
                          go(`tag:${tag}`);
                        }}
                      >
                        <span className="tag-hash">#</span>
                        <span>{tag}</span>
                        <span className="nav-count">{count}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user-info">
          {settingsOpen ? (
            <a
              href="#"
              className="nav-item sidebar-back-btn"
              onClick={(event) => {
                event.preventDefault();
                onCloseSettings();
              }}
            >
              <span>Back to notes</span>
            </a>
          ) : lastSync > 0 ? (
            <span className="sidebar-sync-time">{formatSyncDate(lastSync)}</span>
          ) : null}
        </div>
        <button
          className="settings-footer-btn"
          onClick={onSettings}
          title="Open settings"
          aria-pressed={settingsOpen}
        >
          <IconGear />
        </button>
      </div>
    </div>
  );
}

/* ---------------- notes list ---------------- */

function NotesListPanel() {
  const { filtered, currentId, select, query, setQuery, addScratch, view } = useNts();

  return (
    <div className="notes-list-panel">
      <div className="panel-header">
        <input
          type="text"
          className="search-input"
          placeholder="Search notes..."
          value={query}
          aria-label="Search notes"
          onChange={(event) => setQuery(event.target.value)}
        />
        {view !== 'trash' ? (
          <div className="panel-actions">
            <button className="action-btn disabled-premium" title="Premium feature" disabled>
              <IconImport />
            </button>
            <button className="action-btn" title="Add Note" onClick={addScratch}>
              <IconAddNote />
            </button>
          </div>
        ) : null}
      </div>

      <div className="notes-list-body">
        {filtered.length === 0 ? (
          <div className="no-items-message">{query ? 'No notes found' : 'No notes'}</div>
        ) : (
          filtered.map((note) => (
            <div
              key={note.id}
              className={`note-list-item${note.id === currentId ? ' active' : ''}`}
              onClick={() => select(note.id)}
            >
              <div className="note-list-item-title" title={note.title || 'Untitled'}>
                {note.status ? (
                  <span
                    className={`status-icon status-icon-${note.status}`}
                    style={{
                      backgroundImage: `url(${STATUS_META[note.status].icon})`,
                      marginRight: '6px',
                    }}
                  />
                ) : null}
                {note.pinned ? (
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
                ) : null}
                <span>{note.title || 'Untitled'}</span>
              </div>

              {note.tags.length > 0 ? (
                <div className="note-list-item-tags">
                  {note.tags.map((tag) => (
                    <span key={tag} className="note-tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}

              <div
                className={`note-list-item-preview${note.excerpt || note.content ? '' : ' note-list-item-empty'
                  }`}
              >
                {note.excerpt || note.content || (view === 'trash' ? 'Trashed note' : 'Empty note')}
              </div>

              <div className="note-list-item-meta">
                <span>{formatDate(note.updated)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------------- status dropdown ---------------- */

function StatusDropdown({
  status,
  onChange,
}: {
  status: Status;
  onChange: (status: Status) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const text = status === 'onhold' ? 'On Hold' : status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Status';
  const icon = status ? STATUS_META[status].icon : null;

  return (
    <div className={`status-dropdown${open ? ' active' : ''}`} ref={ref}>
      <button
        className={`status-btn${status ? ' selected' : ''}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span
          className={`status-dot${status ? ` status-${status}` : ''}`}
          style={icon ? { backgroundImage: `url(${icon})` } : undefined}
        />
        <span className="status-text">{text}</span>
        <svg className="status-chevron" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div className="status-menu" id="statusMenu">
        <div
          className="status-option"
          onClick={() => {
            onChange('');
            setOpen(false);
          }}
        >
          <span>None</span>
        </div>
        {STATUS_ORDER.map((option) => (
          <div
            key={option}
            className="status-option"
            onClick={() => {
              onChange(option);
              setOpen(false);
            }}
          >
            <span
              className={`status-dot status-${option}`}
              style={{ backgroundImage: `url(${STATUS_META[option].icon})` }}
            />
            <span>{option === 'onhold' ? 'On Hold' : option.charAt(0).toUpperCase() + option.slice(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- tags editor ---------------- */

function TagsEditor({
  tags,
  existingTags,
  onAdd,
  onRemove,
}: {
  tags: string[];
  existingTags: string[];
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
}) {
  const [value, setValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    if (!value.trim()) return [];
    const query = value.toLowerCase();
    return existingTags
      .filter((tag) => tag.toLowerCase().includes(query) && !tags.includes(tag))
      .slice(0, 6);
  }, [value, existingTags, tags]);

  useEffect(() => {
    setShowSuggestions(suggestions.length > 0);
    setSelectedIndex(0);
  }, [suggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(event.target as Node) &&
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addTag = (raw: string) => {
    const tag = raw.trim().replace(/,$/g, '');
    if (!tag) return;
    onAdd(tag);
    setValue('');
    setShowSuggestions(false);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (showSuggestions && suggestions.length > 0) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedIndex((index) => (index + 1) % suggestions.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedIndex((index) => (index - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        addTag(suggestions[selectedIndex]);
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        setValue(suggestions[selectedIndex]);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setShowSuggestions(false);
        return;
      }
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      addTag(value);
    }
  };

  return (
    <div className="metadata-item metadata-tags">
      <div className="tags-wrapper" id="tagsWrapper">
        <div className="tags-container" id="tagsContainer">
          {tags.map((tag) => (
            <div key={tag} className="tag-badge">
              <span>{tag}</span>
              <button className="tag-remove" onClick={() => onRemove(tag)} aria-label={`Remove ${tag}`}>
                ×
              </button>
            </div>
          ))}
        </div>
        <div className="tag-input-wrapper">
          <input
            ref={inputRef}
            type="text"
            className="tag-input"
            placeholder="Add Tags"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          />
          {showSuggestions ? (
            <div ref={suggestionsRef} className="tag-suggestions">
              {suggestions.map((tag, index) => (
                <div
                  key={tag}
                  className={`tag-suggestion-item${index === selectedIndex ? ' selected' : ''}`}
                  onClick={() => addTag(tag)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  {tag}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------------- editor ---------------- */

const FORMATS: Record<string, [string, string, string]> = {
  bold: ['**', '**', 'text'],
  italic: ['*', '*', 'text'],
  strikethrough: ['~~', '~~', 'text'],
  h1: ['# ', '', 'Heading'],
  ul: ['- ', '', 'List item'],
  ol: ['1. ', '', 'List item'],
  task: ['- [ ] ', '', 'Task'],
  quote: ['> ', '', 'Quote'],
  code: ['\n```\n', '\n```\n', 'code'],
  inlineCode: ['`', '`', 'code'],
  link: ['[', '](https://)', 'label'],
};

function applyFormat(type: string) {
  const active = document.activeElement;
  const area =
    active instanceof HTMLTextAreaElement
      ? active
      : document.querySelector<HTMLTextAreaElement>('.editor-body textarea');
  if (!area) return;
  const [before, after, fallback] = FORMATS[type] ?? FORMATS.bold;
  const start = area.selectionStart;
  const end = area.selectionEnd;
  const chosen = area.value.slice(start, end) || fallback;
  const next = `${area.value.slice(0, start)}${before}${chosen}${after}${area.value.slice(end)}`;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
  setter?.call(area, next);
  area.dispatchEvent(new Event('input', { bubbles: true }));
  requestAnimationFrame(() => {
    area.focus();
    area.setSelectionRange(start + before.length, start + before.length + chosen.length);
  });
}

function EditorPanel() {
  const {
    current,
    view,
    existingTags,
    setStatus,
    togglePin,
    addTag,
    removeTag,
    renameNote,
    folderPathOf,
    trashNote,
    restoreNote,
    deletePermanently,
  } = useNts();
  const [showLineNumbers, setShowLineNumbers] = useState(false);

  if (!current) {
    return (
      <div className="note-editor-panel">
        <div className="editor-placeholder">
          <p>Select a note to view</p>
        </div>
      </div>
    );
  }

  const inTrash = view === 'trash';

  return (
    <div className="note-editor-panel">
      <div className="editor-header">
        <input
          type="text"
          className="note-title-input"
          placeholder="Untitled"
          value={current.title}
          onChange={(event) => renameNote(current.id, event.target.value)}
        />
        <div className="editor-actions">
          {inTrash ? (
            <>
              <button className="editor-action-btn" title="Restore Note" onClick={() => restoreNote(current.id)}>
                <IconRestore />
              </button>
              <button
                className="editor-action-btn"
                title="Delete Permanently"
                onClick={() => deletePermanently(current.id)}
              >
                <IconTrash />
              </button>
            </>
          ) : (
            <>
              <button className="editor-action-btn" title="Delete Note" onClick={() => trashNote(current.id)}>
                <IconTrash />
              </button>
              <button
                className="editor-action-btn"
                title={current.pinned ? 'Unpin Note' : 'Pin Note'}
                onClick={() => togglePin(current.id)}
              >
                <IconPinNav filled={current.pinned} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="note-metadata">
        <div className="metadata-item metadata-folder">
          <IconFolder />
          <span className="metadata-folder-name">
            {folderPathOf(current.folder) || 'Index'}
          </span>
        </div>
        <div className="metadata-item metadata-status">
          <StatusDropdown status={current.status} onChange={(status) => setStatus(current.id, status)} />
        </div>
        <TagsEditor
          tags={current.tags}
          existingTags={existingTags}
          onAdd={(tag) => addTag(current.id, tag)}
          onRemove={(tag) => removeTag(current.id, tag)}
        />
      </div>

      <div className="toolbar-with-toggle">
        <MarkdownToolbar
          onFormat={applyFormat}
          onToggleLineNumbers={() => setShowLineNumbers((value) => !value)}
          showLineNumbers={showLineNumbers}
        />
      </div>

      <div className="editor-main-container">
        <div className="editor-body">
          <div className="markdown-preview-content">
            <NoteView id={current.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- brain ---------------- */

function BrainPane() {
  return (
    <div className="brain-view">
      <Suspense
        fallback={
          <div className="brain-graph-loading">
            <div>Mapping your brain…</div>
          </div>
        }
      >
        <BrainGraph />
      </Suspense>
    </div>
  );
}

/* ---------------- settings ---------------- */

function SettingsPanel() {
  return (
    <div className="settings-content">
      <div className="settings-panel">
        <div className="settings-panel-header">
          <h2>Account</h2>
        </div>
        <div className="account-info-section">
          <div className="account-row">
            <span className="account-row-label">Name</span>
            <span className="account-row-value">Guest</span>
          </div>
          <div className="account-row">
            <span className="account-row-label">Email</span>
            <span className="account-row-value">Not signed in</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- shell ---------------- */

function Dashboard() {
  const { view } = useNts();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="dashboard-container">
      <Sidebar
        settingsOpen={settingsOpen}
        onSettings={() => setSettingsOpen(true)}
        onCloseSettings={() => setSettingsOpen(false)}
      />
      <div className="main-content">
        <WindowBar />
        <div className="content-container">
          {settingsOpen ? (
            <SettingsPanel />
          ) : view === 'brain' ? (
            <BrainPane />
          ) : (
            <>
              <NotesListPanel />
              <EditorPanel />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WebApp() {
  return (
    <NtsProvider>
      <Dashboard />
    </NtsProvider>
  );
}
