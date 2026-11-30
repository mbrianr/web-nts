import NoteDemo from '../components/NoteDemo';
import Film from '../components/Film';
import Chapters from '../components/Chapters';
import Reveal from '../components/Reveal';

const TOC = [
  { id: 'problema', num: '01', label: 'el problema', meta: 'dónde acaban tus notas' },
  { id: 'demo', num: '02', label: 'la nota, en vivo', meta: 'demo interactiva · 1 min' },
  { id: 'film', num: '03', label: 'el film', meta: '11 s sobre la demo' },
  { id: 'capitulos', num: '04', label: 'tres cosas que hace bien', meta: 'captura · hilos · offline' },
  { id: 'manifiesto', num: '05', label: 'manifiesto', meta: 'el sistema es el margen' },
];

export default function PageB() {
  return (
    <>
      <header className="topbar">
        <a className="wordmark mono" href="#top">
          MARGEN
        </a>
        <span className="topbar-meta">registro / 2026-11</span>
        <a className="btn btn-small" href="#descargar">
          descargar <span aria-hidden="true">↓</span>
        </a>
      </header>

      <main id="top">
        <section className="hero hero-b">
          <div className="ledger-head">
            <span>libro mayor</span>
            <span>folio 01</span>
            <span>actualizado hoy, 21:40</span>
          </div>

          <div className="ledger-grid">
            <div>
              <p className="eyebrow">asiento de apertura</p>
              <h1 className="display">
                <span className="line">
                  <span>Un registro</span>
                </span>
                <span className="line">
                  <span>de lo que</span>
                </span>
                <span className="line">
                  <span>
                    <em>piensas</em>.
                  </span>
                </span>
              </h1>
            </div>
            <div className="ledger-side">
              <p>
                Cada nota entra con fecha, hora y etiqueta. Nada se archiva en una carpeta que no volverás a abrir.
                Escribes en el centro; el margen hace el resto.
              </p>
              <a className="btn btn-primary" href="#descargar">
                descargar margen
              </a>
              <p className="marg">v0.9 · macOS · iOS · web</p>
            </div>
          </div>

          <nav className="toc" aria-label="Índice de la página">
            {TOC.map((row) => (
              <a key={row.id} href={`#${row.id}`} className="toc-row">
                <span className="toc-num">{row.num}</span>
                <span className="toc-label">{row.label}</span>
                <span className="toc-meta">{row.meta}</span>
                <span className="toc-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            ))}
          </nav>
        </section>

        <section className="problem problem-b" id="problema" aria-labelledby="problem-b-title">
          <header className="section-head">
            <p className="eyebrow">01 / el problema</p>
            <h2 id="problem-b-title">Dónde acaban tus notas.</h2>
            <p className="section-note">Extraído de un móvil real, un martes cualquiera.</p>
          </header>

          <table className="ledger-table">
            <caption className="visually-hidden">Notas por aplicación, cuántas siguen abiertas y cuántas se encuentran</caption>
            <thead>
              <tr>
                <th scope="col">origen</th>
                <th scope="col">notas</th>
                <th scope="col">abiertas</th>
                <th scope="col">encontradas</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">notas del móvil</th>
                <td>214</td>
                <td>3</td>
                <td className="zero">0</td>
              </tr>
              <tr>
                <th scope="row">documento sin título 3</th>
                <td>1</td>
                <td>1</td>
                <td className="zero">0</td>
              </tr>
              <tr>
                <th scope="row">ideas_bloc.txt</th>
                <td>6</td>
                <td>0</td>
                <td className="zero">0</td>
              </tr>
              <tr>
                <th scope="row">capturas de pantalla</th>
                <td>1.204</td>
                <td>0</td>
                <td className="zero">0</td>
              </tr>
            </tbody>
          </table>

          <p className="ledger-total">
            <span>margen</span>
            <strong>312</strong> notas <strong>312</strong> encontradas
            <em>suma comprobada</em>
          </p>
        </section>

        <div id="demo">
          <NoteDemo />
        </div>

        <section className="film-section" id="film" aria-labelledby="film-b-title">
          <header className="section-head">
            <p className="eyebrow">03 / el film</p>
            <h2 id="film-b-title">El registro, en movimiento.</h2>
            <p className="section-note">Once segundos sobre la demo. Sin música, sin cortes de cartón.</p>
          </header>
          <Film caption="Abrir una nota, escribir, dejar caer una etiqueta al margen y recuperarla con el buscador." runtime="00:11" />
        </section>

        <Reveal>
          <Chapters />
        </Reveal>

        <section className="manifesto manifesto-b" id="manifiesto" aria-labelledby="manifesto-b-title">
          <p className="eyebrow">05 / manifiesto</p>
          <p className="manifesto-quote" id="manifesto-b-title">
            No organizas notas. <em>Organizas el día.</em>
          </p>
          <p className="mono-note">
            el sistema es el margen: una línea a la derecha de lo que escribes, siempre disponible. ni carpetas, ni
            plugins, ni una IA opinando sobre tu letra.
          </p>
        </section>

        <section className="closing" id="descargar" aria-labelledby="closing-b-title">
          <p className="eyebrow">06 / descarga</p>
          <h2 id="closing-b-title">Abre el libro.</h2>
          <p className="closing-sub">Un minuto de instalación. Cero pasos de configuración. Tus notas se quedan contigo.</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#top">
              descargar margen
            </a>
            <a className="btn btn-quiet" href="#demo">
              probar la demo
            </a>
          </div>
          <p className="closing-note">macOS 14+ · iOS 17+ · versión web · exportación en markdown</p>
        </section>
      </main>

      <footer className="footer">
        <div>
          <p className="footer-mark mono">MARGEN</p>
          <p className="footer-line">un libro mayor para lo que se te ocurre.</p>
        </div>
        <nav aria-label="Pie de página">
          <a href="#problema">el problema</a>
          <a href="#demo">demo</a>
          <a href="#film">film</a>
          <a href="#manifiesto">manifiesto</a>
        </nav>
        <p className="footer-meta">© 2026 Margen · folio 01 · exportación en markdown</p>
      </footer>
    </>
  );
}
