import { frag, LAYERS, RINGS, VERT } from './shader';

/** Where the camera stands and how bright things are. Angles in degrees, offsets in viewport heights. */
export interface View {
  dist: number;
  el: number;
  roll: number;
  fov: number;
  ox: number;
  oy: number;
  tiles: number;
  gas: number;
  exp: number;
}

export interface Hit {
  layer: number;
  ring: number;
}

const KEYS: (keyof View)[] = ['dist', 'el', 'roll', 'fov', 'ox', 'oy', 'tiles', 'gas', 'exp'];
const RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const ATLAS_COLS = 5;
const TILE_W = 512;
const TILE_H = 320;
/** The moment the posters were taken at. The live scene starts from the same one. */
const START = { time: 14, spin: [0.35, 1.1] as const };
/** Names of the renderers that draw on the processor. The flag below should refuse them, but Chrome lets some through. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
/** How many unfinished frames the GPU may have at once. */
const AHEAD = 4;

const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** A phone on a bad network drops a request now and then: ask again before giving up. */
async function download(url: string, tries = 3): Promise<Blob> {
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return await r.blob();
  } catch (e) {
    if (tries < 2) throw e;
    await new Promise(r => setTimeout(r, 1500));
    return download(url, tries - 1);
  }
}

function noisePixels(size: number) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Three periodic fBm fields; anisotropic so they read as orbiting streaks, not clouds.
  const fields = [
    { fx: 3, fy: 5, oct: 4, gain: 0.58 },
    { fx: 5, fy: 26, oct: 3, gain: 0.62 },
    { fx: 2, fy: 64, oct: 2, gain: 0.7 },
  ].map(f => {
    const oct = Array.from({ length: f.oct }, (_, i) => {
      const nx = f.fx << i;
      const ny = Math.min(size, f.fy << i);
      return { nx, ny, g: Float32Array.from({ length: nx * ny }, rnd) };
    });
    return { ...f, oct };
  });
  const out = new Uint8Array(size * size * 4);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const at = (y * size + x) * 4;
      fields.forEach((f, ch) => {
        let v = 0;
        let amp = 1;
        let sum = 0;
        for (const { nx, ny, g } of f.oct) {
          const px = (x / size) * nx;
          const py = (y / size) * ny;
          const ix = Math.floor(px);
          const iy = Math.floor(py);
          const tx = smooth(px - ix);
          const ty = smooth(py - iy);
          const G = (i: number, j: number) => g[(j % ny) * nx + (i % nx)];
          v +=
            amp *
            ((G(ix, iy) * (1 - tx) + G(ix + 1, iy) * tx) * (1 - ty) +
              (G(ix, iy + 1) * (1 - tx) + G(ix + 1, iy + 1) * tx) * ty);
          sum += amp;
          amp *= f.gain;
        }
        out[at + ch] = (v / sum) * 255;
      });
      out[at + 3] = 255;
    }
  }
  return out;
}

export class Horizon {
  readonly low: boolean;
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram | null = null;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private cur: View;
  private goal: View;
  private ease = 5;
  private raf = 0;
  private last = 0;
  private drawn = 0;
  private time = START.time;
  private spin: [number, number] = [...START.spin];
  private spinVel = 0;
  private mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  private hot = { ring: 0, layer: -1, k: 0, on: false };
  private lit = 0;
  private tilesReady = 0;
  private hasTiles = false;
  private active = false;
  private still: boolean;
  private scale = 1;
  private slow = { dt: [] as number[], sum: 0, busy: 0, cuts: 0, judged: false };
  /** Frames handed to the GPU and not finished yet, oldest first. */
  private queue: WebGLSync[] = [];
  /** This driver never says that a frame is done. */
  private mute = false;
  private disposed = false;
  private instant: boolean;
  /** Counts lost contexts, so that an upload started before the loss cannot report success after it. */
  private life = 0;
  private shown = false;
  private warm = false;
  /** 0 is standing still as on the poster, 1 is full speed. */
  private pace = 1;
  private onLit?: () => void;
  private onDark?: () => void;

