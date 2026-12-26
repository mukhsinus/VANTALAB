import type { Point } from './horizon';
import { clamp, lerp } from '@/lib/motion';
import { Flat } from './flat';

/** Points of the burning tail, the head is the last one. */
const TAIL = 14;

const FRAG = `
uniform vec2 uRes;
uniform float uDpr;
uniform vec2 uPole;
uniform float uTurn;
uniform float uTrace;
uniform float uDawn;
uniform vec3 uLamp;
uniform vec3 uTail[${TAIL}];
uniform float uFall;
out vec4 color;

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
vec3 tint(float h) { return h < .4 ? mix(vec3(.62, .77, 1.), vec3(.86, .92, 1.), h * 2.5) : h < .75 ? vec3(1.) : mix(vec3(1., .9, .82), vec3(1., .7, .56), (h - .75) * 4.); }

const float TAU = 6.2831853;
// Stars live on rings around the pole. Every ring is cut into sectors longer than the longest trace,
// so a pixel has to ask only its own sector and the next one.
vec3 rings(float d, float a, float gap, float many, float wide, float seed) {
  float ring = floor(d / gap);
  float parts = 9.;
  float sector = TAU / parts;
  vec3 sum = vec3(0.);
  float j = floor(a / sector);
  for (int k = 0; k < 2; k++) {
    float n = mod(j + float(k), parts);
    vec2 id = vec2(ring + seed, n * 7.3 + seed);
    if (hash(id) > clamp(d / many, .06, 1.)) continue;
    float h1 = hash(id + 11.7);
    float r = (ring + .3 + .4 * hash(id + 3.1)) * gap;
    float head = (j + float(k) + hash(id + 5.9)) * sector;
    float ahead = (head - a) * d;
    float len = uTrace * d;
    float w = wide * (.45 + .75 * h1);
    // Most of a ring is empty sky between two traces.
    float off = abs(d - r) / w;
    if (off > 2.6) continue;
    float across = exp(-off * off);
    float light = .16 + .84 * pow(hash(id + 8.3), 3.5);
    float along = ahead > 0. && ahead < len ? pow(1. - ahead / len, 1.25) : 0.;
    float dot1 = exp(-ahead * ahead / (w * w * 1.6));
    sum += tint(hash(id + 1.3)) * light * across * max(along * .85, dot1 * 1.15);
  }
  return sum;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 size = uRes / uDpr;
  vec2 q = p - uPole;
  float d = length(q);
  // Counterclockwise, as the northern sky goes.
  float a = mod(atan(q.y, -q.x) - uTurn, TAU);

  vec3 c = rings(d, a, 3.4, 1500., .85, 0.) * .95 + rings(d, a, 13., 1700., 1.25, 90.) * 1.25;

  // The Milky Way turns with the stars and is smeared by the same long exposure.
  vec2 m = d * vec2(cos(a), sin(a));
  float band = dot(m, normalize(vec2(.55, .83))) - 120.;
  if (abs(band) < 520.) {
    float dust = soft(m * .0052) * .6 + soft(m * .013 + 7.) * .4;
    c += vec3(.16, .2, .36) * exp(-band * band / (2. * 190. * 190.)) * (.25 + 1.1 * dust * dust) * .62;
  }

  c *= 1. - .85 * uDawn;
  float low = smoothstep(.25, 1.08, p.y / size.y);
  c += mix(vec3(.02, .034, .09), vec3(.2, .3, .68), uDawn) * low * low * .8;
  float sun = length((p - vec2(size.x * .5, size.y * 1.12)) / vec2(size.x * .52, size.y * .5));
  c += (vec3(1., .5, .4) * .42 * exp(-sun * sun * 2.4) + vec3(.5, .62, 1.) * .3 * exp(-sun * sun * .9)) * uDawn;

  // The screen of the phone lights up the air around it.
  float l = length((p - uLamp.xy) / vec2(1., 1.25));
  c += vec3(.33, .47, 1.) * uLamp.z * (.5 * exp(-l * l / 42000.) + .3 * exp(-l / 330.));

  if (uFall > 0.) {
    vec2 tip = uTail[${TAIL - 1}].xy;
    for (int i = 1; i < ${TAIL}; i++) {
      vec2 pa = p - uTail[i - 1].xy, ba = uTail[i].xy - uTail[i - 1].xy;
      float t = clamp(dot(pa, ba) / max(dot(ba, ba), .001), 0., 1.);
      float away = length(pa - ba * t);
      float f = (float(i - 1) + t) / ${(TAIL - 1).toFixed(1)};
      float w = .35 + 1.7 * f * f;
      vec3 hot = mix(vec3(1., .36, .26), vec3(1., .95, .9), f * f);
      c = max(c, hot * exp(-away * away / (w * w)) * pow(f, 1.4) * uFall);
      c += hot * exp(-away / (3. + 9. * f)) * f * f * .045 * uFall;
    }
    float g = distance(p, tip);
    c += (vec3(1., .92, .86) * exp(-g * g / 22.) * 1.6 + vec3(1., .66, .52) * exp(-g / 17.) * .55) * uFall;
  }

  // It comes out of the black page above without an edge.
  c *= smoothstep(-20., 190., p.y);
  c = 1. - exp(-c * 1.35);
  c += (hash(gl_FragCoord.xy) - .5) / 200.;
  color = vec4(c, 1.);
}`;

export interface SkyState {
  /** Where the pole star is: everything turns around it. */
  pole: Point;
  /** How far the sky has turned and how long the traces of the stars are, in radians. */
  turn: number;
  trace: number;
  dawn: number;
  /** The phone and how brightly its screen shines. */
  lamp: Point & { k: number };
  /** A request on its way down: from, to and how much of the way is behind, 0..1. */
  fall: { from: Point; to: Point; t: number } | null;
}

/** A long exposure of the night sky: the longer the night, the longer the traces of the stars around the pole. */
export class Sky extends Flat {
  private tail = new Float32Array(TAIL * 3);

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, FRAG, ['uRes', 'uDpr', 'uPole', 'uTurn', 'uTrace', 'uDawn', 'uLamp', 'uTail', 'uFall'], false);
  }

  draw({ pole, turn, trace, dawn, lamp, fall }: SkyState) {
    if (!this.alive) return;
    const { gl, at } = this;
    gl.uniform2f(at.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(at.uDpr, this.dpr);
    gl.uniform2f(at.uPole, pole.x, pole.y);
    gl.uniform1f(at.uTurn, turn);
    gl.uniform1f(at.uTrace, trace);
    gl.uniform1f(at.uDawn, dawn);
    gl.uniform3f(at.uLamp, lamp.x, lamp.y, lamp.k);
    gl.uniform1f(at.uFall, fall ? Math.min(1, fall.t * 9) : 0);
    if (fall) {
      const { from, to, t } = fall;
      // Leaves its circle almost level, then falls faster and faster.
      const mid = { x: lerp(from.x, to.x, 0.5), y: Math.min(from.y, to.y) - Math.abs(to.x - from.x) * 0.12 };
      for (let i = 0; i < TAIL; i++) {
        const e = clamp(t - 0.42 * (1 - i / (TAIL - 1))) ** 1.8;
        const [a, b, c] = [(1 - e) ** 2, 2 * e * (1 - e), e * e];
        this.tail.set([from.x * a + mid.x * b + to.x * c, from.y * a + mid.y * b + to.y * c, 0], i * 3);
      }
      gl.uniform3fv(at.uTail, this.tail);
    }
    this.paint();
  }
}
