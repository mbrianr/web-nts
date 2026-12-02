import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/instrument-sans/index.css';
import '@fontsource-variable/geist-mono/index.css';
import '../styles/tokens.css';
import '../styles/site.css';
import '../styles/d.css';
import '../styles/app.css';
import NtsApp from '../app/NtsApp';
import NtsFilm from '../components/NtsFilm';
import { OfflineSyncMini, ThreadMini } from '../components/Chapters';
import Reveal from '../components/Reveal';
import { useEffect, useRef, useState } from 'react';

const STEPS = [
  {
    img: '/media/nts-escribir.png',
    title: 'Escribir',
    lead: 'Markdown, sin ceremonia.',
    body: 'CodeMirror con títulos, listas, código y tablas. La nota se guarda sola: no hay botón de guardar ni pantalla de bienvenida.',
    meta: 'nota 01 · carpeta travel',
    alt: 'La nota «Japón 2026: itinerario» abierta en nts, con títulos markdown, etiquetas y la carpeta Travel',
  },
  {
    img: '/media/nts-carpetas.png',
    title: 'Ordenar',
    lead: 'Carpetas dentro de carpetas.',
    body: 'Sin fondo: Finanzas guarda Inversiones, que guarda Bolsa. Cada nota lleva etiquetas y uno de cuatro estados, si te apetece usarlos.',
    meta: '3 niveles · 44 notas',
    alt: 'La barra lateral de nts con Finanzas, Inversiones y Bolsa expandidas, y la lista de las 44 notas de Bolsa',
  },
  {
    img: '/media/nts-grafo.png',
    title: 'Conectar',
    lead: 'El grafo es el índice.',
    body: 'El grafo dibuja lo que ya escribiste como un cerebro que gira. Vista 3D, cortex o folders; cada región lleva el nombre de una carpeta.',
    meta: 'brain graph · 3 vistas',
    alt: 'El Brain Graph de nts: una nube de puntos con forma de cerebro y las regiones de notas etiquetadas',
  },
  {
    img: '/media/nts-buscar.png',
    title: 'Encontrar',
    lead: 'Escribe y aparece.',
    body: 'La búsqueda filtra título, cuerpo y etiquetas mientras escribes. «lisboa» deja la lista en las notas del viaje; abres una y sigues donde estabas.',
    meta: '«lisboa» · 20 notas',
    alt: 'La búsqueda «lisboa» en nts con la lista filtrada y la nota «Llegada a Lisboa · 8» abierta',
  },
];

const FACTS = [
  'markdown + CodeMirror',
  'carpetas anidadas',
  'grafo 3D · cortex · folders',
  '4 estados de nota',
  '⌘K · paleta de comandos',
  'N · nota nueva',
  '.json en tu disco',
  'windows + linux',
  'sin botón de guardar',
  '16 s de film',
];

