import { SLICE_COUNT } from "./photo-sort";

/** Screen size of one drawn pixel, in CSS pixels. */
const CELL = 2;
/** The photo is six tiles wide and eight tiles high. */
const TILES_HIGH = 8;
const FRAME_MS = 1000 / 30;

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;      // canvas size in cells
uniform vec4 uPhoto;    // photo rectangle in cells: x, y, width, height
uniform float uTile;    // tile size in cells
uniform float uTime;
uniform float uMix;     // 0 shows the previous photo, 1 the current one
uniform float uFirst;   // 1 while there is no previous photo
uniform float uReveal;  // 0 pattern, 1 photo in color
uniform float uNear;    // strength of the color patch around the pointer
uniform vec2 uPointer;
uniform float uEdge;    // 1 lets the pattern bite into the photo's left edge
uniform float uSorting;
uniform vec4 uOrder;
uniform float uDark;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uAccent;
uniform sampler2D uPrev;
uniform sampler2D uNext;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float bayer2(vec2 p) { p = floor(p); return fract(p.x / 2.0 + p.y * p.y * 0.75); }
float bayer4(vec2 p) { return bayer2(0.5 * p) * 0.25 + bayer2(p); }
float bayer8(vec2 p) { return bayer4(0.5 * p) * 0.25 + bayer2(p); }

float ramp(vec2 q, float k) {
  if (k < 1.0) return q.x;
  if (k < 2.0) return q.y;
  if (k < 3.0) return 1.0 - q.x;
  if (k < 4.0) return 1.0 - q.y;
  if (k < 5.0) return step(q.x, q.y);
  return step(1.0 - q.x, q.y);
}

vec3 tiles(vec2 p, float threshold) {
  vec2 grid = (p - uPhoto.xy) / uTile;
  vec2 id = floor(grid);
  vec2 q = fract(grid);
  // Each step travels diagonally from tile to tile.
  float s = uTime * 0.22 - (id.x + id.y) * 0.09 + 50.0;
  float k = floor(s);
  float turn = smoothstep(0.8, 1.0, fract(s));
  float now = ramp(q, floor(hash(id + k * 7.0) * 6.0));
  float then = ramp(q, floor(hash(id + (k + 1.0) * 7.0) * 6.0));
  float tone = mix(now, then, turn);
  float kind = hash(id * 3.0 + 11.0);
  if (kind < 0.3) tone = 0.0;
  bool on = tone * 0.8 > threshold;
  vec3 color = kind > 0.88 ? uAccent : mix(uInk, uPaper, uDark);
  return on ? color : mix(uPaper, uInk, uDark);
}

