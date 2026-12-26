import type { Brief } from '@/lib/brief';
import { parseLine, type Parsed } from './parse';
import type { Sketch } from './Mini';
import { MOODS, TRADES, type Palette, type TradeId } from './trades';
import { CASE_TRADE } from './words';

/**
 * Carries over to the brief only what the new line changed. What the visitor ticked or unticked by hand
 * stays as it is while they go on typing.
 */
export function applyLine(b: Brief, line: string): Partial<Brief> {
  const was = parseLine(b.line);
  const now = parseLine(line);
  const gone = was.features.filter(f => !now.features.includes(f));
  const fresh = now.features.filter(f => !was.features.includes(f) && !b.features.includes(f));
  const patch: Partial<Brief> = { line };
  if (gone.length || fresh.length) patch.features = [...b.features.filter(f => !gone.includes(f)), ...fresh];
  const [k0, k1] = [was.kind ?? was.guess, now.kind ?? now.guess];
  if (k1 !== k0 && (b.kind === null || b.kind === k0)) patch.kind = k1;
  if (now.when !== was.when && (b.when === null || b.when === was.when)) patch.when = now.when;
  // Colours were chosen for the previous trade.
  if (now.trade !== was.trade) patch.colors = null;
  return patch;
}

const tradeOf = (b: Pick<Brief, 'like'>, p: Parsed): TradeId => p.trade ?? (b.like ? CASE_TRADE[b.like] : 'any');

/** The palette of the trade first, then the moods to choose from. */
export const palettes = (b: Brief): Palette[] => [TRADES[tradeOf(b, parseLine(b.line))].pal, ...MOODS];

/** What to draw for a brief. */
export function sketchOf(b: Brief): Sketch {
  const p = parseLine(b.line);
  const trade = tradeOf(b, p);
  return {
    trade,
    name: p.name,
    kind: b.kind && b.kind !== 'help' ? b.kind : (p.kind ?? p.guess ?? 'landing'),
    features: b.features,
    pal: (b.colors as Palette | null) ?? TRADES[trade].pal,
    raw: false,
  };
}
