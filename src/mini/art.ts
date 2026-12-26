import type { TradeId } from './trades';

/**
 * Pictures for the visitor's future site, drawn with a compass and a ruler in a 100 × 100 box.
 * They are plain path strings, so the same drawing goes into the page as SVG and into the disc as a texture.
 */
export type Ink = 'a' | 's' | 'w' | 'n' | 'b';
export interface Shape {
  d: string;
  /** Colour from the palette: accent, soft, second, ink, background. */
  f?: Ink;
  /** Outline instead of a fill, and its width. */
  l?: Ink;
  w?: number;
  /** Turns around the centre when animations are on. */
  spin?: boolean;
}

const c = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const r = (x: number, y: number, w: number, h: number, q = 0) => {
  const k = Math.min(q, w / 2, h / 2);
  return `M${x + k} ${y}h${w - 2 * k}a${k} ${k} 0 0 1 ${k} ${k}v${h - 2 * k}a${k} ${k} 0 0 1 ${-k} ${k}h${2 * k - w}a${k} ${k} 0 0 1 ${-k} ${-k}v${2 * k - h}a${k} ${k} 0 0 1 ${k} ${-k}z`;
};
const n = (v: number) => +v.toFixed(2);
/** Any polygon turned around a point. */
const turn = (pts: [number, number][], deg: number, cx = 50, cy = 50) => {
  const s = Math.sin((deg * Math.PI) / 180);
  const k = Math.cos((deg * Math.PI) / 180);
  return `M${pts.map(([x, y]) => `${n(cx + (x - cx) * k - (y - cy) * s)} ${n(cy + (x - cx) * s + (y - cy) * k)}`).join('L')}z`;
};
/** A petal from the centre outwards. */
const petal = (deg: number, len: number, wide: number, cx = 50, cy = 50) => {
  const a = (deg * Math.PI) / 180;
  const at = (l: number, o: number) =>
    `${n(cx + Math.cos(a) * l - Math.sin(a) * o)} ${n(cy + Math.sin(a) * l + Math.cos(a) * o)}`;
  return `M${at(0, 0)}C${at(len * 0.35, wide)} ${at(len, wide)} ${at(len, 0)}C${at(len, -wide)} ${at(len * 0.35, -wide)} ${at(0, 0)}z`;
};
const around = (count: number, fn: (deg: number, i: number) => Shape): Shape[] =>
  Array.from({ length: count }, (_, i) => fn((360 / count) * i - 90, i));
const bloom = (x: number, y: number, size: number, f: Ink, eye: Ink): Shape[] => [
  {
    d: around(6, deg => ({ d: petal(deg, size, size * 0.52, x, y) }))
      .map(p => p.d)
      .join(''),
    f,
  },
  { d: c(x, y, size * 0.3), f: eye },
];

