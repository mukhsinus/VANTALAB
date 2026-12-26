const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

/** A canvas painted by one fragment shader. The light sheet and the night sky are such pictures. */
export class Flat {
  protected gl: WebGL2RenderingContext;
  protected at: Record<string, WebGLUniformLocation | null> = {};
  protected dpr = 1;

  constructor(
    protected canvas: HTMLCanvasElement,
    frag: string,
    names: string[],
    alpha: boolean,
  ) {
    const gl = canvas.getContext('webgl2', {
      alpha,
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
      [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\n${frag}`],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      if (import.meta.env.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`shader: ${gl.getProgramInfoLog(prog)}`);
    gl.useProgram(prog);
    for (const n of names) this.at[n] = gl.getUniformLocation(prog, n);
    gl.bindVertexArray(gl.createVertexArray());
  }

  resize(w: number, h: number, dpr: number) {
    const [W, H] = [Math.round(w * dpr), Math.round(h * dpr)];
    this.dpr = dpr;
    if (this.canvas.width === W && this.canvas.height === H) return;
    this.canvas.width = W;
    this.canvas.height = H;
    this.gl.viewport(0, 0, W, H);
  }

  protected paint() {
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
