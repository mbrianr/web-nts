import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useInView } from '../lib/observe';

/**
 * Liquid-metal wordmark, ported from collidingScopes/liquid-logo (MIT).
 * The original renders an uploaded logo through a noise-warped metal shader.
 * Here the logo is the "nts." wordmark drawn into a texture, so the shader
 * reacts to its real outline and animates only inside the letterforms.
 */

const VERT = `
attribute vec2 aVertexPosition;
void main() {
  gl_Position = vec4(aVertexPosition, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_speed;
uniform float u_iterations;
uniform float u_scale;
uniform float u_dotFactor;
uniform float u_vOffset;
uniform float u_intensityFactor;
uniform float u_expFactor;
uniform vec3 u_colorFactors;
uniform float u_colorShift;
uniform float u_dotMultiplier;
uniform float u_noiseIntensity;
uniform sampler2D u_logoTexture;
uniform float u_logoOpacity;
uniform float u_logoScale;
uniform float u_logoInteractStrength;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float detectEdges(vec2 uv, float threshold) {
  float dx = 1.0 / u_resolution.x;
  float dy = 1.0 / u_resolution.y;
  vec4 center = texture2D(u_logoTexture, uv);
  vec4 left = texture2D(u_logoTexture, uv - vec2(dx, 0.0));
  vec4 right = texture2D(u_logoTexture, uv + vec2(dx, 0.0));
  vec4 top = texture2D(u_logoTexture, uv - vec2(0.0, dy));
  vec4 bottom = texture2D(u_logoTexture, uv + vec2(0.0, dy));
  float diff = length(center - left) + length(center - right) + length(center - top) + length(center - bottom);
  return smoothstep(0.0, threshold, diff);
}

vec4 liquidMetalEffect(vec4 color, float edge, float time) {
  float highlight = pow(0.5 + 0.5 * sin(time * 0.0 + edge * 6.0), 8.0) * edge;
  vec4 metallic = vec4(
    color.r + highlight * 0.4,
    color.g + highlight * 0.3,
    color.b + highlight * 0.5,
    color.a
  );
  float ripple = sin(edge * 15.0 + time) * 0.0;
  metallic.rgb += ripple;
  return clamp(metallic, 0.0, 1.0);
}

void main() {
  vec2 r = u_resolution;
  vec2 FC = gl_FragCoord.xy;
  float time = u_time * u_speed;
  vec2 uv = FC.xy / r;

  vec2 logoUV = (uv - 0.5) / u_logoScale + 0.5;
  logoUV.y = 1.0 - logoUV.y;

  vec4 logoColor = texture2D(u_logoTexture, logoUV);
  float logoAlpha = logoColor.a;
  bool insideLogo = logoAlpha > 0.1;

  if (!insideLogo && logoUV.x >= 0.0 && logoUV.x <= 1.0 && logoUV.y >= 0.0 && logoUV.y <= 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  float edge = detectEdges(logoUV, 0.2) * u_logoInteractStrength;

  vec2 p = (FC.xy * 2.0 - r) / r.y;
  vec2 l = vec2(0.0);
  float dotP = dot(p, p);
  l.x += abs(u_dotFactor - dotP) * u_dotMultiplier;

  float edgeInfluence = edge * 20.0;
  vec2 v = p * (1.0 - l.x) / u_scale;
  v += vec2(sin(edge * 10.0), cos(edge * 8.0)) * edgeInfluence;

  float noiseIntensity = insideLogo ? u_noiseIntensity : 0.1;
  float flowNoise = snoise(vec3(p * 2.0, time * 0.15)) * noiseIntensity;
  v += vec2(flowNoise, flowNoise * 0.7);

  vec4 o = vec4(0.0);
  for (float i = 0.0; i < 16.0; i++) {
    if (i >= u_iterations) break;
    float idx = i + 1.0;
    vec2 offset = cos(v.yx * idx + vec2(0.0, idx) + time) / idx + u_vOffset;
    if (logoAlpha > 0.1 && edge > 0.1) {
      offset *= 1.0 + edge * 4.0;
    }
    v += offset;
    o += (sin(vec4(v.x, v.y, v.y, v.x)) + 1.0) * abs(v.x - v.y) * u_intensityFactor;
  }

  if (u_colorShift > 0.0) {
    o = o.wxyz * u_colorShift + o * (1.0 - u_colorShift);
  }

  vec4 expPy = exp(p.y * vec4(u_colorFactors.x, u_colorFactors.y, u_colorFactors.z, 0.0));
  float expLx = exp(-u_expFactor * l.x);
  vec4 ratio = expPy * expLx / o;
  vec4 exp2x = exp(2.0 * ratio);
  o = (exp2x - 1.0) / (exp2x + 1.0);

  vec2 noiseCoord = FC / 1.5;
  float noise = random(noiseCoord + time * 0.0004) * 0.12 - 0.075;
  o += vec4(noise);

  o = liquidMetalEffect(o, edge, time);
  o = clamp(o, 0.0, 1.0);

  if (logoUV.x >= 0.0 && logoUV.x <= 1.0 && logoUV.y >= 0.0 && logoUV.y <= 1.0) {
    if (insideLogo) {
      vec4 finalColor = mix(o, vec4(o.rgb * 0.82 + 0.16, logoAlpha), 0.3);
      float highlight = pow(edge * 1.2, 4.0);
      finalColor.rgb += highlight * vec3(0.22, 0.26, 0.3);
      finalColor.a = logoAlpha;
      gl_FragColor = finalColor;
    } else {
      discard;
    }
  } else {
    discard;
  }
}
`;

