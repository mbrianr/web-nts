/**
 * Glass surface adapted from dashersw/liquid-glass-js (MIT).
 *
 * The original class snapshots `document.body` with html2canvas and refracts
 * that bitmap through a WebGL shader. Here the snapshot is supplied by the
 * page (see `setGlassSnapshot`) so the glass can sample the live shader
 * gradient without shipping html2canvas. The shape mask, edge/rim refraction,
 * gaussian blur and tint come from the original shader.
 *
 * The library has no npm build and no destroy path; this port keeps the
 * public behaviour (`.element`, `.canvas`, `.gl`) and adds `mount`/`destroy`.
 */

export type GlassType = 'rounded' | 'circle' | 'pill';

export type GlassOptions = {
  type?: GlassType;
  borderRadius?: number;
  tintOpacity?: number;
  controls?: Partial<GlassControls>;
};

export type GlassControls = {
  blurRadius: number;
  edgeIntensity: number;
  rimIntensity: number;
  baseIntensity: number;
  edgeDistance: number;
  rimDistance: number;
  baseDistance: number;
  cornerBoost: number;
  rippleEffect: number;
};

const DEFAULT_CONTROLS: GlassControls = {
  blurRadius: 7,
  edgeIntensity: 0.022,
  rimIntensity: 0.1,
  baseIntensity: 0.012,
  edgeDistance: 0.15,
  rimDistance: 0.8,
  baseDistance: 0.1,
  cornerBoost: 0.024,
  rippleEffect: 0.08,
};

let pageSnapshot: HTMLCanvasElement | null = null;

/** The bitmap the glass refracts. Call before constructing a surface. */
export function setGlassSnapshot(canvas: HTMLCanvasElement | null) {
  pageSnapshot = canvas;
}

const VERT = `
attribute vec2 a_position;
attribute vec2 a_texcoord;
varying vec2 v_texcoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texcoord = a_texcoord;
}
`;