export const ART: Record<TradeId, Shape[]> = {
  coffee: [
    { d: c(48, 52, 46), f: 's' },
    { d: r(74, 43, 26, 18, 9), f: 'w' },
    { d: c(48, 52, 35), f: 'w' },
    { d: c(48, 52, 28), f: 'a' },
    { d: petal(-90, 30, 13, 48, 70) + petal(-140, 20, 8, 48, 66) + petal(-40, 20, 8, 48, 66), f: 'w', spin: true },
  ],
  food: [
    { d: c(50, 50, 47), f: 'w' },
    { d: c(50, 50, 37), f: 's' },
    { d: 'M24 56a26 26 0 0 1 52 0z', f: 'a', spin: true },
    { d: r(22, 58, 56, 6, 3), f: 'n', spin: true },
    { d: r(25, 66, 50, 10, 5), f: 'a', spin: true },
    { d: c(38, 46, 2) + c(50, 40, 2) + c(62, 46, 2), f: 's', spin: true },
  ],
  sweets: [
    { d: r(6, 86, 88, 7, 3.5), f: 'n' },
    { d: r(14, 58, 72, 28, 7), f: 'a' },
    {
      d: `${r(14, 56, 72, 9, 4.5)}${r(20, 58, 9, 17, 4.5)}${r(38, 58, 9, 12, 4.5)}${r(56, 58, 9, 20, 4.5)}${r(73, 58, 9, 13, 4.5)}`,
      f: 'w',
    },
    { d: r(25, 34, 50, 24, 7), f: 's' },
    { d: `${r(25, 32, 50, 8, 4)}${r(32, 34, 8, 13, 4)}${r(47, 34, 8, 17, 4)}${r(61, 34, 8, 11, 4)}`, f: 'a' },
    { d: r(48.4, 14, 3.2, 18, 1.6), f: 'n' },
    { d: 'M50 2c5 6 5 11 0 13c-5 -2 -5 -7 0 -13z', f: 'a' },
  ],
  clinic: [
    { d: c(50, 50, 48), f: 's' },
    { d: r(36, 14, 28, 72, 9) + r(14, 36, 72, 28, 9), f: 'w' },
    { d: 'M18 50h18l6 -14l12 30l8 -16h20', l: 'a', w: 5 },
  ],
  beauty: [
    ...around(8, (deg, i) => ({ d: petal(deg, 48, 17), f: i % 2 ? ('w' as Ink) : ('a' as Ink), spin: true })),
    { d: c(50, 50, 12), f: 'n' },
    { d: c(50, 50, 5), f: 'w' },
  ],
  furniture: [
    { d: c(60, 40, 38), f: 's' },
    { d: r(24, 24, 52, 48, 16), f: 'a' },
    { d: r(28, 56, 44, 18, 7), f: 'w' },
    { d: r(12, 46, 20, 36, 10) + r(68, 46, 20, 36, 10), f: 'a' },
    { d: r(20, 82, 5, 12, 2) + r(75, 82, 5, 12, 2), f: 'n' },
  ],
  building: [
    { d: c(80, 22, 14), f: 'a' },
    { d: r(8, 40, 26, 54, 3), f: 's' },
    { d: r(36, 12, 30, 82, 3), f: 'w' },
    { d: r(68, 52, 24, 42, 3), f: 'a' },
    {
      d: [18, 30, 42, 54, 66].map(y => r(42, y, 7, 7, 1) + r(53, y, 7, 7, 1)).join('') + r(46, 80, 10, 14, 1),
      f: 'b',
    },
    { d: [48, 60, 72].map(y => r(13, y, 6, 6, 1) + r(23, y, 6, 6, 1)).join(''), f: 'w' },
    { d: [60, 72].map(y => r(73, y, 5, 6, 1) + r(82, y, 5, 6, 1)).join(''), f: 'b' },
  ],
  education: [
    { d: c(52, 40, 36), f: 's' },
    { d: r(10, 78, 74, 14, 4), f: 'n' },
    { d: r(18, 62, 72, 14, 4), f: 'w' },
    { d: r(8, 46, 66, 14, 4), f: 'n' },
    { d: r(16, 82, 40, 3, 1.5) + r(14, 50, 34, 3, 1.5), f: 'a' },
    {
      d: turn(
        [
          [50, 6],
          [55, 6],
          [55, 38],
          [52.5, 45],
          [50, 38],
        ],
        28,
        52,
        30,
      ),
      f: 'w',
    },
    {
      d: turn(
        [
          [50, 38],
          [55, 38],
          [52.5, 45],
        ],
        28,
        52,
        30,
      ),
      f: 'n',
    },
  ],
  travel: [
    { d: c(66, 32, 22), f: 'a' },
    { d: 'M2 88L34 34L66 88z', f: 'w' },
    { d: 'M34 34L43 49L36 54L31 49L25 49z', f: 's' },
    { d: 'M40 88L68 50L98 88z', f: 'n' },
    { d: 'M68 50L76 60L70 64L65 60L60 61z', f: 's' },
    { d: r(2, 88, 96, 5, 2.5), f: 's' },
  ],
  auto: [
    { d: c(50, 50, 48), f: 's' },
    { d: c(50, 50, 36), f: 'w' },
    { d: c(50, 50, 32), f: 'b' },
    {
      d: around(5, deg => ({
        d: turn(
          [
            [46, 20],
            [54, 20],
            [57, 50],
            [43, 50],
          ],
          deg + 90,
        ),
      }))
        .map(p => p.d)
        .join(''),
      f: 'a',
      spin: true,
    },
    { d: c(50, 50, 9), f: 'n' },
    { d: c(50, 50, 4), f: 'b' },
  ],
  fashion: [
    { d: c(50, 54, 44), f: 's' },
    { d: 'M50 23v-5c0 -4 6 -4 6 -9a6 6 0 0 0 -12 0', l: 'n', w: 2.6 },
    { d: 'M50 22L74 34L68 38L50 28L32 38L26 34z', f: 'n' },
    { d: 'M37 34L45 31C47 37 53 37 55 31L63 34L68 47L60 53L78 94H22L40 53L32 47z', f: 'a' },
    { d: r(39.5, 51, 21, 5, 1), f: 'n' },
  ],
  fitness: [
    { d: c(50, 50, 46), f: 's' },
    ...(
      [
        [14, 46.5, 72, 7, 'w'],
        [19, 26, 11, 48, 'n'],
        [32, 33, 8, 34, 'a'],
        [70, 26, 11, 48, 'n'],
        [60, 33, 8, 34, 'a'],
      ] as const
    ).map(([x, y, w, h, f]) => ({
      d: turn(
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        -24,
      ),
      f: f as Ink,
      spin: true,
    })),
  ],
  flowers: [
    { d: 'M50 96C50 74 46 60 34 40M50 96C50 70 58 56 70 34M50 96C50 80 52 72 52 62', l: 's', w: 3 },
    { d: petal(-160, 22, 9, 49, 82) + petal(-28, 22, 9, 51, 80), f: 's' },
    ...bloom(30, 32, 20, 'a', 'w'),
    ...bloom(72, 28, 17, 'w', 'a'),
    ...bloom(53, 58, 15, 'a', 'w'),
  ],
  tech: [
    { d: c(50, 50, 46), f: 's' },
    { d: c(50, 50, 34), l: 'a', w: 2, spin: true },
    { d: r(30, 10, 40, 80, 9), f: 'n' },
    { d: r(33.5, 14, 33, 72, 6), f: 'b' },
    { d: c(50, 42, 12), f: 'a' },
    { d: 'M46.5 36.5L56 42L46.5 47.5z', f: 'b' },
    { d: r(38, 64, 24, 3.4, 1.7) + r(38, 70, 15, 3.4, 1.7), f: 'w' },
  ],
  logistics: [
    { d: c(38, 44, 34), f: 's' },
    { d: r(6, 34, 56, 38, 5), f: 'a' },
    { d: 'M64 46h14a5 5 0 0 1 4 2l11 13a5 5 0 0 1 1 3v8h-30z', f: 'n' },
    { d: 'M69 51h9l7 9h-16z', f: 'w' },
    { d: r(14, 42, 26, 4, 2) + r(14, 50, 16, 4, 2), f: 'b' },
    { d: c(24, 74, 10) + c(78, 74, 10), f: 'n' },
    { d: c(24, 74, 4) + c(78, 74, 4), f: 'w' },
    { d: r(2, 87, 96, 3, 1.5), f: 'w' },
  ],
  law: [
    { d: c(50, 46, 42), f: 's' },
    { d: r(47, 14, 6, 70, 3), f: 'n' },
    { d: r(30, 84, 40, 7, 3.5), f: 'n' },
    {
      d: turn(
        [
          [14, 23],
          [86, 23],
          [86, 28],
          [14, 28],
        ],
        -8,
        50,
        25.5,
      ),
      f: 'n',
    },
    { d: 'M15 31L6 58M15 31L30 58M85 21L72 48M85 21L96 48', l: 'n', w: 1.6 },
    { d: 'M3 58h30a15 15 0 0 1 -30 0z', f: 'a' },
    { d: 'M69 48h30a15 15 0 0 1 -30 0z', f: 'w' },
  ],
  event: [
    { d: 'M34 54C36 70 44 76 48 96M66 48C64 66 54 74 48 96M50 74C50 82 49 88 48 96', l: 'n', w: 1.4 },
    { d: 'M34 8a21 23 0 0 1 0 46a21 23 0 0 1 0 -46z', f: 'a' },
    { d: 'M67 6a19 21 0 0 1 0 42a19 21 0 0 1 0 -42z', f: 'w' },
    { d: 'M51 36a17 19 0 0 1 0 38a17 19 0 0 1 0 -38z', f: 's' },
    {
      d:
        turn(
          [
            [12, 66],
            [18, 66],
            [18, 69],
            [12, 69],
          ],
          30,
          15,
          67,
        ) +
        turn(
          [
            [84, 60],
            [90, 60],
            [90, 63],
            [84, 63],
          ],
          -40,
          87,
          61,
        ) +
        c(80, 78, 2.4) +
        c(22, 82, 2),
      f: 'a',
      spin: true,
    },
  ],
  agro: [
    { d: c(70, 28, 19), f: 'w' },
    { d: 'M50 84C50 62 50 56 50 40', l: 'n', w: 4 },
    { d: 'M50 58C30 60 16 48 14 28C36 28 50 38 50 58z', f: 'a' },
    { d: 'M50 48C52 30 64 20 84 22C84 42 70 50 50 48z', f: 'a' },
    { d: r(6, 82, 88, 5, 2.5) + r(14, 90, 72, 5, 2.5), f: 'n' },
  ],
  any: [
    { d: 'M50 38C78 38 99 44 99 52C99 60 78 66 50 66C22 66 1 60 1 52C1 44 22 38 50 38z', l: 'a', w: 5 },
    { d: c(50, 50, 30), f: 'n' },
    { d: c(50, 50, 33), l: 'w', w: 2 },
    { d: 'M2 50C4 60 25 66 50 66C75 66 96 60 98 50', l: 'a', w: 7 },
  ],
};