function ShotStage() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const nodes = stepRefs.current.filter((node): node is HTMLLIElement => Boolean(node));
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = nodes.indexOf(entry.target as HTMLLIElement);
          if (index !== -1) setActive(index);
        }
      },
      { rootMargin: '-48% 0px -48% 0px', threshold: 0 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="d-scroll" id="como" aria-label="Cómo funciona nts, en cuatro capturas reales">
      <div className="d-scroll-head">
        <p className="d-eyebrow">02 — la app, por dentro</p>
        <h2>Cuatro gestos. Ninguna ceremonia.</h2>
        <p>Todo lo que sigue está capturado usando la app, no dibujado en un mockup.</p>
      </div>

      <div className="d-scroll-inner">
        <div className="d-stage-media">
          <div className="d-stage-frame">
            {STEPS.map((step, index) => (
              <div
                key={step.img}
                role="img"
                aria-label={step.alt}
                aria-hidden={index === active ? undefined : true}
                className={`d-shot${index === active ? ' is-active' : ''}`}
                style={{ backgroundImage: `url(${step.img})` }}
              />
            ))}
          </div>
          <div className="d-stage-foot">
            <span className="d-stage-flag">
              <i aria-hidden="true" /> captura real
            </span>
            <span className="d-stage-meta">{STEPS[active].meta}</span>
            <div className="d-ticks" aria-hidden="true">
              {STEPS.map((step, index) => (
                <span key={step.title} className={index === active ? 'is-active' : ''} />
              ))}
            </div>
            <span className="d-stage-hint">sigue bajando</span>
          </div>
        </div>

        <ol className="d-stage-steps">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              ref={(node) => {
                stepRefs.current[index] = node;
              }}
              className={`d-step${index === active ? ' is-active' : ''}`}
            >
              <p className="d-step-num">
                0{index + 1} <span>/ 04</span>
              </p>
              <h3>{step.title}</h3>
              <p className="d-step-lead">{step.lead}</p>
              <p className="d-step-body">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function PageD() {
  return (
    <div className="d">
      <header className="d-bar">
        <a className="d-mark" href="#top">
          nts<span>.</span>
        </a>
        <p className="d-bar-meta">notas sin ceremonia · v1.3.0</p>
        <nav aria-label="Principal">
          <a href="#como">cómo funciona</a>
          <a href="#film">film</a>
          <a className="d-bar-cta" href="https://github.com/lyfthora/nts/releases" target="_blank" rel="noreferrer">
            Descargar <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="d-hero">
          <div className="d-hero-copy">
            <p className="d-eyebrow">
              <span className="d-square" aria-hidden="true" /> windows · linux · v1.3.0
            </p>
            <h1 className="d-h1">
              <span className="d-line">
                <span>Escribe.</span>
              </span>
              <span className="d-line">
                <span>
                  Se <em>queda</em>.
                </span>
              </span>
            </h1>
            <p className="d-sub">
              Abre, escribe, cierra. Markdown, carpetas hasta el fondo y un grafo que dibuja lo que ya escribiste. Sin
              botón de guardar y sin ceremonia: la nota ya está.
            </p>
            <div className="d-actions">
              <a className="d-btn d-btn-solid" href="https://github.com/lyfthora/nts/releases" target="_blank" rel="noreferrer">
                Descargar nts <span aria-hidden="true">↗</span>
              </a>
              <a className="d-btn" href="#film">
                Ver el film <span className="d-runtime">00:16</span>
              </a>
            </div>

            <dl className="d-specs">
              <div>
                <span>markdown</span>
                <dt>el texto es el formato</dt>
                <dd>CodeMirror, sin bloques</dd>
              </div>
              <div>
                <span>∞</span>
                <dt>carpetas anidadas</dt>
                <dd>sin límite de fondo</dd>
              </div>
              <div>
                <span>.json</span>
                <dt>tus datos, legibles</dt>
                <dd>exportas cuando quieras</dd>
              </div>
            </dl>
          </div>

          <div className="d-hero-stage">
            <div className="d-window">
              <div className="d-window-bar">
                <span className="d-live" aria-hidden="true" />
                <span>nts · app</span>
                <span className="d-window-note">demo · se escribe dentro</span>
              </div>
              <NtsApp embedded />
            </div>
            <p className="d-stage-note">
              <span>fig. 01 — demo del editor. Capturas de la app real, abajo.</span>
              <span>1280 × 800</span>
            </p>
          </div>
        </section>

        <div className="d-marquee" aria-hidden="true">
          <div className="d-marquee-track">
            {[0, 1].map((copy) => (
              <div className="d-marquee-row" key={copy}>
                {FACTS.map((fact) => (
                  <span key={`${copy}-${fact}`}>
                    {fact}
                    <i>·</i>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <ShotStage />

        <section className="d-film" id="film" aria-labelledby="film-title">
          <div className="d-film-head">
            <div>
              <p className="d-eyebrow">03 — el film</p>
              <h2 id="film-title">
                Dieciséis segundos <em>reales</em>.
              </h2>
            </div>
                          <p className="d-film-note">
              Grabado con la app de escritorio abierta: una nota nueva, una carpeta y el grafo alejándose y girando. Sin
              música, sin mockups y sin acelerar el tiempo.
            </p>
          </div>
          <NtsFilm />
        </section>

        <Reveal>
          <section className="d-chapters" id="capitulos" aria-labelledby="d-chapters-title">
            <div className="d-chapters-head">
              <p className="d-eyebrow">04 — enlazar sin grafo y seguir sin red</p>
              <h2 id="d-chapters-title">Se enlaza escribiendo. Trabaja sin conexión.</h2>
            </div>
            <div className="d-chapter-list">
              <article className="d-chapter">
                <div className="d-chapter-copy">
                  <p className="d-chapter-num">01</p>
                  <h3>Hilos</h3>
                  <p className="d-chapter-lead">El enlace lo pones tú.</p>
                  <p className="d-chapter-body">
                    nts no adivina de qué hablan dos notas. Escribes [[Nota]] dentro de una y la otra te devuelve el enlace
                    en backlinks, sin salir de la que escribes.
                  </p>
                </div>
                <ThreadMini />
              </article>
              <article className="d-chapter">
                <div className="d-chapter-copy">
                  <p className="d-chapter-num">02</p>
                  <h3>Sin cobertura</h3>
                  <p className="d-chapter-lead">Funciona en el avión.</p>
                  <p className="d-chapter-body">
                    Todo vive en tu dispositivo. Cuando vuelve la red se pone al día sola, sin preguntarte nada.
                  </p>
                </div>
                <OfflineSyncMini />
              </article>
            </div>
          </section>
        </Reveal>

        <section className="d-close" aria-labelledby="close-title">
          <div className="d-close-top">
            <p className="d-eyebrow">05 — empieza</p>
            <p className="d-close-meta">windows y linux · v1.3.0 · 29 nov 2026</p>
          </div>
          <h2 id="close-title" className="d-wordmark">
            nts<span>.</span>
          </h2>
          <div className="d-close-foot">
            <div>
              <p className="d-close-line">La nota es la página.</p>
              <p className="d-close-sub">App de escritorio. Tus notas se quedan en tu equipo.</p>
            </div>
            <div className="d-close-actions">
              <a className="d-btn d-btn-dark" href="https://github.com/lyfthora/nts/releases" target="_blank" rel="noreferrer">
                Descargar nts <span aria-hidden="true">↗</span>
              </a>
              <a className="d-close-link" href="#top">
                volver arriba ↑
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="d-footer">
        <div>
          <p className="d-footer-mark">nts.</p>
          <p className="d-footer-line">Hecho en un cuaderno, no en una hoja de cálculo.</p>
        </div>
        <nav aria-label="Pie de página">
          <a href="#como">cómo funciona</a>
          <a href="#film">film</a>
          <a href="https://github.com/lyfthora/nts/releases" target="_blank" rel="noreferrer">
            descargar
          </a>
        </nav>
        <p className="d-footer-meta">© 2026 nts · capturas y film grabados con la app real · windows y linux</p>
      </footer>
    </div>
  );
}