const FRAG = `
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform vec2 u_textureSize;
uniform float u_scrollY;
uniform float u_blurRadius;
uniform float u_borderRadius;
uniform vec2 u_containerPosition;
uniform float u_edgeIntensity;
uniform float u_rimIntensity;
uniform float u_edgeDistance;
uniform float u_rimDistance;
uniform float u_cornerBoost;
uniform float u_rippleEffect;
uniform float u_tintOpacity;
varying vec2 v_texcoord;

float roundedRectDistance(vec2 coord, vec2 size, float radius) {
  vec2 center = size * 0.5;
  vec2 pixelCoord = coord * size;
  vec2 toCorner = abs(pixelCoord - center) - (center - radius);
  float outsideCorner = length(max(toCorner, 0.0));
  float insideCorner = min(max(toCorner.x, toCorner.y), 0.0);
  return outsideCorner + insideCorner - radius;
}

float circleDistance(vec2 coord, vec2 size, float radius) {
  vec2 center = vec2(0.5, 0.5);
  return length(coord * size - center * size) - radius;
}

bool isPill(vec2 size, float radius) {
  return abs(radius - size.y * 0.5) < 2.0 && size.x > size.y + 4.0;
}

bool isCircle(vec2 size, float radius) {
  float minDim = min(size.x, size.y);
  return abs(radius - minDim * 0.5) < 1.0 && abs(size.x - size.y) < 4.0;
}

float pillDistance(vec2 coord, vec2 size, float radius) {
  vec2 center = size * 0.5;
  vec2 pixelCoord = coord * size;
  vec2 capsuleStart = vec2(radius, center.y);
  vec2 capsuleEnd = vec2(size.x - radius, center.y);
  vec2 capsuleAxis = capsuleEnd - capsuleStart;
  float axisLength = dot(capsuleAxis, capsuleAxis);
  if (axisLength <= 0.0) return length(pixelCoord - center) - radius;
  float t = clamp(dot(pixelCoord - capsuleStart, capsuleAxis) / axisLength, 0.0, 1.0);
  return length(pixelCoord - (capsuleStart + t * capsuleAxis)) - radius;
}

void main() {
  vec2 coord = v_texcoord;
  vec2 containerSize = u_resolution;
  vec2 containerCenter = u_containerPosition + vec2(0.0, u_scrollY);
  vec2 containerOffset = (coord - 0.5) * containerSize;
  vec2 pagePixel = containerCenter + containerOffset;
  vec2 textureCoord = pagePixel / u_textureSize;

  float distFromEdgeShape;
  vec2 shapeNormal;

  if (isPill(u_resolution, u_borderRadius)) {
    distFromEdgeShape = -pillDistance(coord, u_resolution, u_borderRadius);
    vec2 center = vec2(0.5, 0.5);
    vec2 pixelCoord = coord * u_resolution;
    vec2 capsuleStart = vec2(u_borderRadius, center.y * u_resolution.y);
    vec2 capsuleEnd = vec2(u_resolution.x - u_borderRadius, center.y * u_resolution.y);
    vec2 capsuleAxis = capsuleEnd - capsuleStart;
    float axisLength = dot(capsuleAxis, capsuleAxis);
    vec2 normalDir = pixelCoord - (capsuleStart + clamp(dot(pixelCoord - capsuleStart, capsuleAxis) / max(axisLength, 0.0001), 0.0, 1.0) * capsuleAxis);
    shapeNormal = length(normalDir) > 0.0 ? normalize(normalDir) : vec2(0.0, 1.0);
  } else if (isCircle(u_resolution, u_borderRadius)) {
    distFromEdgeShape = -circleDistance(coord, u_resolution, u_borderRadius);
    shapeNormal = normalize(coord - vec2(0.5, 0.5));
  } else {
    distFromEdgeShape = -roundedRectDistance(coord, u_resolution, u_borderRadius);
    shapeNormal = normalize(coord - vec2(0.5, 0.5));
  }

  distFromEdgeShape = max(distFromEdgeShape, 0.0);
  float minSide = min(u_resolution.x, u_resolution.y);
  float normalizedDistance = (distFromEdgeShape / minSide) * minSide;

  float edgeIntensity = exp(-normalizedDistance * u_edgeDistance);
  float rimIntensity = exp(-normalizedDistance * u_rimDistance);

  float cornerProximityX = min(coord.x, 1.0 - coord.x);
  float cornerProximityY = min(coord.y, 1.0 - coord.y);
  float cornerNormalized = max(cornerProximityX, cornerProximityY) * minSide;
  float cornerBoost = exp(-cornerNormalized * 0.3) * u_cornerBoost;

  vec2 perpendicular = vec2(-shapeNormal.y, shapeNormal.x);
  float ripple = sin((distFromEdgeShape / minSide) * 25.0) * u_rippleEffect * rimIntensity;

  vec2 totalRefraction =
    shapeNormal * (edgeIntensity * u_edgeIntensity + rimIntensity * u_rimIntensity) +
    shapeNormal * cornerBoost +
    perpendicular * ripple;

  textureCoord += totalRefraction;

  vec4 color = vec4(0.0);
  vec2 texelSize = 1.0 / u_textureSize;
  float sigma = u_blurRadius / 2.0;
  vec2 blurStep = texelSize * sigma;
  float totalWeight = 0.0;

  for (float i = -6.0; i <= 6.0; i += 1.0) {
    for (float j = -6.0; j <= 6.0; j += 1.0) {
      float distance = length(vec2(i, j));
      if (distance > 6.0) continue;
      float weight = exp(-(distance * distance) / (2.0 * sigma * sigma));
      color += texture2D(u_image, textureCoord + vec2(i, j) * blurStep) * weight;
      totalWeight += weight;
    }
  }
  color /= totalWeight;

  vec3 topTint = vec3(1.0, 1.0, 1.0);
  vec3 bottomTint = vec3(0.72, 0.76, 0.86);
  vec3 tinted = mix(color.rgb, mix(topTint, bottomTint, coord.y), u_tintOpacity);

  float maskDistance;
  if (isPill(u_resolution, u_borderRadius)) {
    maskDistance = pillDistance(coord, u_resolution, u_borderRadius);
  } else if (isCircle(u_resolution, u_borderRadius)) {
    maskDistance = circleDistance(coord, u_resolution, u_borderRadius);
  } else {
    maskDistance = roundedRectDistance(coord, u_resolution, u_borderRadius);
  }
  float mask = 1.0 - smoothstep(-1.0, 1.0, maskDistance);

  gl_FragColor = vec4(tinted, mask);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Glass shader error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export class GlassContainer {
  element: HTMLDivElement;
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext | null;
  width = 0;
  height = 0;
  borderRadius: number;
  type: GlassType;
  tintOpacity: number;

  private controls: GlassControls;
  private refs: Record<string, unknown> | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private destroyed = false;
  private onScroll = () => this.renderFrame();
  private renderFrame = () => {};

  constructor(options: GlassOptions = {}) {
    this.type = options.type ?? 'rounded';
    this.borderRadius = options.borderRadius ?? 48;
    this.tintOpacity = options.tintOpacity ?? 0.16;
    this.controls = { ...DEFAULT_CONTROLS, ...options.controls };

    this.element = document.createElement('div');
    this.element.className = 'glass-container';
    if (this.type !== 'rounded') this.element.classList.add(`glass-container-${this.type}`);
    this.element.style.borderRadius = `${this.borderRadius}px`;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'glass-canvas';
    this.canvas.style.borderRadius = `${this.borderRadius}px`;
    this.element.appendChild(this.canvas);

    this.gl = this.canvas.getContext('webgl', {
      preserveDrawingBuffer: true,
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });
  }

  /** Append to the document, size it from the DOM and start rendering. */
  mount(host: HTMLElement) {
    host.appendChild(this.element);
    this.measure();
    if (pageSnapshot && this.gl) this.initWebGL();
    this.resizeObserver = new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(this.element);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll);
  }

  measure() {
    if (this.destroyed || !this.element.isConnected) return;
    const rect = this.element.getBoundingClientRect();
    let width = Math.ceil(rect.width);
    let height = Math.ceil(rect.height);
    if (width < 2 || height < 2) return;

    if (this.type === 'circle') {
      const size = Math.max(width, height);
      width = size;
      height = size;
      this.borderRadius = size / 2;
      this.element.style.width = `${size}px`;
      this.element.style.height = `${size}px`;
    } else if (this.type === 'pill') {
      this.borderRadius = height / 2;
    }
    this.element.style.borderRadius = `${this.borderRadius}px`;
    this.canvas.style.borderRadius = `${this.borderRadius}px`;

    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    const refs = this.refs as { gl?: WebGLRenderingContext; resolutionLoc?: WebGLUniformLocation | null; borderRadiusLoc?: WebGLUniformLocation | null } | null;
    if (refs?.gl) {
      refs.gl.viewport(0, 0, width, height);
      refs.gl.uniform2f(refs.resolutionLoc ?? null, width, height);
      refs.gl.uniform1f(refs.borderRadiusLoc ?? null, this.borderRadius);
      this.renderFrame();
    }
  }

  private initWebGL() {
    if (!pageSnapshot || !this.gl || this.width === 0) return;
    const image = new Image();
    image.onload = () => {
      if (this.destroyed) return;
      this.setupShader(image);
    };
    image.src = pageSnapshot.toDataURL();
  }

  private setupShader(image: HTMLImageElement) {
    const gl = this.gl;
    if (!gl) return;

    const program = gl.createProgram();
    const vert = compile(gl, gl.VERTEX_SHADER, VERT);
    const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!program || !vert || !frag) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Glass program error:', gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const texcoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texcoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0]), gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'a_position');
    const texcoordLoc = gl.getAttribLocation(program, 'a_texcoord');
    const loc = (name: string) => gl.getUniformLocation(program, name);

    const refs = {
      gl,
      program,
      positionLoc,
      texcoordLoc,
      resolutionLoc: loc('u_resolution'),
      textureSizeLoc: loc('u_textureSize'),
      scrollYLoc: loc('u_scrollY'),
      blurRadiusLoc: loc('u_blurRadius'),
      borderRadiusLoc: loc('u_borderRadius'),
      containerPositionLoc: loc('u_containerPosition'),
      edgeIntensityLoc: loc('u_edgeIntensity'),
      rimIntensityLoc: loc('u_rimIntensity'),
      edgeDistanceLoc: loc('u_edgeDistance'),
      rimDistanceLoc: loc('u_rimDistance'),
      cornerBoostLoc: loc('u_cornerBoost'),
      rippleEffectLoc: loc('u_rippleEffect'),
      tintOpacityLoc: loc('u_tintOpacity'),
      imageLoc: loc('u_image'),
    };
    this.refs = refs;

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(0, 0, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, texcoordBuffer);
    gl.enableVertexAttribArray(texcoordLoc);
    gl.vertexAttribPointer(texcoordLoc, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(refs.resolutionLoc, this.width, this.height);
    gl.uniform2f(refs.textureSizeLoc, image.width, image.height);
    gl.uniform1f(refs.blurRadiusLoc, this.controls.blurRadius);
    gl.uniform1f(refs.borderRadiusLoc, this.borderRadius);
    gl.uniform1f(refs.edgeIntensityLoc, this.controls.edgeIntensity);
    gl.uniform1f(refs.rimIntensityLoc, this.controls.rimIntensity);
    gl.uniform1f(refs.edgeDistanceLoc, this.controls.edgeDistance);
    gl.uniform1f(refs.rimDistanceLoc, this.controls.rimDistance);
    gl.uniform1f(refs.cornerBoostLoc, this.controls.cornerBoost);
    gl.uniform1f(refs.rippleEffectLoc, this.controls.rippleEffect);
    gl.uniform1f(refs.tintOpacityLoc, this.tintOpacity);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(refs.imageLoc, 0);

    this.renderFrame = () => {
      if (this.destroyed) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      gl.uniform1f(refs.scrollYLoc, scrollY);
      const rect = this.canvas.getBoundingClientRect();
      gl.uniform2f(refs.containerPositionLoc, rect.left + rect.width / 2, rect.top + rect.height / 2);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    this.renderFrame();
    this.element.dataset.glass = 'live';
  }

  destroy() {
    this.destroyed = true;
    this.resizeObserver?.disconnect();
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    this.element.remove();
  }
}
