import type { CSSProperties } from 'react';
import { deskShot, phoneShot } from '@/data/shots';
import type { Case } from '@/data/cases';

interface Props {
  item: Case;
  /** Загружать сразу: только для первого экрана. */
  eager?: boolean;
  phone?: boolean;
  /** Ширина превью на экране. На телефоне нарочно меньше настоящей: там хватает лёгкой картинки. */
  sizes?: string;
}

/**
 * Сайт проекта на экране компьютера и телефона. Скриншот длинный: `--s` (0..1) прокручивает его внутри рамки,
 * сдвиг считает CSS, поэтому прокрутка идёт на видеокарте.
 */
export function Screens({ item, eager, phone = true, sizes = '(min-width: 1000px) 55vw, 60vw' }: Props) {
  const desk = deskShot(item.id);
  const tel = phone ? phoneShot(item.id) : null;
  const loading = eager ? 'eager' : 'lazy';
  return (
    <span className="screens" data-phone={!!tel}>
      <span className="screen-desk">
        <img
          src={desk.src}
          srcSet={desk.srcSet}
          sizes={desk.srcSet && sizes}
          width={desk.width}
          height={desk.height}
          alt={item.name}
          loading={loading}
          decoding="async"
          style={{ '--ratio': desk.height / desk.width } as CSSProperties}
        />
      </span>
      {tel && (
        <span className="screen-phone">
          <img
            src={tel.src}
            width={tel.width}
            height={tel.height}
            alt=""
            loading={loading}
            decoding="async"
            style={{ '--ratio': tel.height / tel.width } as CSSProperties}
          />
        </span>
      )}
    </span>
  );
}