type Uniforms = {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  position: number;
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  speed: WebGLUniformLocation | null;
  iterations: WebGLUniformLocation | null;
  scale: WebGLUniformLocation | null;
  dotFactor: WebGLUniformLocation | null;
  vOffset: WebGLUniformLocation | null;
  intensityFactor: WebGLUniformLocation | null;
  expFactor: WebGLUniformLocation | null;
  colorFactors: WebGLUniformLocation | null;
  colorShift: WebGLUniformLocation | null;
  dotMultiplier: WebGLUniformLocation | null;
  noiseIntensity: WebGLUniformLocation | null;
  logoOpacity: WebGLUniformLocation | null;
  logoScale: WebGLUniformLocation | null;
  logoAspect: WebGLUniformLocation | null;
  interact: WebGLUniformLocation | null;
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Liquid mark shader error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function drawWordmark(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let size = height * 0.78;
  const family = '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';
  ctx.font = `600 ${size}px ${family}`;
  const target = width * 0.82;
  const measured = ctx.measureText('nts.').width;
  if (measured > 0) size = size * (target / measured);
  ctx.font = `600 ${size}px ${family}`;
  ctx.fillText('nts.', width / 2, height / 2 + height * 0.02);
  return canvas;
}

export default function LiquidMark({ label = 'fig. 00 — metal líquido, en vivo' }: { label?: string | null }) {
  const reduce = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { ref: viewRef, inView } = useInView<HTMLDivElement>('200px 0px');
  const [live, setLive] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const program = gl.createProgram();
    const vert = compile(gl, gl.VERTEX_SHADER, VERT);
    const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!program || !vert || !frag) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aVertexPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const loc = (name: string) => gl.getUniformLocation(program, name);
    const u: Uniforms = {
      gl,
      program,
      position,
      resolution: loc('u_resolution'),
      time: loc('u_time'),
      speed: loc('u_speed'),
      iterations: loc('u_iterations'),
      scale: loc('u_scale'),
      dotFactor: loc('u_dotFactor'),
      vOffset: loc('u_vOffset'),
      intensityFactor: loc('u_intensityFactor'),
      expFactor: loc('u_expFactor'),
      colorFactors: loc('u_colorFactors'),
      colorShift: loc('u_colorShift'),
      dotMultiplier: loc('u_dotMultiplier'),
      noiseIntensity: loc('u_noiseIntensity'),
      logoOpacity: loc('u_logoOpacity'),
      logoScale: loc('u_logoScale'),
      logoAspect: loc('u_logoAspectRatio'),
      interact: loc('u_logoInteractStrength'),
    };

    // "Chrome" preset from the original tool, warmed towards the page palette.
    gl.uniform1f(u.speed, 0.34);
    gl.uniform1f(u.iterations, 13);
    gl.uniform1f(u.scale, 2.6);
    gl.uniform1f(u.dotFactor, 0.06);
    gl.uniform1f(u.dotMultiplier, 0.3);
    gl.uniform1f(u.vOffset, 4.4);
    gl.uniform1f(u.intensityFactor, 0.075);
    gl.uniform1f(u.expFactor, 0.28);
    gl.uniform3f(u.colorFactors, 1.15, 0.78, 1.0);
    gl.uniform1f(u.colorShift, 0.62);
    gl.uniform1f(u.noiseIntensity, 0.55);
    gl.uniform1f(u.logoOpacity, 1);
    gl.uniform1f(u.logoScale, 0.97);
    gl.uniform1f(u.interact, 0.46);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let width = 0;
    let height = 0;
    const paint = () => {
      if (!alive) return;
      const rect = host.getBoundingClientRect();
      if (rect.width < 40) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      width = Math.min(Math.round(rect.width * dpr), 900);
      height = Math.round((rect.width * 0.6) * dpr);
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(u.resolution, width, height);
      gl.uniform1f(u.logoAspect, width / height);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawWordmark(width, height));
      gl.clearColor(0, 0, 0, 0);
      setLive(true);
    };

    let alive = true;
    let frame = 0;
    let started = performance.now();
    const draw = (now: number) => {
      if (!alive || width === 0) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.time, (now - started) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const loop = (now: number) => {
      if (!pausedRef.current && !document.hidden) draw(now);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduce) {
        draw(started + 12000);
        return;
      }
      started = performance.now() - 4000;
      frame = requestAnimationFrame(loop);
    };

    paint();
    document.fonts?.ready.then(() => paint()).catch(() => {});
    start();
    if (reduce) draw(started + 12000);

    const observer = new ResizeObserver(() => paint());
    observer.observe(host);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    };
  }, [reduce]);

  useEffect(() => {
    pausedRef.current = reduce ? true : !inView;
  }, [inView, reduce]);

  return (
    <div className="e-mark" ref={hostRef}>
      <div className="e-mark-glow" aria-hidden="true" />
      <canvas ref={canvasRef} className={`e-mark-canvas${live ? ' is-live' : ''}`} aria-hidden="true" />
      <span className={`e-mark-fallback${live ? ' is-hidden' : ''}`} aria-hidden="true">
        nts<span>.</span>
      </span>
      {label ? <span className="e-mark-label">{label}</span> : null}
      <div ref={viewRef} className="e-mark-sentinel" aria-hidden="true" />
    </div>
  );
}
