/**
 * Real-time Schwarzschild black hole. Units: r_s = 1.
 *
 * Light paths around a non-rotating black hole stay in one plane, so a pixel
 * does not need a 3D ray march: it integrates a single scalar u(φ) = 1/r with
 * u'' = 1.5u² − u, and the crossings with the disc plane happen at known φ.
 * That is what makes a full-screen, per-pixel black hole affordable on a phone.
 *
 * The accretion disc is two rings of tiles. Each tile is one studio project, and one place belongs to the visitor.
 *
 * The camera can also let go and fall. A falling observer sees the same rays under other angles, so only the
 * first step changes: with a local speed v and k = sqrt(1-u)/sqrt(1-v²) the slope is du = -u(cosθ + v)k / sinθ.
 * In free fall v = sqrt(u) and k = 1, which stays finite at the horizon and works inside it.
 */
export const LAYERS = 10;
/** The texture after the projects: the visitor's own tile. */
export const OWN = LAYERS;
export const RINGS = [
  { inner: 4.5, outer: 6.78 },
  { inner: 2.86, outer: 4.3 },
] as const;

export const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

export const frag = (tier: 'high' | 'low') => `#version 300 es
precision highp float;
precision highp sampler2DArray;
${tier === 'high' ? '#define HIGH' : ''}
#define STEPS ${tier === 'high' ? 92 : 60}
#define HMIN ${tier === 'high' ? '.012' : '.018'}
#define HMAX ${tier === 'high' ? '.13' : '.17'}

uniform vec2 uRes, uOff;
uniform vec2 uEl;        // sin, cos of the camera elevation (CPU side: GPU trig is too coarse here)
uniform vec2 uRoll;      // sin, cos
uniform float uDist, uFov, uTime, uTiles, uGas, uExp;
uniform vec2 uFall;      // local speed of the falling camera, k
uniform vec2 uLook;      // sin, cos of how far the camera looks away from the hole
uniform vec2 uSpin;      // rotation of the outer and inner ring
uniform vec3 uHot;       // hovered tile: ring, layer, amount
uniform vec4 uOwn;       // the visitor's tile: ring, place, how far it has opened, flash
uniform int uOnly;       // projects that stay lit while the others are dimmed, one bit each
uniform float uDim;
uniform sampler2DArray uTex;
uniform sampler2D uNoise;
out vec4 o;

const float PI = 3.14159265;
const float TAU = 6.2831853;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

vec4 tiles(float r, float psi, float ring, float r0, float r1, float dr, float dpsi){
  float N = ${LAYERS}.;
  float a = (psi + (ring < .5 ? uSpin.x : uSpin.y)) / TAU * N;
  float id = mod(floor(a), N);
  vec2 t = vec2((fract(a) - .03) / .94, (r - r0) / (r1 - r0));
  vec2 g = max(vec2(dpsi / TAU * N / .94, dr / (r1 - r0)), vec2(1e-4));
  vec2 q = abs(t - .5) * vec2(1.6, 1.) - vec2(.8, .5) + .05;
  float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .05;
  float fw = max(g.x * 1.6, g.y);
  float m = smoothstep(fw, -fw * .35, sd);
  if (m <= 0.) return vec4(0.);
  float layer = mod(id * 3. + ring * 4., N);
  // The visitor's tile opens from its middle over the project that was there.
  float own = abs(uOwn.x - ring) + abs(uOwn.y - id) < .5 ? 1. : 0.;
  float open = uOwn.z * .97 - length((t - .5) * vec2(1.6, 1.));
  if (own * open > 0.) layer = N;
  vec4 k = textureGrad(uTex, vec3(clamp(t.x, 0., 1.), 1. - clamp(t.y, 0., 1.), layer), vec2(g.x, 0.), vec2(0., g.y));
  vec3 c = k.rgb * k.rgb;
  float hot = uHot.z * (1. - step(.5, abs(uHot.x - ring))) * (1. - step(.5, abs(uHot.y - layer)));
  c = mix(c * mix(1., .55, uHot.z), c * 1.35 + .02, hot);
  c *= mix(1., .13, uDim * float(1 - ((uOnly >> int(layer + .5)) & 1)));
  float rim = smoothstep(-.022 - fw, -.004, sd);
  c += rim * (.10 + hot * .9);
  own *= step(1e-3, uOwn.z);
  c += own * (rim * (.35 + 2.4 * uOwn.w) + uOwn.w * .5 + step(uOwn.z, .999) * exp(-abs(open) * 34.) * 1.6);
  return vec4(c, m * max(k.a, own * max(rim, uOwn.w)));
}

// two phase-shifted copies of the flow, cross-faded, so shear never winds up
vec3 flow(float r, float psi, float lod){
  float w = 1. / pow(r, 1.5);
  float ph = uTime / 26.; float fa = fract(ph), fb = fract(ph + .5);
  vec3 na = textureLod(uNoise, vec2((psi + w * fa * 24.) / TAU, r * .21 + floor(ph) * .37), lod).rgb;
  vec3 nb = textureLod(uNoise, vec2((psi + w * fb * 24.) / TAU, r * .21 + floor(ph + .5) * .37 + .19), lod).rgb;
  return mix(nb, na, 1. - abs(fa * 2. - 1.));
}

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / uRes.y - uOff;
  uv = vec2(uRoll.y * uv.x + uRoll.x * uv.y, -uRoll.x * uv.x + uRoll.y * uv.y);
  vec3 e1 = vec3(0., uEl.x, uEl.y);
  vec3 C = uDist * e1;
  vec3 up = vec3(0., uEl.y, -uEl.x);
  vec3 d = normalize((up * uLook.x - e1 * uLook.y) * uFov + vec3(uv.x, 0., 0.) + (up * uLook.y + e1 * uLook.x) * uv.y);
  float ca = dot(d, e1);
  vec3 w2 = d - ca * e1;
  float sa = max(length(w2), 1e-5);
  vec3 e2 = w2 / sa;

  float u = 1. / uDist, du = -u * (ca + uFall.x) * uFall.y / sa;
  float E = 1. + uFall.x * ca;   // energy at infinity of the light coming from this direction
  float a = e1.y, b = e2.y;
  float ph = atan(a, -b); if (ph < 0.) ph += PI;

  float phi = 0., T = 1.;
  // Signed distance of this ray from the edge of the shadow, in impact parameters. Exact, so whatever is
  // drawn from it is smooth at any zoom. The closer to the edge, the more r changes from pixel to pixel.
  float ek = max(E * uFall.y, 1e-3);
  float edge = uDist * sa / ek - 2.598;
  float pxb = uDist * abs(ca + uFall.x) / (uRes.y * uFov * max(E * ek, 1e-3));
  float q = E * uFall.y * u / sa;
  // Every b belongs to two directions, inwards and outwards, and only one of them is the edge of the shadow.
  // Folding the other branch over keeps the measure growing all the way round.
  bool near = u > .6667;
  if (near) {
    // Closer than the photon sphere the shadow covers more than half of the sky and its edge is behind the camera.
    // There 1/b is the even measure: it runs smoothly through zero where b itself becomes infinite.
    edge = (du > 0. ? 2. * u * sqrt(max(1. - u, 0.)) - q : q) * 6.75 - 2.598;
    pxb = uFall.y * u * abs(ca + uFall.x) / (sa * sa) * 6.75 / (uRes.y * uFov);
  } else if (du < 0.) edge = 2. * uDist / sqrt(1. - u) - 5.196 - edge;
  // Deep inside the slope is a tiny difference of huge numbers, so there it is taken from 1/b², not summed up.
  float B = q * q;
  bool deep = u > 1.;
  float J = 0.;            // how fast rays spread: gives the size of a pixel on the disc
  // Below the horizon part of the sky is light that never left: black. From the photon sphere down
  // the edge alone tells what is shadow, so those pixels cost nothing.
  bool hole = E <= 0. || (near && edge < 0.);
  int nc = 0;              // how many times this ray has met the disc plane
  vec3 col = vec3(0.);
  float haze = 0.;

  if (!hole) for (int i = 0; i < STEPS; i++) {
    float H = clamp(.22 * (u + .03) / max(abs(du), 1e-4), HMIN, HMAX);
    float k0 = 1.5 * u * u - u;
    float um = u + du * H + .5 * k0 * H * H;
    float dum = du + .5 * (k0 + 1.5 * um * um - um) * H;

    if (ph <= phi + H) {
      float s = clamp((ph - phi) / H, 0., 1.), s2 = s * s, s3 = s2 * s;
      float uu = (2.*s3 - 3.*s2 + 1.) * u + (s3 - 2.*s2 + s) * H * du + (3.*s2 - 2.*s3) * um + (s3 - s2) * H * dum;
      if (uu > .045 && uu < 1. && nc < 2) {
        float r = 1. / uu;
        vec3 p = r * (cos(ph) * e1 + sin(ph) * e2);
        float psi = atan(p.z, p.x);
        vec3 L = normalize(C - p);
        float beta = .60 / sqrt(max(r - .6, .6));
        float dop = 1. / (1. - beta * dot(vec3(p.z, 0., -p.x) / r, L));
        float bm = pow(dop, 2.1);
        float ds = smoothstep(.72, 1.38, dop);
        float px = 1.25 / (uRes.y * uFov) * length(C - p);
        // The second image is squeezed several times over; seen from above it is a hairline, so tiles fade out of it.
        float dr = px / max(abs(L.y), .1), dps = px / r;
        float thin = 1.;
        if (deep) {
          dr = max(dr, r * r * abs(du) * J * pxb * .148 * q);
          thin = smoothstep(1.6, .5, dr) * smoothstep(.034, .07, uDist);
        } else if (nc == 1) {
          dr = max(dr, pxb * abs(du) * r * r / max(abs(edge), 1e-3) * 1.4);
          // An image thinner than a pixel would break into dots: hand it over to the photon ring below.
          thin = smoothstep(2., .6, dr);
        }

        vec4 k = vec4(0.);
        if (r > 4.4 && r < 6.9) k = tiles(r, psi, 0., ${RINGS[0].inner.toFixed(2)}, ${RINGS[0].outer.toFixed(2)}, dr, dps);
        else if (r > 2.76 && r < 4.4) k = tiles(r, psi, 1., ${RINGS[1].inner.toFixed(2)}, ${RINGS[1].outer.toFixed(2)}, dr, dps);

        if (nc == 1) k = mix(k, vec4(.40, .40, .42, .7 * smoothstep(2.7, 3.6, r) * smoothstep(7.4, 5.6, r)), smoothstep(.4, .8, uEl.x));

        vec3 tint = mix(vec3(1.25, .60, .50), vec3(.83, .94, 1.17), ds);
        vec3 n = flow(r, psi, clamp(log2(max(dr * 54., dps * 41.)), 0., 6.));
        float fil = smoothstep(.30, .82, n.r * .42 + n.g * .36 + n.b * .30);
        float inner = smoothstep(1.7, 2.3, r) * exp(-pow(max(r - 2.3, 0.) * .98, 1.2));
        float outer = smoothstep(2.2, 3., r) * exp(-max(r - 6.4, 0.) * .5) * smoothstep(20., 9., r);
        vec3 gc = vec3(1., .93, .88) * inner * (.22 + 1.75 * fil) * 1.75
                + mix(vec3(.60, .24, .22), vec3(.58, .65, .78), ds) * fil * fil * outer * .34;
        gc *= uGas;

        float al = k.a * uTiles;
        col += T * thin * (k.rgb * al * mix(tint, vec3(1.), .42) * mix(1., bm, .62) + gc * tint * bm * (1. - al * .93));
        T *= 1. - thin * max(al * .985, clamp(inner * fil * uGas * 1.1, 0., .8));
      }
      ph += PI; nc++;
    }
#ifdef HIGH
    float um2 = .5 * (u + um);
    if (um2 > .06) {
      float r = 1. / um2, y = (cos(phi + .5 * H) * a + sin(phi + .5 * H) * b) * r;
      haze += T * exp(-abs(y) * 2.6) * smoothstep(1.5, 2.7, r) * exp(-max(r - 2.6, 0.) * .5) * H * r;
    }
#endif
    phi += H; u = um; du = dum;
    if (deep) {
      if (u > 1.) du = -sqrt(max(B + u * u * (u - 1.), 1e-4));
      J += H / max(du * du, 1e-4);
    }
    if (u <= 0. || T < .02) break;
    if (u >= 1. && du > 0.) { hole = true; break; }
  }

  // Photon ring: light that circled the hole more than once.
  float w = max(pxb * 1.15, .004);
  float ring = 1.1 * exp(-.5 * edge * edge / (w * w)) + .55 * exp(-abs(edge) * (edge < 0. ? 34. : 9.));
  // Near the centre the whole sky is thinner than a pixel. Its light does not disappear, it gathers in this line.
  float all = deep ? smoothstep(.3, .04, uDist) : 0.;
  float glow = edge < 0. ? exp(edge / (pxb * 1.4)) : 0.77 * exp(-edge / (pxb * uRes.y * .016)) + .23 * exp(-edge / (pxb * uRes.y * .075));
  ring += all * (1.4 * exp(-.5 * edge * edge / (w * w)) + .44 * glow);
  if (near) ring *= step(.1, sa);
  col += T * vec3(1., .92, .87) * ring * .6 * uGas;
  if (!hole) {
    col += haze * vec3(1., .87, .82) * .045 * uGas;
    if (T > .02) {
      vec3 dir = cos(phi) * e1 + sin(phi) * e2;
      vec2 g = vec2(atan(dir.x, -dir.z), asin(clamp(dir.y, -1., 1.))) * 38.;
      vec2 fwg = max(fwidth(g), vec2(1e-4));
      vec2 id = floor(g); float h = hash(id + 7.7);
      if (h > .90 && max(fwg.x, fwg.y) < .16) {
        vec2 e = (fract(g) - .5 - (vec2(hash(id + 3.1), hash(id + 9.7)) - .5) * .7) / fwg;
        col += T * vec3(.8, .87, 1.) * exp(-dot(e, e) * .7) * (.05 + .55 * pow(fract(h * 37.), 3.)) * min(uGas, 1.);
      }
    }
  }

  // Light from ahead is squeezed and brightened by the fall, light from behind is stretched and fades.
  if (uFall.x > 0.) {
    float g = 1. / max(E, .4);
    col *= pow(g, 1.6) * mix(vec3(1.), g > 1. ? vec3(.86, .96, 1.16) : vec3(1.16, .9, .8), clamp(abs(log2(g)) * .55, 0., 1.));
  }
  col *= uExp;
  col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14); // filmic
  col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
  float lum = dot(col, vec3(.3, .6, .1));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) / 255. * 3. * smoothstep(.0, .06, lum);
  o = vec4(col, 1.);
}`;
