import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/instrument-sans/index.css';
import '@fontsource-variable/geist-mono/index.css';
import '@fontsource-variable/bricolage-grotesque/index.css';
import './styles/tokens.css';
import './styles/site.css';
import './styles/demo.css';
import './styles/d.css';
import './styles/e.css';
import './styles/app.css';
import Root from './app/Root';
import NtsApp from './app/NtsApp';

document.documentElement.classList.add('js');

const appMode = new URLSearchParams(window.location.search).get('app') === '1';
if (appMode) document.body.classList.add('app-mode');

createRoot(document.getElementById('root')!).render(
  <StrictMode>{appMode ? <NtsApp /> : <Root />}</StrictMode>,
);
