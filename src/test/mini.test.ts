import { describe, expect, it } from 'vitest';
import { ART } from '@/mini/art';
import { EMPTY, type Brief } from '@/lib/brief';
import { ru } from '@/i18n/ru';
import { uz } from '@/i18n/uz';
import { en } from '@/i18n/en';
import { contrast, inkOn, LOOK } from '@/mini/look';
import { addressOf, parseLine } from '@/mini/parse';
import { applyLine, sketchOf } from '@/mini/sketch';
import { COPY, MOODS, TRADES } from '@/mini/trades';

const p = (s: string) => {
  const r = parseLine(s);
  return { trade: r.trade, kind: r.kind ?? r.guess, name: r.name, features: r.features };
};

describe('одна строка о деле', () => {
  it.each([
    ['Кофейня Nur, меню, Payme', 'coffee', 'shop', 'Nur', ['catalog', 'pay']],
    ['Стоматология Smile Dent, онлайн-запись, на трёх языках', 'clinic', 'corporate', 'Smile Dent', ['booking', 'langs']],
    ['Мебель на заказ «Уют», каталог', 'furniture', 'shop', 'Уют', ['catalog']],
    ['Салон красоты Лола, запись', 'beauty', 'landing', 'Лола', ['booking']],
    ['интернет-магазин одежды', 'fashion', 'shop', '', []],
    ['CRM для учебного центра, личный кабинет и расписание', 'education', 'webapp', '', ['booking', 'crm', 'account']],
    ['Telegram-бот для доставки цветов', 'flowers', 'bot', '', []],
    ['бот для клиники, запись и уведомления', 'clinic', 'bot', '', ['booking', 'tg']],
    ['Автоматизация склада', 'logistics', 'webapp', '', []],
    ['Автосервис Motor Plus, запись на ремонт', 'auto', 'landing', 'Motor Plus', ['booking']],
    ['ремонт телефонов', 'tech', 'shop', '', []],
    ['Ремонт квартир', 'building', 'corporate', '', []],
    ['Кухни и шкафы, лендинг', 'furniture', 'landing', '', []],
    ['курсы английского, оплата картой', 'education', 'shop', '', ['pay']],
    ['Сайт для отеля Registon на русском и английском', 'travel', 'corporate', 'Registon', ['langs']],
    ['маркетплейс запчастей', 'auto', 'webapp', '', []],
    ['Завод бетона', 'building', 'corporate', '', []],
    ['Доставка воды', null, null, '', []],
    ['Лола, салон красоты', 'beauty', 'landing', 'Лола', []],
    ['Лола салон красоты', 'beauty', 'landing', 'Лола', []],
    ['Наращивание ресниц', 'beauty', 'landing', '', []],
    ['Пиццерия Папа Карло, меню и доставка', 'food', 'landing', 'Папа Карло', ['catalog']],
    ['мастерская по ремонту обуви', 'fashion', 'shop', '', []],
  ])('%s', (line, trade, kind, name, features) => {
    expect(p(line)).toEqual({ trade, kind, name, features });
  });

  it.each([
    ['Qahvaxona Nur, menyu va Payme', 'coffee', 'shop', 'Nur', ['catalog', 'pay']],
    ['Stomatologiya Tabassum, onlayn navbat', 'clinic', 'corporate', 'Tabassum', ['booking']],
    ['Mebel do‘koni, katalog, uch tilda', 'furniture', 'shop', '', ['catalog', 'langs']],
    ['Go‘zallik saloni Lola, yozilish', 'beauty', 'landing', 'Lola', ['booking']],
    ['o‘quv markaz uchun Telegram bot', 'education', 'bot', '', []],
    ['gullar do‘koni', 'flowers', 'shop', '', []],
    ['Nur qahvaxonasi, onlayn to‘lov', 'coffee', 'shop', 'Nur', ['pay']],
    ['Ko‘chmas mulk agentligi', 'building', 'corporate', '', []],
  ])('%s', (line, trade, kind, name, features) => {
    expect(p(line)).toEqual({ trade, kind, name, features });
  });

  it.each([
    ['Nur Coffee, menu and online payment', 'coffee', 'shop', 'Nur Coffee', ['catalog', 'pay']],
    ['Dental clinic called Smile, booking', 'clinic', 'corporate', 'Smile', ['booking']],
    ['online store for sneakers and shoes', 'fashion', 'shop', '', []],
    ['CRM for a logistics company', 'logistics', 'corporate', '', ['crm']],
    ['Hotel Silk Road, book rooms in English', 'travel', 'corporate', 'Silk Road', ['booking', 'langs']],
  ])('%s', (line, trade, kind, name, features) => {
    expect(p(line)).toEqual({ trade, kind, name, features });
  });

  it('пустая и непонятная строка ничего не ломает', () => {
    expect(p('')).toEqual({ trade: null, kind: null, name: '', features: [] });
    expect(p('!!!')).toEqual({ trade: null, kind: null, name: '', features: [] });
    expect(p('нужен сайт')).toEqual({ trade: null, kind: null, name: '', features: [] });
    expect(parseLine('Срочно нужен сайт').when).toBe('asap');
  });

  it('адрес сайта из имени', () => {
    expect(addressOf('Smile Dent')).toBe('smile-dent.uz');
    expect(addressOf('Уют и Щётка')).toBe('uyut-i-schyotka.uz');
    expect(addressOf('O‘zbegim')).toBe('ozbegim.uz');
    expect(addressOf('')).toBe('');
  });

  it('у каждого дела есть рисунок, палитра и тексты на трёх языках', () => {
    for (const id of Object.keys(TRADES) as (keyof typeof TRADES)[]) {
      expect(ART[id].length).toBeGreaterThan(2);
      expect(TRADES[id].pal).toHaveLength(5);
      for (const lang of ['ru', 'uz', 'en'] as const) {
        expect(COPY[id][lang]).toHaveLength(7);
        expect(COPY[id][lang][0].length).toBeLessThanOrEqual(40);
      }
      expect(COPY[id].price).toHaveLength(4);
    }
  });
});

