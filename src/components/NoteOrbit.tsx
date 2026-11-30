import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from 'motion/react';
import CanvasBoundary from './CanvasBoundary';

type Note = { title: string; folder: string; position: [number, number, number]; tilt: number };

const NOTES: Note[] = [
  { title: 'Japón 2026', folder: 'Travel', position: [-2.7, 0.55, 0.2], tilt: 0.13 },
  { title: 'Lisboa', folder: 'Travel', position: [2.55, 0.35, -0.35], tilt: -0.09 },
  { title: 'Comprar café', folder: 'Casa', position: [-1.55, -1.35, 1.05], tilt: -0.12 },
  { title: 'Tren a Bolonia', folder: 'Travel', position: [1.2, 1.55, 0.7], tilt: 0.08 },
  { title: 'Inversiones', folder: 'Finanzas', position: [3.05, -1.1, -0.25], tilt: -0.05 },
  { title: 'Ideas sueltas', folder: 'Cortex', position: [-0.35, 1.7, -1.05], tilt: 0.06 },
  { title: 'Lunes', folder: 'Journal', position: [-2.95, -0.75, -0.7], tilt: -0.16 },
  { title: 'Café de origen', folder: 'Café', position: [0.5, -1.65, 0.85], tilt: 0.1 },
  { title: 'Bolsa', folder: 'Finanzas', position: [-0.65, 0.05, 1.8], tilt: -0.07 },
];

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function noteTexture(note: Note) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#171219';
  ctx.fillRect(0, 0, 512, 300);
  ctx.strokeStyle = 'rgba(244, 236, 223, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 298);

  ctx.fillStyle = '#ff5a36';
  ctx.beginPath();
  ctx.arc(40, 42, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f4ecdf';
  ctx.font = '500 40px "Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';
  const lines = wrap(ctx, note.title, 425);
  lines.forEach((line, index) => {
    ctx.fillText(line, 38, 122 + index * 46);
  });

  ctx.strokeStyle = 'rgba(244, 236, 223, 0.14)';
  ctx.beginPath();
  ctx.moveTo(38, 234);
  ctx.lineTo(474, 234);
  ctx.stroke();

  ctx.fillStyle = 'rgba(244, 236, 223, 0.56)';
  ctx.font = '400 19px "Geist Mono Variable", "Geist Mono", monospace';
  ctx.fillText(note.folder.toLowerCase(), 38, 268);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

function Orbit({ reduce }: { reduce: boolean }) {
  const group = useRef<THREE.Group>(null);
  const cards = useRef<(THREE.Mesh | null)[]>([]);
  const textures = useMemo(() => NOTES.map(noteTexture), []);
  const lines = useMemo(() => {
    const positions: number[] = [];
    NOTES.forEach((note) => {
      positions.push(0, 0, 0, ...note.position);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geometry;
  }, []);

  useEffect(() => {
    return () => {
      textures.forEach((texture) => texture.dispose());
      lines.dispose();
    };
  }, [lines, textures]);

  useFrame((state) => {
    const root = group.current;
    if (!root) return;
    if (!reduce) {
      const t = state.clock.elapsedTime;
      root.rotation.y = Math.sin(t * 0.16) * 0.16 + state.pointer.x * 0.12;
      root.rotation.x = Math.sin(t * 0.12) * 0.04 + state.pointer.y * 0.07;
      root.position.x = state.pointer.x * 0.14;
      root.position.y = state.pointer.y * 0.08;
    }
    cards.current.forEach((card, index) => {
      if (!card) return;
      card.quaternion.copy(state.camera.quaternion);
      card.rotateZ(NOTES[index].tilt);
    });
  });

  return (
    <group ref={group} scale={0.85}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#f4ecdf" transparent opacity={0.16} />
      </lineSegments>

      <mesh>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#ff5a36" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshBasicMaterial color="#ff5a36" transparent opacity={0.08} />
      </mesh>

      {NOTES.map((note, index) => (
        <mesh
          key={note.title}
          ref={(node) => {
            cards.current[index] = node;
          }}
          position={note.position}
        >
          <planeGeometry args={[1.95, 1.14]} />
          <meshBasicMaterial map={textures[index]} transparent toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function NoteOrbit() {
  const reduce = useReducedMotion();

  return (
    <CanvasBoundary
      fallback={<img className="e-orbit-fallback" src="/media/nts-grafo.png" alt="El grafo de notas de nts, capturado de la app real" />}
    >
      <Canvas
        className="e-orbit-canvas"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 7.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <Orbit reduce={Boolean(reduce)} />
      </Canvas>
    </CanvasBoundary>
  );
}
