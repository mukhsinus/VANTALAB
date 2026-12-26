/** How many past positions of the hole the sheet remembers, and how far apart they are in seconds. */
export const PAST = 14;
export const STEP = 0.022;

const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTop;
uniform vec3 uPast[${PAST}];
uniform float uMass;
uniform vec3 uPoint;
uniform vec4 uWave[4];
uniform vec4 uEdge;
out vec4 color;

// Where the hole was some time ago: x, y, radius.
vec3 was(float age) {
  float f = min(age / ${STEP.toFixed(3)}, ${(PAST - 1.001).toFixed(3)});
  int i = int(f);
  return mix(uPast[i], uPast[i + 1], f - float(i));
}
// Two shapes that join like water.
float melt(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr + vec2(0., uTop);

  // News about the hole crosses the sheet at a finite speed, so the dent trails behind it.
  vec3 c = uPast[0];
  float d = distance(p, c.xy);
  for (int i = 0; i < 3; i++) { c = was(d / 1300.); d = distance(p, c.xy); }
  float M = max(uMass, .01);
  vec2 e = (p - c.xy) / max(d, .001);
  float far = smoothstep(9.5 * M, 1.5 * M, d) * step(1., M);
  vec2 g = e * pow(M / (d + M * .55), 1.35) * .9 * far;
  float phi = log(d / M + .06);

  // The pointer is a second, soft mass. It has no lines of its own, only bends those of the hole.
  vec2 q = p - uPoint.xy;
  float dq2 = dot(q, q);
  float near = uPoint.z * smoothstep(300., 30., sqrt(dq2));
  g += q / (dq2 + 9000.) * 40. * near;
  phi -= near * .3 / (1. + dq2 / 9000.);

  float lines = far * .95;
  for (int i = 0; i < 4; i++) {
    vec4 w = uWave[i];
    if (w.w <= 0.) continue;
    vec2 v = p - w.xy;
    float dw = length(v);
    float u = dw - w.z * 820.;
    float a = w.w * exp(-u * u / 4200.) * exp(-w.z * 2.1);
    g += v / max(dw, 1.) * a * sin(u * .05) * .42;
    phi += a * cos(u * .05) * .22;
  }

  // Light comes from above, a little from the left.
  float lit = -dot(g, vec2(-.46, -.89)) / sqrt(1. + dot(g, g));
  float shade = max(-lit, 0.) * .36 + exp(-max(d - c.z, 0.) / (M * .55)) * .1 * far;
  float shine = max(lit, 0.) * 1.15;
  float x = phi * 3.3;
  float line = 1. - smoothstep(.35, 1.25, abs(fract(x - .5) - .5) / max(fwidth(x), 1e-4));
  shade += line * .17 * lines * lines;

  // The hole itself. In flight it stretches into a drop.
  float hole = 1e5;
  vec3 h0 = uPast[0];
  for (int i = 1; i < 8; i++) {
    vec3 h1 = was(float(i) * .019);
    h1.z *= max(.08, 1. - distance(h1.xy, uPast[0].xy) / (h1.z * 6. + 30.));
    vec2 ba = h1.xy - h0.xy;
    vec2 pa = p - h0.xy;
    float t = clamp(dot(pa, ba) / max(dot(ba, ba), .0001), 0., 1.);
    hole = min(hole, length(pa - ba * t) - mix(h0.z, h1.z, t));
    h0 = h1;
  }
  // The light half has dark space above and below: near its edge the drop joins it like water.
  if (uEdge.x > 0.) {
    float s = (p.x / uEdge.x - .5) * 2.;
    float cs = sqrt(max(1. - s * s, 0.));
    float bend = uEdge.w * (1. - cs);
    float slope = uEdge.w * s / max(cs, .15) / (uEdge.x * .5);
    float edge = min(p.y - uEdge.y - bend, uEdge.z - bend - p.y) / sqrt(1. + slope * slope);
    if (edge > 0. && hole > 0.) hole = min(hole, melt(hole, edge, 54.) + smoothstep(44., 120., hole) * 99.);
    // On the dark side there is no sheet, only the drop itself against the light of the dawn.
    float here = smoothstep(-1., 1., edge);
    shine *= here;
    shade *= mix(far * step(1., uPast[0].z) * .7, 1., here);
  }
  float inside = clamp(.5 - hole * uDpr, 0., 1.);
  float ring = exp(-pow((hole - 1.1) / .85, 2.)) * smoothstep(-.2, .9, dot(e, vec2(.46, .89)));

  shine = max(shine, ring * .95);
  float n = (noise(gl_FragCoord.xy) - .5) / 255.;
  float white = clamp(shine + n, 0., 1.);
  float black = clamp(shade + n, 0., 1.);
  // Shade over shine over the page, then the hole over everything.
  float a = black + white * (1. - black);
  float w = white * (1. - black);
  a = mix(a, 1., inside);
  w *= 1. - inside;
  color = vec4(vec3(w), a);
}`;

export interface Wave {
  x: number;
  y: number;
  age: number;
  power: number;
}

export interface SheetState {
  /** Position of the canvas from the top of the light half, in CSS pixels. All other coordinates are from there too. */
  top: number;
  past: Float32Array;
  mass: number;
  point: { x: number; y: number; k: number };
  waves: Wave[];
  /** Width of the light half, where it begins and ends, and the height of its arcs. Width 0 means there is no edge to join. */
  edge: [w: number, top: number, bottom: number, arc: number];
  /** What part of the canvas can have changed: x, y, width, height. */
  box: [number, number, number, number] | null;
}

/** The light half of the page as an elastic sheet: it sags under a small black hole and under the pointer. */
export class Sheet {
  private gl: WebGL2RenderingContext;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private dpr = 1;
  private waves = new Float32Array(16);

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) throw new Error('no webgl2');
    this.gl = gl;
    const prog = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      if (import.meta.env.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('sheet: ' + gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    for (const n of ['uRes', 'uDpr', 'uTop', 'uPast', 'uMass', 'uPoint', 'uWave', 'uEdge'])
      this.at[n] = gl.getUniformLocation(prog, n);
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.SCISSOR_TEST);
  }

  resize(w: number, h: number, dpr: number) {
    const W = Math.round(w * dpr);
    const H = Math.round(h * dpr);
    this.dpr = dpr;
    if (this.canvas.width === W && this.canvas.height === H) return;
    this.canvas.width = W;
    this.canvas.height = H;
    this.gl.viewport(0, 0, W, H);
  }

  draw(s: SheetState) {
    const { gl, at, dpr } = this;
    const { width: W, height: H } = this.canvas;
    gl.scissor(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (s.box) {
      const [x, y, w, h] = s.box;
      const x0 = Math.max(0, Math.floor(x * dpr));
      const y0 = Math.max(0, Math.floor((y - s.top) * dpr));
      const x1 = Math.min(W, Math.ceil((x + w) * dpr));
      const y1 = Math.min(H, Math.ceil((y - s.top + h) * dpr));
      if (x1 <= x0 || y1 <= y0) return;
      gl.scissor(x0, H - y1, x1 - x0, y1 - y0);
    }
    gl.uniform2f(at.uRes, W, H);
    gl.uniform1f(at.uDpr, dpr);
    gl.uniform1f(at.uTop, s.top);
    gl.uniform3fv(at.uPast, s.past);
    gl.uniform1f(at.uMass, s.mass);
    gl.uniform3f(at.uPoint, s.point.x, s.point.y, s.point.k);
    this.waves.fill(0);
    s.waves.slice(0, 4).forEach((w, i) => this.waves.set([w.x, w.y, w.age, w.power], i * 4));
    gl.uniform4fv(at.uWave, this.waves);
    gl.uniform4f(at.uEdge, ...s.edge);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
