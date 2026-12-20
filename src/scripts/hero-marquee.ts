/**
 * Edge Blur Marquee — vanilla WebGL port.
 *
 * One draw call: every pixel is warped into the nearest row/card, read from a
 * packed texture atlas, then — toward the sides — sampled twelve times with a
 * slightly different warp per colour. That produces the liquid smear, blur and
 * rainbow fringing. Falls back to a masked CSS marquee when WebGL is missing.
 */

type Picture = { src: string; alt: string };
type Row = Picture[];

interface MarqueeConfig {
  rows: Row[];
  speed: number;
  cardWidth: number;
  cardHeight: number;
  phoneCardWidth: number;
  phoneCardHeight: number;
  cardGap: number;
  rowGap: number;
  radius: number;
  sharp: number;
  curve: number;
  depth: number;
  blur: number;
  stretch: number;
  smear: number;
  rainbow: number;
  wobble: number;
  sideFade: number;
  edgeFade: number;
}

const VERT = 'attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }';

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uCard; uniform vec2 uGrid;
uniform vec4 uPos; uniform vec4 uCnt; uniform vec4 uOff;
uniform float uRows; uniform float uPitch; uniform float uStep; uniform float uRadius;
uniform float uBlur; uniform float uStretch; uniform float uSmear; uniform float uRainbow;
uniform float uFade; uniform float uFadeY; uniform float uTime; uniform float uWobble;
uniform float uEdge; uniform float uStart; uniform float uDepth; uniform float uCurve; uniform float uRepeat;
uniform sampler2D uTex;
float pick(vec4 v, float r) { return r < 0.5 ? v.x : (r < 1.5 ? v.y : (r < 2.5 ? v.z : v.w)); }
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 card(vec2 q) {
  vec2 c = uRes * 0.5;
  float dy = q.y - c.y;
  float rr = floor(dy / uPitch + uRows * 0.5);
  if (uRepeat < 0.5 && (rr < 0.0 || rr > uRows - 1.0)) return vec4(0.0);
  float rc = (rr - (uRows - 1.0) * 0.5) * uPitch;
  float r = rr - uRows * floor((rr + 0.5) / uRows);
  float f = (q.x - c.x) / uStep + pick(uPos, r);
  float s = floor(f + 0.5);
  vec2 l = vec2((f - s) * uStep, dy - rc);
  float a = clamp(0.5 - box(l, uCard * 0.5, uRadius), 0.0, 1.0);
  if (a <= 0.0) return vec4(0.0);
  float cnt = max(pick(uCnt, r), 1.0);
  float idx = floor(mod(s + 0.5, cnt)) + pick(uOff, r);
  float col = floor(mod(idx + 0.5, uGrid.x));
  float row = floor((idx + 0.5) / uGrid.x);
  vec2 uv = clamp(l / uCard + 0.5, 0.002, 0.998);
  vec3 rgb = texture2D(uTex, (vec2(col, row) + uv) / uGrid).rgb;
  return vec4(rgb * a, a);
}
vec2 warp(vec2 d, float k, float e) {
  float e2 = e * e;
  float ny = min(abs(d.y) / max(1.0, uRes.y * 0.5), 1.2);
  float z = 1.0 + uDepth * e2 * k;
  float sy = d.y / (z * (1.0 + uStretch * e2 * k * (0.55 + 0.45 * ny)));
  float sx = d.x * (1.0 - uSmear * e2 * k * 0.35) / z;
  sx += uWobble * e * uCard.x * 0.05 * sin(d.y * 6.0 / uCard.y + uTime * 1.3);
  sy += uWobble * e * uCard.y * 0.03 * sin(d.x * 4.0 / uCard.x - uTime * 1.1);
  return uRes * 0.5 + vec2(sx, sy);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 d0 = p - uRes * 0.5;
  float xn = d0.x / uEdge;
  vec2 d = vec2(d0.x, d0.y / (1.0 + uCurve * xn * xn));
  float e = smoothstep(uStart, 1.1, abs(d.x) / uEdge);
  vec4 col;
  if (e < 0.003) {
    col = card(uRes * 0.5 + d);
  } else {
    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0); float aSum = 0.0;
    float dir = d.x < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 12; i++) {
      float t = float(i) / 11.0;
      float k = 1.0 + (t - 0.5) * uRainbow * 0.9;
      vec2 j = vec2((t - 0.5) * uBlur * e * 2.0 * dir, (fract(t * 7.13) - 0.5) * uBlur * e * 0.7);
      vec4 sm = card(warp(d + j, k, e));
      vec3 w = vec3(1.0 - smoothstep(0.0, 0.55, t), 1.0 - abs(t - 0.5) * 1.8, smoothstep(0.45, 1.0, t));
      w = mix(vec3(1.0), max(w, 0.0), clamp(uRainbow, 0.0, 1.0));
      acc += sm.rgb * w; ws += w; aSum += sm.a;
    }
    col = vec4(acc / max(ws, vec3(0.0001)), aSum / 12.0);
  }
  float fx = p.x / uRes.x;
  float fy = p.y / uRes.y;
  float fd = max(uFade, 0.0001);
  float fe = max(uFadeY, 0.0001);
  col *= smoothstep(0.0, fd, fx) * smoothstep(0.0, fd, 1.0 - fx);
  col *= smoothstep(0.0, fe, fy) * smoothstep(0.0, fe, 1.0 - fy);
  gl_FragColor = col;
}
`;

const UNIFORMS = [
  'uRes', 'uCard', 'uGrid', 'uPos', 'uCnt', 'uOff', 'uRows', 'uPitch', 'uStep',
  'uRadius', 'uBlur', 'uStretch', 'uSmear', 'uRainbow', 'uFade', 'uFadeY',
  'uTime', 'uWobble', 'uEdge', 'uStart', 'uDepth', 'uCurve', 'uRepeat', 'uTex',
] as const;

interface GlState {
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  vs: WebGLShader;
  fs: WebGLShader;
  buf: WebGLBuffer;
  tex: WebGLTexture;
  u: Record<string, WebGLUniformLocation | null>;
  maxTex: number;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function freeGl(gl: WebGLRenderingContext, parts: Partial<GlState>) {
  if (gl.isContextLost()) return;
  gl.useProgram(null);
  if (parts.prog) {
    if (parts.vs) gl.detachShader(parts.prog, parts.vs);
    if (parts.fs) gl.detachShader(parts.prog, parts.fs);
    gl.deleteProgram(parts.prog);
  }
  if (parts.vs) gl.deleteShader(parts.vs);
  if (parts.fs) gl.deleteShader(parts.fs);
  if (parts.buf) gl.deleteBuffer(parts.buf);
  if (parts.tex) gl.deleteTexture(parts.tex);
}

function initGl(canvas: HTMLCanvasElement): GlState | null {
  const gl = canvas.getContext('webgl', {
    premultipliedAlpha: true,
    antialias: false,
    alpha: true,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !prog) {
    freeGl(gl, { vs: vs ?? undefined, fs: fs ?? undefined, prog: prog ?? undefined });
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    freeGl(gl, { vs, fs, prog });
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  const tex = gl.createTexture();
  if (!buf || !tex) {
    freeGl(gl, { vs, fs, prog, buf: buf ?? undefined, tex: tex ?? undefined });
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const u: Record<string, WebGLUniformLocation | null> = {};
  UNIFORMS.forEach((name) => (u[name] = gl.getUniformLocation(prog, name)));
  const maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048);
  return { gl, prog, vs, fs, buf, tex, u, maxTex };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

async function buildAtlas(srcs: string[], ratio: number, maxTex: number) {
  const n = Math.max(1, srcs.length);
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  let cw = Math.min(1600, Math.floor(maxTex / cols));
  let ch = Math.round(cw / ratio);
  if (ch * rows > maxTex) {
    ch = Math.floor(maxTex / rows);
    cw = Math.round(ch * ratio);
  }
  const canvas = document.createElement('canvas');
  canvas.width = cols * cw;
  canvas.height = rows * ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const images = await Promise.all(srcs.map(loadImage));
  images.forEach((image, index) => {
    const x = (index % cols) * cw;
    const y = Math.floor(index / cols) * ch;
    if (!image || !image.naturalWidth) {
      ctx.fillStyle = '#6a6f7a';
      ctx.fillRect(x, y, cw, ch);
      return;
    }
    const scale = Math.max(cw / image.naturalWidth, ch / image.naturalHeight);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, cw, ch);
    ctx.clip();
    ctx.drawImage(image, x + (cw - w) / 2, y + (ch - h) / 2, w, h);
    ctx.restore();
  });
  return { canvas, cols, rows };
}

function readConfig(root: HTMLElement): MarqueeConfig | null {
  const script = root.querySelector<HTMLScriptElement>('[data-marquee-config]');
  if (!script?.textContent) return null;
  try {
    return JSON.parse(script.textContent) as MarqueeConfig;
  } catch {
    return null;
  }
}

function initMarquee(root: HTMLElement) {
  const config = readConfig(root);
  if (!config?.rows?.length) return;

  const canvas = root.querySelector<HTMLCanvasElement>('[data-marquee-canvas]');
  const flat = root.querySelector<HTMLElement>('[data-marquee-flat]');
  if (!canvas || !flat) return;

  const rowCount = clamp(config.rows.length, 1, 3);
  const rows = config.rows.slice(0, 3);
  const counts = rows.map((row) => row.length || 1);
  const offsets: number[] = [];
  let total = 0;
  rows.forEach((row) => {
    offsets.push(total);
    total += row.length;
  });
  const allSrcs = rows.reduce<string[]>((acc, row) => acc.concat(row.map((p) => p.src)), []);
  const srcKey = allSrcs.join('|');

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedQuery.matches;

  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let inView = true;
  let dirty = true;
  let glState: GlState | null = null;
  let glStatus: 'pending' | 'ok' | 'flat' = 'pending';
  let atlas: { cols: number; rows: number } | null = null;
  let cancelled = false;
  let lastRatio = 0;

  const positions = [0.15, 0.55, 0.35];
  const velocities = [0, 0, 0];
  const drag = {
    active: false,
    rows: [] as number[],
    x: 0,
    starts: [] as number[],
    lastX: 0,
    lastT: 0,
    v: 0,
  };

  const measure = () => {
    const rect = root.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      dirty = true;
    }
  };

  const small = () => width < 810;
  const gapY = () => (small() ? Math.round(config.rowGap * 0.6) : config.rowGap);
  const gapX = () => (small() ? Math.round(config.cardGap * 0.6) : config.cardGap);
  const cardW = () => Math.max(24, small() ? config.phoneCardWidth : config.cardWidth);
  const cardH = () => Math.max(24, small() ? config.phoneCardHeight : config.cardHeight);
  const pitch = () => cardH() + gapY();
  const step = () => cardW() + gapX();
  const edgeSpan = () => Math.max(width / 2, 300);
  const ratio = () => Math.round(clamp(cardW() / cardH(), 0.2, 5) * 50) / 50;

  /* ---- WebGL setup ------------------------------------------------------ */
  const setupGl = () => {
    const state = initGl(canvas);
    glState = state;
    glStatus = state ? 'ok' : 'flat';
    root.dataset.engine = state ? 'webgl' : 'flat';
    if (!state) {
      buildFlat();
      return;
    }
    const onLost = (event: Event) => {
      event.preventDefault();
      glState = null;
      glStatus = 'flat';
      root.dataset.engine = 'flat';
      buildFlat();
    };
    canvas.addEventListener('webglcontextlost', onLost);
  };

  /* ---- atlas ------------------------------------------------------------ */
  const uploadAtlas = async () => {
    if (glStatus !== 'ok' || !glState || !allSrcs.length) return;
    const state = glState;
    const built = await buildAtlas(allSrcs, ratio(), state.maxTex);
    if (cancelled || !built || !glState || glState !== state) return;
    const { gl } = state;
    gl.bindTexture(gl.TEXTURE_2D, state.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    try {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        built.canvas,
      );
    } catch {
      glStatus = 'flat';
      root.dataset.engine = 'flat';
      buildFlat();
      return;
    }
    atlas = { cols: built.cols, rows: built.rows };
    lastRatio = ratio();
    dirty = true;
    kick();
  };

  /* ---- flat fallback ---------------------------------------------------- */
  const buildFlat = () => {
    if (!flat) return;
    flat.replaceChildren();
    const safeStep = step();
    const safePitch = pitch();
    const cw = cardW();
    const ch = cardH();
    rows.forEach((row, r) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'marquee-flat__row';
      rowEl.style.top = `${height / 2 + (r - (rowCount - 1) / 2) * safePitch - ch / 2}px`;
      rowEl.style.height = `${ch}px`;
      rowEl.style.gap = `${gapX()}px`;
      const n = row.length || 1;
      const copies = Math.ceil(width / (n * safeStep)) * 2 + 2;
      for (let c = 0; c < copies; c++) {
        row.forEach((picture) => {
          const img = document.createElement('img');
          img.src = picture.src;
          img.alt = '';
          img.decoding = 'async';
          img.draggable = false;
          img.style.width = `${cw}px`;
          img.style.height = `${ch}px`;
          img.style.borderRadius = `${config.radius}px`;
          rowEl.append(img);
        });
      }
      flat.append(rowEl);
    });
    flat.dataset.ready = 'true';
  };

  /* ---- uniforms / draw -------------------------------------------------- */
  const draw = (time: number) => {
    if (glStatus === 'flat') {
      const safeStep = step();
      const safePitch = pitch();
      const rowEls = flat.querySelectorAll<HTMLElement>('.marquee-flat__row');
      rowEls.forEach((el, r) => {
        const n = counts[r] || 1;
        const c0 = Math.ceil(width / (2 * n * safeStep)) + 1;
        const t = width / 2 - cardW() / 2 - (mod(positions[r], n) + c0 * n) * safeStep;
        el.style.transform = `translateX(${t.toFixed(2)}px)`;
        el.style.top = `${height / 2 + (r - (rowCount - 1) / 2) * safePitch - cardH() / 2}px`;
      });
      return true;
    }
    const state = glState;
    if (!state || !atlas) return false;
    const W = Math.max(1, Math.round(width * dpr));
    const H = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const { gl, u } = state;
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uRes, W, H);
    gl.uniform2f(u.uCard, cardW() * dpr, cardH() * dpr);
    gl.uniform2f(u.uGrid, atlas.cols, atlas.rows);
    gl.uniform4f(u.uPos, positions[0], positions[1], positions[2], positions[3] ?? 0);
    gl.uniform4f(u.uCnt, counts[0] || 1, counts[1] || 1, counts[2] || 1, 1);
    gl.uniform4f(u.uOff, offsets[0] || 0, offsets[1] || 0, offsets[2] || 0, 0);
    gl.uniform1f(u.uRows, rowCount);
    gl.uniform1f(u.uPitch, pitch() * dpr);
    gl.uniform1f(u.uStep, step() * dpr);
    gl.uniform1f(u.uRadius, Math.min(config.radius, cardW() / 2, cardH() / 2) * dpr);
    gl.uniform1f(u.uBlur, config.blur * dpr);
    gl.uniform1f(u.uStretch, config.stretch / 100);
    gl.uniform1f(u.uDepth, config.depth / 100);
    gl.uniform1f(u.uCurve, config.curve / 100);
    gl.uniform1f(u.uRepeat, 0);
    gl.uniform1f(u.uSmear, config.smear / 100);
    gl.uniform1f(u.uRainbow, config.rainbow / 100);
    gl.uniform1f(u.uFade, config.sideFade / 100);
    gl.uniform1f(u.uFadeY, config.edgeFade / 100);
    gl.uniform1f(u.uTime, time / 1000);
    gl.uniform1f(u.uWobble, reduced ? 0 : config.wobble / 100);
    gl.uniform1f(u.uEdge, edgeSpan() * dpr);
    gl.uniform1f(u.uStart, clamp(config.sharp / 100, 0, 0.95));
    gl.uniform1i(u.uTex, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  /* ---- motion ----------------------------------------------------------- */
  let lastTime = 0;
  const advance = (time: number) => {
    const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0;
    lastTime = time;
    if (reduced) return false;
    const ease = 1 - Math.exp(-dt * 2.5);
    let moved = false;
    for (let r = 0; r < rowCount; r++) {
      if (drag.active && drag.rows.includes(r)) continue;
      const sign = r === 1 ? 1 : -1;
      const target = (sign * config.speed) / Math.max(1, step());
      velocities[r] += (target - velocities[r]) * ease;
      if (Math.abs(velocities[r]) > 0.00001) {
        positions[r] += velocities[r] * dt;
        moved = true;
      }
    }
    return moved || drag.active;
  };

  /* ---- frame loop ------------------------------------------------------- */
  let raf = 0;
  let alive = true;
  const loop = (time: number) => {
    if (!alive) return;
    const moved = advance(time);
    if (moved || dirty || (!reduced && config.wobble > 0)) {
      if (draw(time)) dirty = false;
    }
    raf = requestAnimationFrame(loop);
  };

  const kick = () => {
    if (inView) return;
    cancelAnimationFrame(raf);
    const once = () => {
      if (!alive) return;
      if (draw(performance.now())) dirty = false;
      else raf = requestAnimationFrame(once);
    };
    raf = requestAnimationFrame(once);
  };

  const start = () => {
    cancelAnimationFrame(raf);
    if (inView) {
      lastTime = 0;
      raf = requestAnimationFrame(loop);
    } else kick();
  };

  /* ---- drag ------------------------------------------------------------- */
  const rowAt = (clientY: number) => {
    const rect = root.getBoundingClientRect();
    const y = clientY - rect.top - rect.height / 2;
    const rr = Math.floor(y / pitch() + rowCount / 2);
    return clamp(rr, 0, rowCount - 1);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement | null)?.closest('a,button,input,textarea,select')) return;
    drag.active = true;
    drag.rows = [rowAt(event.clientY)];
    drag.x = event.clientX;
    drag.starts = positions.slice();
    drag.lastX = event.clientX;
    drag.lastT = performance.now();
    drag.v = 0;
    root.dataset.dragging = 'true';
    root.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag.active) return;
    const now = performance.now();
    drag.v =
      drag.v * 0.4 +
      ((event.clientX - drag.lastX) / Math.max(1, now - drag.lastT)) * 0.6;
    drag.lastX = event.clientX;
    drag.lastT = now;
    drag.rows.forEach((r) => {
      positions[r] = drag.starts[r] - (event.clientX - drag.x) / step();
    });
    dirty = true;
  };

  const onPointerUp = () => {
    if (!drag.active) return;
    const fling = clamp((-drag.v * 1000) / step(), -25, 25);
    const stale = performance.now() - drag.lastT > 80;
    drag.rows.forEach((r) => {
      velocities[r] = stale ? 0 : fling;
    });
    drag.active = false;
    delete root.dataset.dragging;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const push = event.key === 'ArrowRight' ? -4 : 4;
    for (let r = 0; r < rowCount; r++) velocities[r] += push;
  };

  /* ---- observe ---------------------------------------------------------- */
  const resizeObserver = new ResizeObserver(() => {
    measure();
    if (glStatus === 'flat') buildFlat();
    if (glStatus === 'ok' && Math.abs(ratio() - lastRatio) > 0.02) void uploadAtlas();
    dirty = true;
    start();
  });
  resizeObserver.observe(root);

  const intersection = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      start();
    },
    { threshold: 0.02 },
  );
  intersection.observe(root);

  const onReduced = () => {
    reduced = reducedQuery.matches;
    dirty = true;
    start();
  };
  reducedQuery.addEventListener('change', onReduced);

  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerup', onPointerUp);
  root.addEventListener('pointercancel', onPointerUp);
  root.addEventListener('keydown', onKeyDown);
  root.addEventListener('mouseenter', () => {
    root.dataset.hover = 'true';
  });
  root.addEventListener('mouseleave', () => {
    delete root.dataset.hover;
  });

  measure();
  setupGl();
  if (glStatus === 'ok') void uploadAtlas();
  start();

  // Public teardown for Astro's client router / hot reload.
  (root as HTMLElement & { __marqueeCleanup?: () => void }).__marqueeCleanup = () => {
    alive = false;
    cancelled = true;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    intersection.disconnect();
    reducedQuery.removeEventListener('change', onReduced);
    if (glState) freeGl(glState.gl, glState);
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerup', onPointerUp);
    root.removeEventListener('pointercancel', onPointerUp);
    root.removeEventListener('keydown', onKeyDown);
  };
}

for (const root of document.querySelectorAll<HTMLElement>('[data-marquee]')) {
  initMarquee(root);
}

export {};