float tone(sampler2D image, vec2 uv) {
  return texture2D(image, uv).r;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float threshold = bayer8(p) + 1.0 / 128.0;
  vec2 uv = (p - uPhoto.xy) / uPhoto.zw;
  bool inside = uv.x >= 0.0 && uv.x < 1.0 && uv.y >= 0.0 && uv.y < 1.0;

  // Everything appears and changes in square blocks, a quarter tile each.
  vec2 block = floor((p - uPhoto.xy) / (uTile * 0.25));
  float noise = hash(block + 3.0);
  float order = (block.x / 24.0 + noise) * 0.5;
  bool flipped = uFirst > 0.5 || !inside || order < uMix * 1.02;
  bool bitten = uEdge > 0.5 && uSorting < 0.5 && inside
    && hash(floor(block / 2.0) + 40.0) > 0.45 + floor(block.x / 2.0) * 0.3;

  if (uFirst > 0.5 && noise > uMix * 1.02) { gl_FragColor = vec4(0.0); return; }
  if (!inside || bitten) { gl_FragColor = vec4(tiles(p, threshold), 1.0); return; }

  if (uSorting < 0.5) {
    vec2 d = abs(block + 0.5 - (uPointer - uPhoto.xy) / (uTile * 0.25));
    bool near = max(d.x, d.y) + noise * 2.5 < uNear * 6.5;
    if (near || noise < uReveal * 1.02) { gl_FragColor = vec4(0.0); return; }
  } else {
    float slot = floor(uv.y * ${SLICE_COUNT}.0);
    float piece = slot < 1.0 ? uOrder.x : slot < 2.0 ? uOrder.y : slot < 3.0 ? uOrder.z : uOrder.w;
    uv.y += (piece - slot) / ${SLICE_COUNT}.0;
  }

  float l = flipped ? tone(uNext, uv) : tone(uPrev, uv);
  gl_FragColor = vec4(l > threshold ? uPaper : uInk, 1.0);
}
`;

const UNIFORMS = [
  "uRes",
  "uPhoto",
  "uTile",
  "uTime",
  "uMix",
  "uFirst",
  "uReveal",
  "uNear",
  "uPointer",
  "uEdge",
  "uSorting",
  "uOrder",
  "uDark",
  "uInk",
  "uPaper",
  "uAccent",
  "uPrev",
  "uNext",
] as const;

export interface DitherState {
  /** Slice order while the sorting game is open, otherwise null. */
  order: number[] | null;
  /** Shows the whole photo in color. */
  color: boolean;
  dark: boolean;
  playing: boolean;
  reducedMotion: boolean;
}

export interface Dither {
  show: (src: string) => void;
  update: (state: DitherState) => void;
  /** Viewport coordinates, or null when the pointer left the photo. */
  point: (position: { x: number; y: number } | null) => void;
  destroy: () => void;
}

/**
 * Prepares a photo for one-bit drawing: gray, stretched to the full tonal range
 * and with local contrast raised, so faces and edges survive.
 */
function enhance(pixels: ImageData) {
  const { data, width, height } = pixels;
  const gray = new Float32Array(width * height);
  const histogram = new Uint32Array(256);
  for (let i = 0; i < gray.length; i++) {
    gray[i] =
      data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
    histogram[Math.floor(gray[i])]++;
  }
  const percentile = (share: number) => {
    let left = gray.length * share;
    let level = 0;
    while (level < 255 && (left -= histogram[level]) > 0) level++;
    return level;
  };
  const low = percentile(0.03);
  const range = Math.max(1, percentile(0.97) - low);

  // Summed areas give the average around each pixel at a fixed cost.
  const stride = width + 1;
  const sums = new Float64Array(stride * (height + 1));
  for (let y = 0; y < height; y++) {
    let row = 0;
    for (let x = 0; x < width; x++) {
      row += gray[y * width + x];
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + row;
    }
  }
  const radius = Math.max(2, Math.round(width / 24));
  for (let y = 0; y < height; y++) {
    const top = Math.max(0, y - radius);
    const bottom = Math.min(height, y + radius + 1);
    for (let x = 0; x < width; x++) {
      const left = Math.max(0, x - radius);
      const right = Math.min(width, x + radius + 1);
      const average =
        (sums[bottom * stride + right] -
          sums[top * stride + right] -
          sums[bottom * stride + left] +
          sums[top * stride + left]) /
        ((bottom - top) * (right - left));
      const i = y * width + x;
      const value = gray[i] + (gray[i] - average) * 0.9;
      data[i * 4] = ((value - low) / range) * 255;
    }
  }
}

function toRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function approach(value: number, target: number, step: number) {
  return value < target
    ? Math.min(target, value + step)
    : Math.max(target, value - step);
}

/**
 * Draws the photo as a one-bit pattern, surrounded by a grid of pattern tiles.
 * The real photo sits underneath the canvas, so transparent cells show it in
 * color. Returns null without WebGL, which leaves the plain photo visible.
 */
export function createDither(
  canvas: HTMLCanvasElement,
  photo: HTMLElement,
  colors: { ink: string; paper: string; accent: string }
): Dither | null {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(
    gl.getAttribLocation(program, "a"),
    2,
    gl.FLOAT,
    false,
    0,
    0
  );

  const u = Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])
  ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

  gl.uniform3fv(u.uInk, toRgb(colors.ink));
  gl.uniform3fv(u.uPaper, toRgb(colors.paper));
  gl.uniform3fv(u.uAccent, toRgb(colors.accent));
  gl.uniform1i(u.uPrev, 0);
  gl.uniform1i(u.uNext, 1);

  const textures = [gl.createTexture(), gl.createTexture()];
  const scaler = document.createElement("canvas");
  let previous: HTMLImageElement | null = null;
  let current: HTMLImageElement | null = null;
  let requested = "";

  let state: DitherState = {
    order: null,
    color: false,
    dark: false,
    playing: true,
    reducedMotion: false,
  };
  let cell = CELL;
  let photoWidth = 1;
  let photoHeight = 1;
  let time = 0;
  let mix = 0;
  let reveal = 0;
  let near = 0;
  let pointing = false;
  let dirty = true;
  let onScreen = true;
  let last = 0;
  let frame = 0;

  const upload = (unit: number, image: HTMLImageElement | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    scaler.width = photoWidth;
    scaler.height = photoHeight;
    const context = scaler.getContext("2d", { willReadFrequently: true });
    if (context && image) {
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, photoWidth, photoHeight);
      const pixels = context.getImageData(0, 0, photoWidth, photoHeight);
      enhance(pixels);
      context.putImageData(pixels, 0, 0);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scaler);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  const resize = () => {
    const stage = canvas.parentElement?.getBoundingClientRect();
    if (!stage) return;
    const box = photo.getBoundingClientRect();
    // Whole device pixels keep every cell the same size.
    cell = Math.round(CELL * devicePixelRatio) / devicePixelRatio;
    canvas.width = Math.ceil(stage.width / cell);
    canvas.height = Math.ceil(stage.height / cell);
    canvas.style.width = `${canvas.width * cell}px`;
    canvas.style.height = `${canvas.height * cell}px`;
    photoWidth = Math.max(1, Math.round(box.width / cell));
    photoHeight = Math.max(1, Math.round(box.height / cell));
    const left = Math.round((box.left - stage.left) / cell);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform4f(
      u.uPhoto,
      left,
      Math.round((box.top - stage.top) / cell),
      photoWidth,
      photoHeight
    );
    gl.uniform1f(u.uTile, photoHeight / TILES_HIGH);
    gl.uniform1f(u.uEdge, left > 0 ? 1 : 0);
    upload(0, previous);
    upload(1, current);
    dirty = true;
  };

  const draw = () => {
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uMix, mix);
    gl.uniform1f(u.uFirst, previous ? 0 : 1);
    gl.uniform1f(u.uReveal, reveal);
    gl.uniform1f(u.uNear, near);
    gl.uniform1f(u.uDark, state.dark ? 1 : 0);
    gl.uniform1f(u.uSorting, state.order ? 1 : 0);
    if (state.order) gl.uniform4fv(u.uOrder, state.order);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS - 2) return;
    const elapsed = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!onScreen) return;

    const instant = state.reducedMotion;
    const move = (value: number, target: number, seconds: number) => {
      const next = instant
        ? target
        : approach(value, target, elapsed / seconds);
      if (next !== value) dirty = true;
      return next;
    };
    if (current) mix = move(mix, 1, 1.1);
    reveal = move(reveal, state.color && mix === 1 ? 1 : 0, 0.6);
    near = move(near, pointing && mix === 1 ? 1 : 0, 0.25);
    if (state.playing && !instant) {
      time += elapsed;
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      draw();
    }
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(photo);
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  });
  visibility.observe(canvas);
  resize();
  frame = requestAnimationFrame(tick);

  return {
    show(src) {
      if (src === requested) return;
      requested = src;
      const image = new Image();
      image.onload = () => {
        if (src !== requested) return;
        previous = current;
        current = image;
        mix = 0;
        upload(0, previous);
        upload(1, current);
        dirty = true;
      };
      image.src = src;
    },
    update(next) {
      state = next;
      dirty = true;
    },
    point(position) {
      pointing = position !== null;
      if (position) {
        const box = canvas.getBoundingClientRect();
        gl.uniform2f(
          u.uPointer,
          (position.x - box.left) / cell,
          (position.y - box.top) / cell
        );
      }
      dirty = true;
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
    },
  };
}
