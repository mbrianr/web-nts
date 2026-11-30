import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react';
import { useReducedMotion } from 'motion/react';
import CanvasBoundary from './CanvasBoundary';

const FALLBACK = (
  <>
    <div className="e-backdrop-fallback" aria-hidden="true" />
    <div className="e-grain" aria-hidden="true" />
  </>
);

/**
 * Live 3D gradient behind the whole surface (ruucm/shadergradient on R3F).
 * Fixed, non-interactive, paused to a still frame under reduced motion.
 */
export default function ShaderBackdrop() {
  const reduce = useReducedMotion();

  return (
    <div className="e-backdrop" aria-hidden="true">
      <CanvasBoundary fallback={FALLBACK}>
        <ShaderGradientCanvas
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          pixelDensity={1.25}
          fov={45}
          pointerEvents="none"
          powerPreference="low-power"
          lazyLoad={false}
        >
          <ShaderGradient
            control="props"
            type="plane"
            animate={reduce ? 'off' : 'on'}
            uTime={reduce ? 9 : 0}
            uSpeed={0.14}
            uStrength={2.3}
            uDensity={1.15}
            uFrequency={4.8}
            uAmplitude={1}
            color1="#47131f"
            color2="#2a1533"
            color3="#0d2b3f"
            brightness={0.82}
            grain="off"
            grainBlending={0.18}
            reflection={0.08}
            cAzimuthAngle={180}
            cPolarAngle={90}
            cDistance={3.6}
            cameraZoom={1}
            positionX={-1.4}
            positionY={0.35}
            positionZ={0}
            rotationX={0}
            rotationY={10}
            rotationZ={48}
            lightType="3d"
          />
        </ShaderGradientCanvas>
      </CanvasBoundary>
      <div className="e-grain" />
      <div className="e-vignette" />
    </div>
  );
}
