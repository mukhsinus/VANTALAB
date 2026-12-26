import { useEffect, useRef, type RefObject } from 'react';
import type { Lang } from '@/i18n';
import type { FeatureId, ServiceId } from '@/data/pricing';
import { reducedMotion } from '@/lib/motion';

interface State {
  live: boolean;
  kind: ServiceId;
  features: FeatureId[];
  trade: string;
  raw: boolean;
}

/** One little scene: where to look, whether something gets pressed, and what opens over the page. */
interface Scene {
  id: string;
  /** Part of the page to bring into view. */
  look: string;
  /** Press the element marked with data-tap inside this part. */
  tap: boolean;
  /** Window of the back office that opens over the page. */
  over?: string;
  long: number;
  /** Runs at the moment of the press. */
  then?: () => void;
}

const REST = 2600;
const PRESS = 1600;

/**
 * Shows every new function in action: the page scrolls to it, a pointer comes and uses it.
 * One loop moves the page and the pointer; it sleeps when there is nothing to move.
 */
export function useDirector(root: RefObject<HTMLDivElement>, s: State, setLang: (l: Lang) => void, own: Lang) {
  const now = useRef(s);
  now.current = s;
  const api = useRef<{ play: (id: string) => void; drop: (id: string) => void; top: () => void; wake: () => void } | null>(null);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const calm = reducedMotion();
    const one = (sel: string) => box.querySelector<HTMLElement>(sel);
    const view = one('.mini-view')!;
    const page = one('.m-page')!;
    const hand = one('.m-hand')!;
    let queue: Scene[] = [];
    let scene: Scene | null = null;
    let t = 0;
    let idle = 0;
    let y = 0;
    let hx = 0;
    let hy = 0;
    let raf = 0;
    let last = 0;
    let pressed = false;
    let talk: ReturnType<typeof setTimeout>[] = [];

    const isBot = () => now.current.kind === 'bot';
    const find = (id: string) => (isBot() ? one(`.m-msgs [data-id='${id}']`) : one(`.m-page [data-id='${id}']`));

    /** Everybody speaks: the page tries the other languages and comes back to the visitor's own. */
    const speak = () => {
      talk.forEach(clearTimeout);
      const others = (['ru', 'uz', 'en'] as Lang[]).filter(l => l !== own);
      talk = [...others, own].map((l, i) => setTimeout(() => setLang(l), i * 1500));
    };

    const make = (id: string): Scene | null => {
      switch (id) {
        case 'catalog':
          return { id, look: 'goods', tap: true, long: 2700 };
        case 'pay':
        case 'booking':
          return { id, look: id, tap: true, long: 3000 };
        case 'account':
          return { id, look: id, tap: false, long: 2200 };
        case 'tg':
          // A web service has no request form: the message simply arrives.
          return now.current.kind === 'webapp'
            ? { id, look: 'board', tap: false, long: 4200 }
            : { id, look: 'form', tap: true, long: 4200 };
        case 'langs':
          return { id, look: isBot() ? 'langs' : 'hero', tap: true, long: 6000, then: speak };
        case 'crm':
        case 'admin':
          return { id, look: 'hero', tap: true, over: id, long: 3700 };
        case 'motion':
          return { id, look: isBot() ? 'motion' : 'hero', tap: false, long: 2400 };
        default:
          return null;
      }
    };

    const tapTarget = (sc: Scene) => {
      if (sc.over) return one(`.m-back[data-id='${sc.over}'] [data-tap]`);
      if (sc.id === 'langs' && !isBot()) return one('.m-langs [data-tap]');
      return find(sc.look)?.querySelector<HTMLElement>('[data-tap]') ?? null;
    };

    /** The place in the page that the scene wants in the middle of the window. */
    const goal = () => {
      const el = scene ? find(scene.look) : null;
      if (isBot()) {
        // A chat always shows its last line, unless a scene points higher.
        const list = one('.m-msgs');
        if (!list) return 0;
        const room = list.parentElement!.clientHeight;
        const end = Math.max(0, list.scrollHeight - room);
        return el ? Math.min(end, Math.max(0, el.offsetTop + el.offsetHeight / 2 - room / 2)) : end;
      }
      if (!el || scene!.look === 'hero') return 0;
      const mid = el.offsetTop - (view.clientHeight - el.offsetHeight) / 2;
      return Math.max(0, Math.min(page.scrollHeight - view.clientHeight, mid));
    };

    const finish = (sc: Scene) => {
      const el = sc.over ? one(`.m-back[data-id='${sc.over}']`) : find(sc.look);
      if (el) el.dataset.done = 'true';
      if (sc.id === 'catalog') box.dataset.cart = 'true';
      if (sc.id === 'tg') box.dataset.toast = 'true';
      sc.then?.();
    };

    const start = (sc: Scene) => {
      scene = sc;
      t = 0;
      pressed = false;
      box.dataset.over = sc.over ?? '';
      if (sc.over) one(`.m-back[data-id='${sc.over}']`)!.dataset.done = 'false';
      if (sc.id !== 'tg') box.dataset.toast = 'false';
      const from = view.getBoundingClientRect();
      hx = from.width * 0.86;
      hy = from.height * 1.1;
    };

    const end = () => {
      scene = null;
      idle = 0;
      hand.dataset.on = 'false';
      box.dataset.over = '';
      box.dataset.toast = 'false';
    };

    const frame = (time: number) => {
      const dt = Math.min(48, time - (last || time));
      last = time;
      if (scene) t += dt;
      else idle += dt;
      if (scene && t > scene.long) end();
      if (!scene && queue.length) start(queue.shift()!);

      // After a scene the page stays where it is for a while, then returns to its first screen.
      const target = scene || isBot() ? goal() : idle < REST ? y : 0;
      y += (target - y) * (1 - Math.exp(-dt / 170));
      const mover = isBot() ? one('.m-msgs') : page;
      if (mover) mover.style.transform = `translate3d(0, ${(-y).toFixed(2)}px, 0)`;

      if (scene?.tap) {
        const el = tapTarget(scene);
        if (el && t > 420) {
          const a = view.getBoundingClientRect();
          const b = el.getBoundingClientRect();
          const k = 1 - Math.exp(-dt / (pressed ? 60 : 150));
          hx += (b.left - a.left + b.width * 0.55 - hx) * k;
          hy += (b.top - a.top + b.height * 0.6 - hy) * k;
          hand.dataset.on = String(t < scene.long - 700);
          hand.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0)`;
        }
      }
      if (scene && !pressed && t > PRESS) {
        pressed = true;
        if (scene.tap) {
          hand.dataset.press = 'true';
          setTimeout(() => (hand.dataset.press = 'false'), 170);
        }
        finish(scene);
      }
      const still = !scene && !queue.length && Math.abs(target - y) < 0.2 && idle > (isBot() ? 1200 : REST);
      raf = !still && now.current.live ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };

    const wake = () => {
      if (calm || raf) return;
      raf = requestAnimationFrame(frame);
    };

    api.current = {
      play: id => {
        const sc = make(id);
        if (!sc) return;
        if (calm) return finish(sc);
        // Someone ticking quickly wants to see the last thing, not a film about all of them.
        queue = [...queue.filter(q => q.id !== id), sc].slice(-2);
        if (scene && t > 900) t = Math.max(t, scene.long - 250);
        idle = 0;
        wake();
      },
      drop: id => {
        queue = queue.filter(q => q.id !== id);
        if (scene?.id === id) end();
        const sc = make(id);
        const el = sc && (sc.over ? one(`.m-back[data-id='${sc.over}']`) : find(sc.look));
        if (el) el.dataset.done = 'false';
        if (id === 'catalog') box.dataset.cart = 'false';
        if (id === 'langs') {
          talk.forEach(clearTimeout);
          setLang(own);
        }
        wake();
      },
      top: () => {
        end();
        idle = REST;
        wake();
      },
      wake,
    };
    if (now.current.live) wake();
    return () => {
      cancelAnimationFrame(raf);
      talk.forEach(clearTimeout);
      api.current = null;
    };
  }, [root, setLang, own]);

  // A new trade or a new kind of project is seen from its first screen.
  useEffect(() => api.current?.top(), [s.trade, s.kind]);

  const before = useRef<FeatureId[]>([]);
  useEffect(() => {
    const old = before.current;
    before.current = s.features;
    old.filter(f => !s.features.includes(f)).forEach(f => api.current?.drop(f));
    s.features.filter(f => !old.includes(f)).forEach(f => api.current?.play(f));
  }, [s.features]);

  useEffect(() => {
    if (s.live) api.current?.wake();
  }, [s.live]);
}
