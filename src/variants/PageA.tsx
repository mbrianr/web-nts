import NoteDemo from '../components/NoteDemo';
import Film from '../components/Film';
import Chapters from '../components/Chapters';
import Reveal from '../components/Reveal';

export default function PageA() {
  return (
    <>
      <header className="topbar">
        <a className="wordmark" href="#top">
          Margen
        </a>
        <nav aria-label="Principal">
          <a href="#problema">el problema</a>
          <a href="#demo">demo</a>
          <a href="#film">film</a>
          <a href="#manifiesto">manifiesto</a>
        </nav>
        <a className="btn btn-small" href="#descargar">
          Abrir Margen
        </a>
      </header>

      <main id="top">
        <section className="hero hero-a">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">cuaderno nº 01 · para quien piensa escribiendo</p>
              <h1 className="display">
                <span className="line">
                  <span>Apuntar</span>
                </span>
                <span className="line">
                  <span>es pensar</span>
                </span>
                <span className="line">
                  <span>
                    <em>dos veces</em>.
                  </span>
                </span>
              </h1>
              <p className="hero-sub">
                Margen abre en un parpadeo, escribe sin pedirte un nombre de archivo y encuentra esa frase de hace tres
                meses con dos letras. Lo que sobra se queda al margen.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#descargar">
                  Abrir Margen
                </a>
                <a className="btn btn-quiet" href="#demo">
                  Ver la demo <span aria-hidden="true">↓</span>
                </a>
              </div>
              <p className="hero-note">gratis mientras está en beta · sin cuenta para probar la demo</p>
            </div>

            <aside className="hero-margin" aria-hidden="true">
              <p className="marg">fig. 01 — no hay botón de guardar</p>
              <div className="hero-sheet">
                <span className="sheet-tag">hoy</span>
                <p className="sheet-title">Lo que apunté en el tren</p>
                <p className="sheet-line">La diferencia entre apuntar y recordar:</p>
                <p className="sheet-line">apuntar es decidir que eso importa.</p>
                <span className="sheet-caret" />
                <p className="sheet-marg">
                  → al margen: <em>idea</em>
                </p>
              </div>
              <p className="marg">v0.9 · mac · iPhone · iPad</p>
            </aside>
          </div>

          <div className="platforms" aria-label="Plataformas">
            <span>macOS</span>
            <span>iPhone</span>
            <span>iPad</span>
            <span>web</span>
            <span className="platforms-note">sincronización opcional, cifrada</span>
          </div>
        </section>

        <section className="problem problem-a" id="problema" aria-labelledby="problem-a-title">
          <header className="section-head">
            <p className="eyebrow">01 — el problema</p>
            <h2 id="problem-a-title">
              Cuatro apps.
              <br />
              <em>Cero</em> frases.
            </h2>
          </header>
          <div className="problem-grid">
            <p className="problem-lead">
              No pierdes las notas. Pierdes el momento en que ibas a encontrarlas. Y cada montón nuevo es una promesa
              de ordenar que no vas a cumplir.
            </p>
            <div className="stack" aria-label="Ejemplo de notas repartidas entre apps">
              <article className="stack-sheet" style={{ '--i': 0 } as React.CSSProperties}>
                <span className="receipt-app">notas del móvil</span>
                <strong>214 notas</strong>
                <span>3 abiertas este año</span>
              </article>
              <article className="stack-sheet" style={{ '--i': 1 } as React.CSSProperties}>
                <span className="receipt-app">documento sin título 3</span>
                <strong>1 idea</strong>
                <span>última edición: marzo</span>
              </article>
              <article className="stack-sheet" style={{ '--i': 2 } as React.CSSProperties}>
                <span className="receipt-app">ideas_bloc.txt</span>
                <strong>6 líneas</strong>
                <span>sin abrir desde 2024</span>
              </article>
              <article className="stack-sheet" style={{ '--i': 3 } as React.CSSProperties}>
                <span className="receipt-app">capturas de pantalla</span>
                <strong>1.204</strong>
                <span>ninguna buscable</span>
              </article>
            </div>
          </div>
          <p className="problem-kicker">Margen existe para que este montón no exista.</p>
        </section>

        <div id="demo">
          <NoteDemo />
        </div>

        <section className="film-section" id="film" aria-labelledby="film-a-title">
          <header className="section-head">
            <p className="eyebrow">03 — el film</p>
            <h2 id="film-a-title">
              Once segundos.
              <br />
              Una nota real.
            </h2>
            <p className="section-note">Sin cortes, sin música, sin ratón volando solo. Abrir, escribir, etiquetar, encontrar.</p>
          </header>
          <Film caption="Una nota escrita, etiquetada al margen y recuperada con ⌘K. Grabado sobre la demo, no sobre un mockup." />
        </section>

        <Reveal>
          <Chapters />
        </Reveal>

        <section className="manifesto" id="manifiesto" aria-labelledby="manifesto-a-title">
          <p className="eyebrow">05 — manifiesto</p>
          <blockquote id="manifesto-a-title">
            Una nota no es un archivo. Es una idea que <em>todavía no sabes que vas a usar</em>.
          </blockquote>
          <ol className="rules">
            <li>
              <span>01</span>
              <p>Sin carpetas. Hay etiquetas, búsqueda y memoria.</p>
            </li>
            <li>
              <span>02</span>
              <p>Sin IA que reescribe. Tu voz se queda como está.</p>
            </li>
            <li>
              <span>03</span>
              <p>Exportación en markdown. El día que te vayas, te llevas todo.</p>
            </li>
          </ol>
        </section>

        <section className="closing" id="descargar" aria-labelledby="closing-a-title">
          <p className="eyebrow">06 — empieza</p>
          <h2 id="closing-a-title">
            Margen se instala
            <br />
            en un minuto.
          </h2>
          <p className="closing-sub">Y se queda en el bolsillo. Sin cuenta obligatoria y sin onboarding de siete pasos.</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#top">
              Abrir Margen
            </a>
            <a className="btn btn-quiet" href="#demo">
              Probar la demo
            </a>
          </div>
          <p className="closing-note">macOS 14+ · iOS 17+ · iPadOS 17+ · versión web</p>
        </section>
      </main>

      <footer className="footer">
        <div>
          <p className="footer-mark">Margen</p>
          <p className="footer-line">Hecho con papel, tinta y ninguna prisa.</p>
        </div>
        <nav aria-label="Pie de página">
          <a href="#problema">el problema</a>
          <a href="#demo">demo</a>
          <a href="#film">film</a>
          <a href="#manifiesto">manifiesto</a>
        </nav>
        <p className="footer-meta">© 2026 Margen · exportación en markdown · sin IA que reescriba</p>
      </footer>
    </>
  );
}
