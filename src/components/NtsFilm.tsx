import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useInView } from '../lib/observe';

/**
 * The product film, recorded from the real nts app (scripts/record-app.mjs).
 * Near the viewport only, paused offscreen, pausable. Under reduced motion it
 * renders the film paused on its poster instead of hiding the video, and the
 * play button stays available.
 */
export default function NtsFilm() {
  const reduce = useReducedMotion();
  const { ref, inView } = useInView<HTMLElement>('320px 0px');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduce) setPlaying(false);
  }, [reduce]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!inView || !playing) {
      video.pause();
      return;
    }
    void video.play().catch(() => setPlaying(false));
  }, [inView, playing]);

  return (
    <figure className="d-player" ref={ref}>
              <div className={`d-player-frame${ready ? ' is-ready' : ''}${playing ? ' is-playing' : ''}`}>
        <img className="d-player-poster" src="/media/nts-film.jpg" alt="" width={1280} height={800} />
        {inView && (
          <video
            ref={videoRef}
            className="d-player-video"
            muted
            loop
            playsInline
            preload="none"
            poster="/media/nts-film.jpg"
            aria-label="Uso real de nts: crear una nota, crear una carpeta, alejar el Brain Graph y arrastrarlo en tres direcciones"
            disablePictureInPicture
            onCanPlay={() => setReady(true)}
            onError={() => setReady(false)}
          >
            <source src="/media/nts-film.mp4" type="video/mp4" />
          </video>
        )}
        <span className="d-player-badge">
          <i aria-hidden="true" /> grabado en la app · sin montaje
        </span>
        <span className="d-playhead" aria-hidden="true" />
      </div>
      <figcaption className="d-player-foot">
        <p>
          Crear una nota, crear una carpeta, alejar el grafo y arrastrarlo en tres direcciones. Un solo plano, sin cortes:
          el mismo archivo que se reproduce aquí.
        </p>
        <div className="d-player-controls">
          <span>00:16 · 1280 × 800 · sin audio</span>
          <button type="button" aria-pressed={!playing} onClick={() => setPlaying((current) => !current)}>
            {playing ? 'pausar' : 'reproducir'}
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
