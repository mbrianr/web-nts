import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const DURATION = 12;

function stamp(seconds: number) {
  const safe = Number.isFinite(seconds) ? Math.min(seconds, DURATION) : 0;
  return `0:${String(Math.floor(safe)).padStart(2, '0')}`;
}

/**
 * The real 12 s capture. It starts when the film card enters the camera and
 * pauses when it leaves; under reduced motion only the poster is rendered.
 */
export default function BoardFilm() {
  const reduce = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const host = hostRef.current;
    if (!host) return;
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!video) return;
        if (entry.isIntersecting && entry.intersectionRatio > 0.55) {
          video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { threshold: [0, 0.55, 1] },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [reduce]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const progress = Math.min(1, time / DURATION);

  return (
    <div className={`e-film${playing ? ' is-playing' : ''}`} ref={hostRef}>
      {reduce ? (
        <img className="e-film-poster" src="/media/nts-film.jpg" alt="" width={1280} height={800} />
      ) : (
        <video
          ref={videoRef}
          className="e-film-video"
          src="/media/nts-film.mp4"
          poster="/media/nts-film.jpg"
          width={1280}
          height={800}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        />
      )}

      {!reduce && (
        <button type="button" className="e-film-toggle" onClick={toggle} aria-label={playing ? 'Pausar el film' : 'Reproducir el film'}>
          {playing ? (
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
              <rect x="3" y="2" width="3.5" height="12" rx=".6" fill="currentColor" />
              <rect x="9.5" y="2" width="3.5" height="12" rx=".6" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M4 2.4v11.2L13.4 8Z" fill="currentColor" />
            </svg>
          )}
        </button>
      )}

      <span className="e-film-time">{reduce ? '0:12' : `${stamp(time)} / 0:12`}</span>
      <span className="e-film-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${reduce ? 1 : progress})` }} />
      </span>

      {reduce && <span className="e-film-still">póster · movimiento reducido</span>}
    </div>
  );
}
