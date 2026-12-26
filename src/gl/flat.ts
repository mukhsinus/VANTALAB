const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

/** A canvas painted by one fragment shader. The light sheet and the night sky are such pictures. */
export class Flat {
  protected gl: WebGL2RenderingContext;
  protected at: Record<string, WebGLUniformLocation | null> = {};
  protected dpr = 1;
  /** There is something to draw with. Before the shader is built and while the GPU is away there is not. */
  alive = false;
  /** Says when it can draw, and when it cannot any more: phones take the GPU away from a page in the background. */
  onChange: (alive: boolean) => void = () => undefined;

  constructor(
    protected canvas: HTMLCanvasElement,
    private frag: string,
    private names: string[],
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
    canvas.addEventListener('webglcontextlost', this.lost);
    canvas.addEventListener('webglcontextrestored', this.build);
    this.build();
  }

  /** Compiles off the main thread where the driver allows it: the page is never held up by it. */
  private build = () => {
    const { gl } = this;
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const prog = gl.createProgram()!;
    const shaders = (
      [
        [gl.VERTEX_SHADER, VERT],
        [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\n${this.frag}`],
      ] as const
    ).map(([type, src]) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    });
    gl.linkProgram(prog);
    const look = () => {
      if (gl.isContextLost()) return;
      if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) return void setTimeout(look, 40);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('shader:', shaders.map(s => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(prog));
        return;
      }
      gl.useProgram(prog);
      for (const n of this.names) this.at[n] = gl.getUniformLocation(prog, n);
      gl.bindVertexArray(gl.createVertexArray());
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      this.alive = true;
      this.onChange(true);
    };
    // Even the first question may wait for the compiler, so it is not asked in the same breath.
    setTimeout(look, par ? 40 : 0);
  };

  private lost = (e: Event) => {
    // Without this the browser would never give it back.
    e.preventDefault();
    this.alive = false;
    this.onChange(false);
  };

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
    this.alive = false;
    this.canvas.removeEventListener('webglcontextlost', this.lost);
    this.canvas.removeEventListener('webglcontextrestored', this.build);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
