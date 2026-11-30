import NoteDemo from '../components/NoteDemo';
import Film from '../components/Film';
import Chapters from '../components/Chapters';
import Reveal from '../components/Reveal';

export default function PageC() {
  return (
    <>
      <header className="topbar">
        <a className="wordmark" href="#top">
          Margen<span className="wordmark-dot">*</span>
        </a>
        <nav aria-label="Principal">
          <a href="#problema">el cementerio</a>
          <a href="#demo">demo</a>
          <a href="#film">film</a>
        </nav>
        <a className="btn btn-small" href="#descargar">
          Abrir Margen
        </a>
      </header>

      <main id="top">
        <section className="hero hero-c">
          <div className="hero-copy">
            <p className="eyebrow">impreso en dos tintas · tira de 300</p>
            <h1 className="display riso-display">
              <span className="line">
                <span className="riso-word riso-blue">ideas</span>
              </span>
              <span className="line">
                <span>
                  al <em className="riso-word riso-red">margen</em>
                </span>
              </span>
            </h1>
            <p className="hero-sub">
              Un cuaderno que no te pide organizar nada antes de escribir. Suelta la frase, deja que caiga la etiqueta y
              encuéntrala cuando la necesites. Dos tintas, cero carpetas.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#descargar">
                Abrir Margen
              </a>
              <a className="btn btn-quiet" href="#demo">
                Ver la demo <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="hero-note">*sin IA que reescriba · sin carpetas · exportación en markdown</p>
          </div>

          <div className="riso-collage" aria-hidden="true">
            <div className="riso-card riso-card-1">
              <span>hoy</span>
              <p>lo que apunté en el tren</p>
              <i>→ idea</i>
            </div>
            <div className="riso-card riso-card-2">
              <span>al margen</span>
              <p>apuntar es decidir que eso importa</p>
            </div>
            <div className="riso-stamp">
              sin IA
              <br />
              sin carpetas
            </div>
            <div className="riso-card riso-card-3">
              <span>nota 03</span>
              <p>sin título no. esta sí.</p>
            </div>
          </div>
        </section>

        <section className="problem problem-c" id="problema" aria-labelledby="problem-c-title">
          <p className="eyebrow">01 — el cementerio</p>
          <h2 id="problem-c-title">
            El cementerio
            <br />
            de notas.
          </h2>
          <div className="riso-numbers">
            <div>
              <strong>1.204</strong>
              <span>capturas que nunca relees</span>
            </div>
            <div>
              <strong>214</strong>
              <span>notas del móvil, tres abiertas</span>
            </div>
            <div>
              <strong>0</strong>
              <span>encontradas cuando hacían falta</span>
            </div>
          </div>
          <p className="problem-kicker">El problema no es escribir poco. Es no volver a encontrar nada.</p>
        </section>

        <div id="demo">
          <NoteDemo />
        </div>

        <section className="film-section" id="film" aria-labelledby="film-c-title">
          <header className="section-head">
            <p className="eyebrow">03 — el film</p>
            <h2 id="film-c-title">
              La tinta
              <br />
              en movimiento.
            </h2>
            <p className="section-note">12 segundos, dos tintas y una nota que se deja etiquetar.</p>
          </header>
          <Film caption="La demo, sin montaje: escribir, soltar la etiqueta al margen y buscar con ⌘K." />
        </section>

        <Reveal>
          <Chapters />
        </Reveal>

        <section className="manifesto manifesto-c" id="manifiesto" aria-labelledby="manifesto-c-title">
          <p className="eyebrow">05 — manifiesto</p>
          <p className="manifesto-quote" id="manifesto-c-title">
            Piensa en voz alta.
            <br />
            Nosotros ponemos <em>el margen</em>.
          </p>
          <p className="mono-note">ni IA que reescribe, ni carpetas, ni una app más en la que buscar. solo tinta.</p>
        </section>

        <section className="closing" id="descargar" aria-labelledby="closing-c-title">
          <p className="eyebrow">06 — edición</p>
          <h2 id="closing-c-title">Primera edición, abierta.</h2>
          <p className="closing-sub">Instálala, escribe tres notas y cierra. Mañana siguen ahí.</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#top">
              Abrir Margen
            </a>
            <a className="btn btn-quiet" href="#demo">
              Probar la demo
            </a>
          </div>
          <p className="closing-note">macOS 14+ · iOS 17+ · web · exportación en markdown</p>
        </section>
      </main>

      <footer className="footer">
        <div>
          <p className="footer-mark">Margen*</p>
          <p className="footer-line">*papel, tinta, ninguna prisa.</p>
        </div>
        <nav aria-label="Pie de página">
          <a href="#problema">el cementerio</a>
          <a href="#demo">demo</a>
          <a href="#film">film</a>
          <a href="#manifiesto">manifiesto</a>
        </nav>
        <p className="footer-meta">© 2026 Margen · edición de 300 · sin IA que reescriba</p>
      </footer>
    </>
  );
}
