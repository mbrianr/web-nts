import type { MouseEvent as ReactMouseEvent } from 'react';
import { NODE_LIST, WORLD, type Camera } from '../variants/boardNodes';

type Props = {
  camera: Camera;
  viewport: { w: number; h: number };
  onNavigate: (world: { x: number; y: number }) => void;
};

const MAP_W = 196;
const MAP_H = 128;
const PAD = 10;
const SCALE = Math.min((MAP_W - PAD * 2) / WORLD.w, (MAP_H - PAD * 2) / WORLD.h);
const OX = PAD + ((MAP_W - PAD * 2) - WORLD.w * SCALE) / 2;
const OY = PAD + ((MAP_H - PAD * 2) - WORLD.h * SCALE) / 2;

const toMap = (x: number, y: number) => ({
  x: OX + (x - WORLD.x) * SCALE,
  y: OY + (y - WORLD.y) * SCALE,
});

export default function Minimap({ camera, viewport, onNavigate }: Props) {
  const visible = {
    x: -camera.x / camera.k,
    y: -camera.y / camera.k,
    w: viewport.w / camera.k,
    h: viewport.h / camera.k,
  };
  const view = toMap(visible.x, visible.y);

  const handleClick = (event: ReactMouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const mx = ((event.clientX - rect.left) / rect.width) * MAP_W;
    const my = ((event.clientY - rect.top) / rect.height) * MAP_H;
    onNavigate({
      x: (mx - OX) / SCALE + WORLD.x,
      y: (my - OY) / SCALE + WORLD.y,
    });
  };

  return (
    <aside className="e-map" aria-label="Mapa del tablero" data-no-pan>
      <div className="e-map-head">
        <span>mapa</span>
        <span>{Math.round(camera.k * 100)}%</span>
      </div>
      <svg
        className="e-map-svg"
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        role="img"
        aria-label="Pulsa el mapa para moverte por el tablero"
        onClick={handleClick}
      >
        {NODE_LIST.map((node) => {
          const p = toMap(node.x, node.y);
          return (
            <rect
              key={node.id}
              x={p.x}
              y={p.y}
              width={Math.max(4, node.w * SCALE)}
              height={Math.max(3, node.h * SCALE)}
              rx={1.5}
              fill={node.id === 'conectar' ? 'rgba(255, 90, 54, 0.55)' : 'rgba(244, 236, 223, 0.55)'}
            />
          );
        })}
        <rect
          x={view.x}
          y={view.y}
          width={Math.max(8, visible.w * SCALE)}
          height={Math.max(6, visible.h * SCALE)}
          fill="rgba(244, 236, 223, 0.06)"
          stroke="rgba(244, 236, 223, 0.9)"
          strokeWidth={1}
        />
      </svg>
    </aside>
  );
}
