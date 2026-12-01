import { useEffect, useMemo, useRef, useState } from 'react';
import { EditorState } from '@codemirror/state';
import {
  EditorView,
  crosshairCursor,
  drawSelection,
  dropCursor,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  rectangularSelection,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { syntaxHighlighting } from '@codemirror/language';
import { classHighlighter } from '@lezer/highlight';
import { Strikethrough } from '@lezer/markdown';
import { marked } from 'marked';
import MarkdownToolbar from './MarkdownToolbar';
import { STATUS_ICON } from './demoData';
import type { Note, NoteStatus } from './demoData';

interface EditorPanelProps {
  note: Note;
  onChange: (note: Note) => void;
  onDelete: (note: Note) => void;
  onPin: (note: Note) => void;
  onStatus: (note: Note, status: NoteStatus) => void;
  onTagAdd: (note: Note, tag: string) => void;
  onTagRemove: (note: Note, tag: string) => void;
  existingTags: string[];
}

const STATUS_OPTIONS: { value: NoteStatus; label: string }[] = [
  { value: '', label: 'None' },
  { value: 'active', label: 'Active' },
  { value: 'onhold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
  { value: 'dropped', label: 'Dropped' },
];

export default function EditorPanel({
  note,
  onChange,
  onDelete,
  onPin,
  onStatus,
  onTagAdd,
  onTagRemove,
  existingTags,
}: EditorPanelProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;

  const [showLineNumbers, setShowLineNumbers] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [tagDraft, setTagDraft] = useState('');

  // One editor per note; typing never rebuilds it.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const view = new EditorView({
      state: EditorState.create({
        doc: note.content,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightSpecialChars(),
          history(),
          drawSelection(),
          dropCursor(),
          EditorState.allowMultipleSelections.of(true),
          syntaxHighlighting(classHighlighter),
          rectangularSelection(),
          crosshairCursor(),
          highlightActiveLine(),
          keymap.of(defaultKeymap),
          keymap.of(historyKeymap),
          markdown({ extensions: [Strikethrough] }),
          EditorView.lineWrapping,
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            const current = changeRef.current;
            current({ ...note, content: update.state.doc.toString(), updatedAt: Date.now() });
          }),
        ],
      }),
      parent: host,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note.id]);

  useEffect(() => {
    setShowPreview(false);
    setStatusOpen(false);
    setTagDraft('');
  }, [note.id]);

  const previewHtml = useMemo(() => marked.parse(note.content || '') as string, [note.content]);

  const focusEditor = () => viewRef.current?.focus();

  const wrap = (left: string, right = left, placeholder = 'text') => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to) || placeholder;
    view.dispatch({
      changes: { from, to, insert: left + selected + right },
      selection: { anchor: from + left.length, head: from + left.length + selected.length },
    });
    view.focus();
  };

  const prefixLines = (marker: string, numbered = false) => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const start = view.state.doc.lineAt(from).from;
    const end = view.state.doc.lineAt(to).to;
    const lines = view.state.sliceDoc(start, end).split('\n');
    const insert = lines
      .map((line, index) => `${numbered ? `${index + 1}. ` : marker}${line.replace(/^(\s*)(#{1,6}\s+|>\s+|[-*+]\s+|\d+\.\s+|- \[[ x]\]\s+)/, '$1')}`)
      .join('\n');
    view.dispatch({ changes: { from: start, to: end, insert }, selection: { anchor: start, head: start + insert.length } });
    view.focus();
  };

  const handleFormat = (type: string) => {
    switch (type) {
      case 'bold':
        wrap('**');
        break;
      case 'italic':
        wrap('*');
        break;
      case 'strikethrough':
        wrap('~~');
        break;
      case 'inlineCode':
        wrap('`');
        break;
      case 'link':
        wrap('[', '](url)', 'link');
        break;
      case 'h1':
        prefixLines('# ');
        break;
      case 'ul':
        prefixLines('- ');
        break;
      case 'ol':
        prefixLines('', true);
        break;
      case 'task':
        prefixLines('- [ ] ');
        break;
      case 'quote':
        prefixLines('> ');
        break;
      case 'code':
        wrap('```\n', '\n```', 'code');
        break;
      default:
        break;
    }
  };

  const currentStatus = note.status;
  const statusLabel = currentStatus ? currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1) : 'Status';

  const tagSuggestions = useMemo(() => {
    const term = tagDraft.trim().toLowerCase();
    if (!term) return [];
    return existingTags
      .filter((tag) => tag.toLowerCase().includes(term) && !note.tags.includes(tag))
      .slice(0, 6);
  }, [tagDraft, existingTags, note.tags]);

  const addTag = (raw: string) => {
    const value = raw.trim().replace(/,$/, '');
    if (!value) return;
    onTagAdd(note, value);
    setTagDraft('');
  };

  return (
    <div className="note-editor-panel">
      <div className="editor-header">
        <input
          type="text"
          className="note-title-input"
          placeholder="Untitled"
          value={note.name}
          onChange={(event) => onChange({ ...note, name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            focusEditor();
          }}
        />
        <div className="editor-actions">
          <button className="editor-action-btn" title="Delete Note" onClick={() => onDelete(note)}>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
          <button
            className="editor-action-btn"
            title={note.pinned ? 'Unpin Note' : 'Pin Note'}
            onClick={() => onPin(note)}
          >
            <svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill={note.pinned ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="note-metadata">
        <div className="metadata-item metadata-folder">
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          <span className="metadata-folder-name">Index</span>
        </div>

        <div className="metadata-item metadata-status">
          <div className={`status-dropdown${statusOpen ? ' active' : ''}`}>
            <button
              className={`status-btn${currentStatus ? ' selected' : ''}`}
              onClick={() => setStatusOpen((open) => !open)}
              onBlur={() => setStatusOpen(false)}
            >
              <span
                className="status-dot"
                style={currentStatus ? { backgroundImage: `url(${STATUS_ICON[currentStatus]})` } : undefined}
              />
              <span className="status-text">{statusLabel}</span>
              <svg className="status-chevron" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div className="status-menu">
              {STATUS_OPTIONS.map((option) => (
                <div
                  key={option.value || 'none'}
                  className="status-option"
                  data-status={option.value}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    onStatus(note, option.value);
                    setStatusOpen(false);
                  }}
                >
                  {option.value && (
                    <span className="status-dot" style={{ backgroundImage: `url(${STATUS_ICON[option.value]})` }} />
                  )}
                  <span>{option.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="metadata-item metadata-tags">
          <div className="tags-wrapper">
            <div className="tags-container">
              {note.tags.map((tag) => (
                <div key={tag} className="tag-badge">
                  <span>{tag}</span>
                  <button className="tag-remove" onClick={() => onTagRemove(note, tag)}>
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="tag-input-wrapper">
              <input
                type="text"
                className="tag-input"
                placeholder="Add Tags"
                value={tagDraft}
                onChange={(event) => setTagDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  addTag(tagSuggestions.length > 0 ? tagSuggestions[0] : tagDraft);
                }}
              />
              {tagSuggestions.length > 0 && (
                <div className="tag-suggestions">
                  {tagSuggestions.map((tag) => (
                    <div
                      key={tag}
                      className="tag-suggestion-item"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        addTag(tag);
                      }}
                    >
                      {tag}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="toolbar-with-toggle">
        <MarkdownToolbar
          onFormat={handleFormat}
          onToggleLineNumbers={() => setShowLineNumbers((value) => !value)}
          showLineNumbers={showLineNumbers}
        />
      </div>

      <div className="editor-main-container">
        <div className="editor-body">
          <div
            ref={hostRef}
            className={`codemirror-container${showLineNumbers ? ' show-line-numbers' : ''}`}
          />
          <button
            className="preview-toggle-btn"
            title="Toggle Preview"
            onClick={() => setShowPreview((value) => !value)}
          >
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx={12} cy={12} r={3} />
            </svg>
          </button>
          {showPreview && (
            <div className="preview-container" style={{ width: '50%' }}>
              <div className="markdown-preview-panel">
                <div className="markdown-preview-content" dangerouslySetInnerHTML={{ __html: previewHtml }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