describe('строка и отметки вместе', () => {
  const type = (b: Brief, line: string): Brief => ({ ...b, ...applyLine(b, line) });

  it('отмечает то, что назвали, и снимает, когда слово стёрли', () => {
    let b = type(EMPTY, 'Кофейня Nur, меню и оплата Payme');
    expect(b).toMatchObject({ kind: 'shop', features: ['catalog', 'pay'] });
    b = type(b, 'Кофейня Nur, меню');
    expect(b).toMatchObject({ kind: 'landing', features: ['catalog'] });
    expect(type(b, '')).toMatchObject({ kind: null, features: [] });
  });

  it('не спорит с тем, что отметили руками', () => {
    let b = type(EMPTY, 'Стоматология Smile Dent, запись');
    b = { ...b, kind: 'webapp', features: ['admin'] };
    b = type(b, 'Стоматология Smile Dent, запись, три языка');
    expect(b.kind).toBe('webapp');
    expect(b.features).toEqual(['admin', 'langs']);
    expect(type(b, 'Стоматология Smile Dent').features).toEqual(['admin']);
  });

  it('рисует дело из похожего кейса, пока о своём не написали', () => {
    expect(sketchOf({ ...EMPTY, like: 'karolina' }).trade).toBe('beauty');
    expect(sketchOf({ ...EMPTY, like: 'karolina', line: 'Автосервис Motor' })).toMatchObject({ trade: 'auto', name: 'Motor' });
    expect(sketchOf(EMPTY)).toMatchObject({ trade: 'any', kind: 'landing', name: '' });
  });

  it('понимает примеры, которые сама показывает', () => {
    for (const t of [ru, uz, en]) {
      const got = t.estimate.tries.map(([, line]) => sketchOf(type(EMPTY, line)));
      expect(got.map(s => s.trade)).toEqual(['coffee', 'clinic', 'fashion', 'flowers', 'education']);
      expect(got.map(s => s.kind)).toEqual(['shop', 'corporate', 'shop', 'bot', 'webapp']);
      expect(got.slice(0, 3).every(s => s.name)).toBe(true);
      got.forEach(s => expect(s.features.length).toBeGreaterThan(0));
    }
  });
});

describe('цвета наброска', () => {
  const all = [...Object.values(TRADES).map(t => t.pal), ...MOODS];
  it('текст читается на фоне, на кнопке и на карточках', () => {
    for (const p of all) {
      expect(contrast(p[0], p[1]), p.join()).toBeGreaterThan(6);
      for (const surface of [p[2], p[3], p[4]])
        expect(contrast(surface, inkOn(surface, p)), `${p.join()} ${surface}`).toBeGreaterThan(3.4);
    }
  });
  it('у каждого дела свой голос', () => {
    expect(Object.keys(LOOK).sort()).toEqual(Object.keys(TRADES).sort());
  });
});
