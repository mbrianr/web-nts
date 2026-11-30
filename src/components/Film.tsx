import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useInView } from '../lib/observe';

/**
 * Product film. The video is only fetched near the viewport, never autoplays
 * under reduced motion, and has a pause control. Until the encoded file exists,
 * a real DOM still of the same frame stays on screen.
 */
export default function Film({ caption, runtime = '00:11' }: { caption: string; runtime?: string }) {
  const reduce = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>('320px 0px');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reduce || !inView || !playing) {
      video.pause();
      return;
    }
    void video.play().catch(() => setPlaying(false));
  }, [inView, playing, reduce]);

  return (
    <figure className={`film ${ready ? 'film-ready' : ''}`} ref={ref}>
      <div className="film-frame">
        <div className="film-top">
          <span className="film-tag">film · margen</span>
          <span className="film-time">{runtime}</span>
        </div>

        <div className="film-viewport">
          <div className="film-still" aria-hidden="true">
            <div className="still-rail">
              <span>al margen</span>
              <em>trabajo</em>
              <em>ideas</em>
              <em>cita</em>
            </div>
            <div className="still-doc">
              <p className="still-meta">nota 03 · sin carpeta</p>
              <p className="still-title">Lo que apunté en el tren</p>
              <p className="still-body">
                La diferencia entre apuntar y recordar: apuntar es decidir que eso importa. El resto lo hace el margen.
              </p>
              <span className="still-caret" />
            </div>
          </div>

          {inView && !reduce && (
            <video
              ref={videoRef}
              className="film-video"
              muted
              loop
              playsInline
              preload="none"
              poster="/media/margen-film.jpg"
              aria-label="Demostración de Margen: escribir una nota, etiquetarla al margen y encontrarla con el buscador"
              disablePictureInPicture
              onCanPlay={() => setReady(true)}
              onError={() => setReady(false)}
            >
              <source src="/media/margen-film.webm" type="video/webm" />
              <source src="/media/margen-film.mp4" type="video/mp4" />
            </video>
          )}
        </div>

        <div className="film-foot">
          <figcaption>{caption}</figcaption>
          {!reduce && (
            <button
              type="button"
              className="film-control"
              aria-pressed={!playing}
              onClick={() => setPlaying((current) => !current)}
            >
              {playing ? 'Pausar' : 'Reproducir'}
            </button>
          )}
        </div>
      </div>
    </figure>
  );
}
