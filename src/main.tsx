import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/nts/global.css';
import './styles/nts/Dashboard.css';
import './styles/nts/WindowBar.css';
import './styles/nts/Sidebar.css';
import './styles/nts/FolderTree.css';
import './styles/nts/NotesListPanel.css';
import './styles/nts/EditorPanel.css';
import './styles/nts/MarkdownToolbar.css';
import './styles/nts/StatusDropdown.css';
import './styles/nts/TagsEditor.css';
import './styles/web.css';
import Root from './app/Root';

const previousLanding = new URLSearchParams(window.location.search).get('v') === 'd';
document.documentElement.classList.add('js');
document.documentElement.dataset.variant = previousLanding ? 'd' : 'nts';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