  constructor(
    private canvas: HTMLCanvasElement,
    view: View,
    opts: { still?: boolean; low?: boolean; instant?: boolean; onLit?: () => void; onDark?: () => void } = {},
  ) {
    this.still = opts.still ?? false;
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: !this.still,
    });
    if (!gl) throw new Error('webgl2 unavailable');
    // Without a real GPU it would be a slideshow and a frozen page: a sharp still picture is the better show.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (!this.still && SOFTWARE.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      throw new Error('no GPU');
    }
    this.gl = gl;
    this.low = opts.low ?? false;
    this.instant = opts.instant ?? false;
    if (this.instant) {
      this.lit = 1;
      this.pace = 0;
    }
    this.onLit = opts.onLit;
    this.onDark = opts.onDark;
    this.cur = { ...view };
    this.goal = { ...view };
    canvas.addEventListener('webglcontextlost', this.onLost);
    canvas.addEventListener('webglcontextrestored', this.onRestored);
    this.build();
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.prog = null;
    this.life++;
    this.queue = [];
    this.hasTiles = this.shown = this.warm = false;
    this.tilesReady = 0;
    // The poster is back in front, so the scene has to come back from the same moment.
    this.time = START.time;
    this.spin = [...START.spin];
    if (this.instant) this.pace = 0;
    this.onDark?.();
  };

  private onRestored = () => {
    this.build();
    if (this.atlas) this.load(this.atlas).catch(() => undefined);
  };

  /** Compiles off the main thread where the driver allows it, so the page never janks. */
  private build() {
    const { gl } = this;
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const prog = gl.createProgram()!;
    const shaders = (
      [
        [gl.VERTEX_SHADER, VERT],
        [gl.FRAGMENT_SHADER, frag(this.low ? 'low' : 'high')],
      ] as const
    ).map(([type, src]) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    });
    gl.linkProgram(prog);

    const ready = () => {
      if (this.disposed || gl.isContextLost()) return;
      if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) {
        requestAnimationFrame(ready);
        return;
      }
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('horizon:', shaders.map(s => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(prog));
        return;
      }
      this.prog = prog;
      gl.useProgram(prog);
      for (const n of ['uRes', 'uOff', 'uEl', 'uRoll', 'uDist', 'uFov', 'uTime', 'uTiles', 'uGas', 'uExp', 'uSpin', 'uHot', 'uTex', 'uNoise'])
        this.loc[n] = gl.getUniformLocation(prog, n);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noisePixels(256));
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, TILE_W, TILE_H, LAYERS);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
      if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, this.low ? 4 : 8);
      gl.uniform1i(this.loc.uTex, 0);
      gl.uniform1i(this.loc.uNoise, 1);

      this.resize();
      this.wake();
    };
    ready();
  }

  private atlas = '';

  /** Uploads the project tiles one per frame, then fades them in over the gas. */
  async load(url: string) {
    this.atlas = url;
    const { life } = this;
    const bmp = await createImageBitmap(await download(url));
    const until = (ok: () => boolean) =>
      new Promise<void>(res => {
        const tick = () => (ok() || this.disposed ? res() : requestAnimationFrame(tick));
        tick();
      });
    await until(() => !!this.prog);
    const { gl } = this;
    const c = document.createElement('canvas');
    c.width = TILE_W;
    c.height = TILE_H;
    const x = c.getContext('2d')!;
    const sw = bmp.width / ATLAS_COLS;
    const sh = bmp.height / (LAYERS / ATLAS_COLS);
    for (let i = 0; i < LAYERS; i++) {
      if (this.disposed || life !== this.life) return;
      x.drawImage(bmp, (i % ATLAS_COLS) * sw, Math.floor(i / ATLAS_COLS) * sh, sw, sh, 0, 0, TILE_W, TILE_H);
      gl.activeTexture(gl.TEXTURE0);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, TILE_W, TILE_H, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
      if (!this.still) await new Promise(r => requestAnimationFrame(r));
    }
    bmp.close();
    if (this.disposed || life !== this.life) return;
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.hasTiles = true;
    this.wake();
  }

  resize = () => {
    // A resized canvas is empty until the next draw. Fill it now, or the page would blink black.
    if (this.fit() && this.prog && this.active) this.draw();
    this.wake();
  };

  /** Matches the canvas to its box and to the resolution this GPU can afford. True when it had to change. */
  private fit() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return false;
    const budget = this.low ? 0.85e6 : 2.3e6;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const s = Math.min(dpr, Math.sqrt(budget / (w * h))) * this.scale;
    const W = Math.round(w * s);
    const H = Math.round(h * s);
    if (this.canvas.width === W && this.canvas.height === H) return false;
    this.canvas.width = W;
    this.canvas.height = H;
    this.gl.viewport(0, 0, W, H);
    return true;
  }

  /** `ease` is how eagerly the camera follows: ~9 for scroll, ~2.4 for a flight between pages. */
  setView(v: Partial<View>, ease = 9) {
    Object.assign(this.goal, v);
    this.ease = ease;
    if (this.still || this.covered || ease === Infinity) Object.assign(this.cur, this.goal);
    this.wake();
  }

  setActive(on: boolean) {
    this.active = on;
    this.wake();
  }

  point(x: number, y: number) {
    this.mouse.tx = x;
    this.mouse.ty = y;
  }

  /** Pushes the disc around; velocity decays like real momentum. */
  push(dx: number) {
    this.spinVel = clamp(this.spinVel + dx, -2.4, 2.4);
  }

  highlight(hit: Hit | null) {
    this.hot.on = !!hit;
    if (hit) {
      this.hot.ring = hit.ring;
      this.hot.layer = hit.layer;
    }
  }

  private wake() {
    if (this.raf || this.disposed || !this.prog) return;
    if (this.still) {
      this.lit = 1;
      this.tilesReady = this.hasTiles ? 1 : 0;
      this.draw();
      this.show();
      return;
    }
    if (!this.active) return;
    if (this.covered) {
      // One frame lets the driver warm up while the pictures are still on their way.
      if (!this.warm) this.draw();
      this.warm = true;
      return;
    }
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  /** The poster is still in front: nobody sees the canvas, so the clock and the camera wait. */
  private get covered() {
    return this.instant && !this.hasTiles;
  }

  /** True while the GPU has enough to do: one more frame would only put the picture further behind the finger. */
  private behind(now: number) {
    const { gl, queue } = this;
    while (queue.length && gl.getSyncParameter(queue[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(queue.shift()!);
    if (queue.length < AHEAD) return false;
    if (now - this.drawn < 4000) return true;
    this.mute = true;
    queue.length = 0;
    return false;
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.active || this.disposed || !this.prog) return;
    this.raf = requestAnimationFrame(this.frame);
    if (this.behind(now)) return;
    const raw = this.last ? (now - this.last) / 1000 : 1 / 60;
    this.last = this.drawn = now;
    const dt = Math.min(raw, 0.05);
    this.govern(raw);

    // The still picture comes to life gradually, so the change from the poster cannot be seen.
    this.pace = Math.min(1, this.pace + dt / 1.8);
    const flow = dt * this.pace * this.pace * (3 - 2 * this.pace);
    this.time += flow;
    this.spinVel *= Math.exp(-dt * 1.5);
    this.spin[0] = mod(this.spin[0] - flow * 0.042 - dt * this.spinVel, TAU);
    this.spin[1] = mod(this.spin[1] - flow * 0.075 - dt * this.spinVel * 1.35, TAU);

    const k = 1 - Math.exp(-dt * this.ease);
    for (const key of KEYS) this.cur[key] += (this.goal[key] - this.cur[key]) * k;
    const m = 1 - Math.exp(-dt * 3.2);
    this.mouse.x += (this.mouse.tx - this.mouse.x) * m;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * m;
    this.hot.k += ((this.hot.on ? 1 : 0) - this.hot.k) * (1 - Math.exp(-dt * 9));
    this.lit = Math.min(1, this.lit + dt / 1.5);
    if (this.hasTiles) this.tilesReady = this.instant ? 1 : Math.min(1, this.tilesReady + dt / 1.1);

    this.draw();
    const { gl } = this;
    const done = this.mute ? null : gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (done) this.queue.push(done);
    this.show();
  };

  /**
   * A poster is waiting to be replaced: do it only when the picture is complete, and when the GPU has
   * really finished it. A weak phone can spend seconds on the first frame after it was asked for one.
   */
  private show() {
    if (this.shown || this.covered) return;
    this.shown = true;
    const { gl, life } = this;
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const until = performance.now() + 4000;
    const check = () => {
      if (this.disposed || life !== this.life) return;
      if (done && gl.getSyncParameter(done, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() < until) {
        requestAnimationFrame(check);
        return;
      }
      gl.deleteSync(done);
      this.onLit?.();
    };
    requestAnimationFrame(check);
  }

  /** Drops resolution, never frame rate: the picture stays fluid on weak GPUs. */
  private govern(dt: number) {
    const s = this.slow;
    if (!this.shown || s.cuts > 4) return;
    s.dt.push(dt);
    s.sum += dt;
    if (this.queue.length) s.busy++;
    const n = s.dt.length;
    // The first verdict comes early: a weak GPU should not stutter for seconds before it is noticed.
    if (n < (s.judged ? 45 : 14) && (n < 6 || s.sum < 1)) return;
    // The longest frames are the page being busy with something else.
    const even = s.dt.sort((a, b) => a - b).slice(0, Math.floor(n * 0.75));
    const avg = even.reduce((a, b) => a + b, 0) / even.length;
    // An even 30 frames with an idle GPU is a battery saver: fewer pixels would not make it any faster.
    if (avg > 0.045 || (avg > 0.021 && s.busy > n / 2)) {
      s.cuts++;
      this.scale = Math.max(0.35, this.scale * (avg > 0.07 ? 0.5 : avg > 0.04 ? 0.66 : 0.82));
      this.fit();
    }
    s.dt = [];
    s.sum = s.busy = 0;
    s.judged = true;
  }

  private pose() {
    const c = this.cur;
    const el = clamp(c.el + this.mouse.y * 3.2, 1.5, 89) * RAD;
    const roll = (c.roll + this.mouse.x * 2.4) * RAD;
    return { el, roll, ox: c.ox - this.mouse.x * 0.012, oy: c.oy + this.mouse.y * 0.01 };
  }

  private draw() {
    const { gl, loc, cur } = this;
    const { el, roll, ox, oy } = this.pose();
    const l = this.lit;
    const glow = l * l * (3 - 2 * l);
    const t = this.tilesReady;
    gl.uniform2f(loc.uRes, this.canvas.width, this.canvas.height);
    gl.uniform2f(loc.uOff, ox, oy);
    gl.uniform2f(loc.uEl, Math.sin(el), Math.cos(el));
    gl.uniform2f(loc.uRoll, Math.sin(roll), Math.cos(roll));
    gl.uniform1f(loc.uDist, cur.dist * (1 + (1 - glow) * 0.22));
    gl.uniform1f(loc.uFov, cur.fov);
    gl.uniform1f(loc.uTime, this.time);
    gl.uniform1f(loc.uTiles, cur.tiles * t * t * (3 - 2 * t));
    gl.uniform1f(loc.uGas, cur.gas * glow);
    gl.uniform1f(loc.uExp, cur.exp * (1 + Math.sin(glow * Math.PI) * 0.9));
    gl.uniform2f(loc.uSpin, this.spin[0], this.spin[1]);
    gl.uniform3f(loc.uHot, this.hot.ring, this.hot.layer, this.hot.k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /**
   * Which project is under the pointer? Bends the same light ray the shader does,
   * so tiles stay clickable where they are seen, not where they "really" are.
   */
  pick(clientX: number, clientY: number): Hit | null {
    if (this.tilesReady < 0.5 || this.cur.tiles < 0.5) return null;
    const box = this.canvas.getBoundingClientRect();
    const { el, roll, ox, oy } = this.pose();
    const x0 = (clientX - box.left - box.width / 2) / box.height - ox;
    const y0 = (box.height / 2 - (clientY - box.top)) / box.height - oy;
    const x = Math.cos(roll) * x0 + Math.sin(roll) * y0;
    const y = -Math.sin(roll) * x0 + Math.cos(roll) * y0;
    const s = Math.sin(el);
    const c = Math.cos(el);
    const f = this.cur.fov;
    const len = Math.hypot(x, y, f);
    const d = [x / len, (c * y - s * f) / len, (-s * y - c * f) / len];
    const ca = d[1] * s + d[2] * c;
    const w = [d[0], d[1] - ca * s, d[2] - ca * c];
    const sa = Math.max(Math.hypot(w[0], w[1], w[2]), 1e-6);
    const e2 = w.map(v => v / sa);

    let u = 1 / this.cur.dist;
    let du = ((-u * ca) / sa) * Math.sqrt(1 - u);
    let cross = Math.atan2(s, -e2[1]);
    if (cross < 0) cross += Math.PI;
    let phi = 0;
    for (let i = 0; i < 160; i++) {
      const h = clamp((0.12 * (u + 0.03)) / Math.max(Math.abs(du), 1e-4), 0.004, 0.08);
      const k0 = 1.5 * u * u - u;
      const un = u + du * h + 0.5 * k0 * h * h;
      const dn = du + 0.5 * (k0 + 1.5 * un * un - un) * h;
      if (cross <= phi + h) {
        const uu = u + (un - u) * clamp((cross - phi) / h, 0, 1);
        if (uu > 0.045 && uu < 1) {
          const r = 1 / uu;
          const ring = RINGS.findIndex(q => r > q.inner && r < q.outer);
          if (ring >= 0) {
            const px = r * Math.sin(cross) * e2[0];
            const pz = r * (Math.cos(cross) * c + Math.sin(cross) * e2[2]);
            const a = ((Math.atan2(pz, px) + this.spin[ring]) / TAU) * LAYERS;
            const id = mod(Math.floor(a), LAYERS);
            return { ring, layer: (id * 3 + ring * 4) % LAYERS };
          }
        }
        cross += Math.PI;
      }
      phi += h;
      u = un;
      du = dn;
      if (u <= 0 || u >= 1) return null;
    }
    return null;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onRestored);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
