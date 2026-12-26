import type { CSSProperties } from 'react';
import { deskShot, phoneShot, topShot } from '@/data/shots';
import type { Case } from '@/data/cases';

interface Props {
  item: Case;
  /** Загружать сразу: только для первого экрана. `phone`, если на телефоне виден лишь снимок с телефона. */
  eager?: boolean | 'phone';
  phone?: boolean;
  /** На узком экране виден только верх страницы, поэтому хватает короткого снимка. */
  short?: boolean;
  /** Ширина превью на экране. На телефоне нарочно меньше настоящей: там хватает лёгкой картинки. */
  sizes?: string;
  phoneSizes?: string;
}

/**
 * Сайт проекта на экране компьютера и телефона. Скриншот длинный: `--s` (0..1) прокручивает его внутри рамки,
 * сдвиг считает CSS, поэтому прокрутка идёт на видеокарте.
 */
export function Screens({
  item,
  eager,
  phone = true,
  short,
  sizes = '(min-width: 1000px) 55vw, 60vw',
  phoneSizes = '(min-width: 1000px) 12vw, 37vw',
}: Props) {
  const desk = deskShot(item.id);
  const top = short ? topShot(item.id) : null;
  const tel = phone ? phoneShot(item.id) : null;
  const first = { loading: 'eager', fetchpriority: 'high' } as const;
  return (
    <span className="screens" data-id={item.id} data-phone={!!tel}>
      <span className="screen-desk">
        <picture>
          {top && <source media="(max-width: 999px)" srcSet={top.src} width={top.width} height={top.height} />}
          <img
            src={desk.src}
            srcSet={desk.srcSet}
            sizes={desk.srcSet && sizes}
            width={desk.width}
            height={desk.height}
            alt={item.name}
            loading="lazy"
            decoding="async"
            {...(eager === true ? first : {})}
            style={{ '--ratio': desk.height / desk.width } as CSSProperties}
          />
        </picture>
      </span>
      {tel && (
        <span className="screen-phone">
          <img
            src={tel.src}
            srcSet={tel.srcSet}
            sizes={tel.srcSet && phoneSizes}
            width={tel.width}
            height={tel.height}
            alt=""
            loading="lazy"
            decoding="async"
            {...(eager === 'phone' ? first : {})}
            style={{ '--ratio': tel.height / tel.width } as CSSProperties}
          />
        </span>
      )}
    </span>
  );
}
