import type { FeatureId, ServiceId, WhenId } from '@/data/pricing';
import { TRADES, type TradeId } from './trades';

/** What one line in Russian, Uzbek or English says about the future project. */
export interface Parsed {
  trade: TradeId | null;
  /** Named outright: «магазин», «bot», "landing". */
  kind: ServiceId | null;
  /** Suggested by the trade and the functions when nothing is named. */
  guess: ServiceId | null;
  features: FeatureId[];
  name: string;
  when: WhenId | null;
}

export const NOTHING: Parsed = { trade: null, kind: null, guess: null, features: [], name: '', when: null };

const list = (s: string) => s.replace(/-/g, ' ').split(',');

/** Checked in this order: «маркетплейс» must not be taken for a «маркет». */
const KINDS: [ServiceId, string[]][] = [
  ['bot', list('бот ,бота ,боты ,ботом ,ботик,чат-бот,чатбот,bot ,botni,boti ,chatbot,bots ')],
  [
    'webapp',
    list(
      'сервис ,сервиса ,веб-сервис,платформ,приложен,система ,систему ,системы ,портал,стартап,mvp,saas,автоматизац,учет ,учета ,маркетплейс,агрегатор,платформа,erp,platforma,ilova,tizim,portal,startap,avtomatlash,hisob-kitob,platform,app ,web app,software,system ,startup,marketplace,dashboard,automation',
    ),
  ],
  [
    'shop',
    list(
      "магазин,маркет ,интернет-маг,онлайн-маг,продаж,продаю,продаем,опт ,оптов,корзин,do'kon,dokon,market ,sotuv,sotish,sotam,savdo,ulgurji,shop ,shops,store,sell,e-commerce,ecommerce,wholesale",
    ),
  ],
  ['landing', list('лендинг,визитк,одностранич,landing,lending,vizitka,bir sahifa,one page,one-page,onepage,single page')],
  [
    'corporate',
    list(
      'корпоратив,компания ,компании ,компанию ,холдинг,завод,фабрик,производств,korporativ,kompaniya,zavod,fabrika,ishlab chiqar,corporate,company,factory,manufactur,holding',
    ),
  ],
];

const FEATURES: [FeatureId, string[]][] = [
  [
    'catalog',
    list('каталог,меню ,ассортимент,товар,прайс,menyu,katalog,mahsulot,tovar,assortiment,catalog,menu ,products,price list'),
  ],
  [
    'pay',
    list(
      "оплат,платеж,payme,click ,uzum,рассрочк,картой,картам,эквайринг,to'lov,tolov,karta ,kartadan,payment,pay ,pay online,checkout,cards ",
    ),
  ],
  [
    'booking',
    list(
      'запис,бронь,брони,бронир,расписан,календар,navbat,band qil,bron ,bron qil,yozil,jadval,booking,book ,appointment,schedule,reserv',
    ),
  ],
  ['tg', list('телеграм,telegram,тг ,заявк,уведомл,ariza,arizalar,xabarnoma,leads,notification')],
  ['crm', list('crm,црм,битрикс,amo ,amocrm,амо ,bitrix,hubspot,1с ,1c ')],
  [
    'account',
    list(
      'личн,кабинет,профил,регистрац,бонус,лояльн,shaxsiy kabinet,kabinet,profil,bonus,account ,accounts ,profile,login,loyalt,sign up,members',
    ),
  ],
  ['admin', list('админ,управлен,admin,boshqaruv,back office,backoffice')],
  [
    'langs',
    list(
      "язык,языч,узбекск,по-узбекски,русск,на английск,на англ ,til ,tilda,tilli,tillar,o'zbekcha,ruscha,inglizcha,languages,multiling,bilingual,uzbek,russian,in english",
    ),
  ],
  ['motion', list('анимац,анимир,3d,3д,motion,animatsiya,animat,interactive,интерактивн')],
];

const SOON = list('срочн,завтра,сегодня,горит ,скорее,tezda,tezroq,shoshilinch,ertaga,bugun,urgent,asap,tomorrow,today');

/** Words that begin with a capital letter but are never the name of a business. */
const NOT_NAMES = new Set(
  list(
    'payme,click,uzum,humo,uzcard,visa,mastercard,telegram,instagram,whatsapp,facebook,tiktok,youtube,google,yandex,crm,amocrm,bitrix,bitrix24,mvp,saas,seo,erp,landing,online,web,website,site,sayt,app,ios,android,excel,pdf,vip,ai,api,uz,ru,en,3d,1c,1с,b2b,b2c,' +
      'ташкент,ташкенте,самарканд,самарканде,бухара,бухаре,узбекистан,узбекистане,фергана,андижан,наманган,нукус,хива,ургенч,навои,карши,термез,джизак,москва,алматы,сайт,интернет,онлайн,нужен,нужна,нужно,хочу,сделайте,сделать,мы,я,наш,наша,есть,для,' +
      "toshkent,toshkentda,samarqand,buxoro,o'zbekiston,farg'ona,andijon,namangan,nukus,xiva,kerak,bizga,menga,biz,men,bor,uchun,internet,onlayn," +
      'tashkent,samarkand,bukhara,uzbekistan,i,we,our,my,need,want,a,an,the,for,with,and,have,please,hello',
  ),
);

const flat = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[‘’ʻʼ`´]/g, "'")
    .replace(/[^\p{L}\p{N}']+/gu, ' ')
    .trim()} `;

const where = (text: string, stems: string[]) => {
  let at = -1;
  for (const s of stems) {
    const i = text.indexOf(` ${s}`);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  return at;
};

const STEMS = (Object.keys(TRADES) as TradeId[])
  .filter(id => id !== 'any')
  .map(id => {
    const all = list(TRADES[id].find);
    return { id, strong: all.filter(s => s[0] !== '~'), weak: all.filter(s => s[0] === '~').map(s => s.slice(1)) };
  });

function tradeOf(text: string): TradeId | null {
  // «Автоматизация» has nothing to do with cars.
  const t = text.replace(/ (?:автомат|avtomat|automat)\S*/g, ' ');
  const first = (key: 'strong' | 'weak') =>
    STEMS.map(s => ({ id: s.id, at: where(t, s[key]) }))
      .filter(x => x.at >= 0)
      .sort((a, b) => a.at - b.at)[0]?.id;
  return first('strong') ?? first('weak') ?? null;
}

const isBusiness = (word: string) => {
  const w = flat(word);
  return (
    STEMS.some(s => where(w, s.strong) >= 0 || where(w, s.weak) >= 0) ||
    KINDS.some(([, s]) => where(w, s) >= 0) ||
    FEATURES.some(([, s]) => where(w, s) >= 0)
  );
};
const isKnown = (word: string) => NOT_NAMES.has(flat(word).trim()) || isBusiness(word);

/** «Лола, салон красоты» names a salon, «Доставка воды» names nothing: the word after the first one tells them apart. */
const PLACES = list(
  "салон,студия ,студию,центр ,кафе ,ресторан,магазин,клиник,отель,гостиниц,мастерск,школа ,бутик,бар ,кофейн,пекарн,аптек,компания ,завод,saloni,markazi,kafesi,restorani,do'koni,klinikasi,mehmonxonasi,maktabi,qahvaxonasi,zavodi,studiyasi,salon ,studio ,shop ,store ,cafe ,restaurant,clinic ,hotel ,school ,bakery ,bar ,centre ,center ,company ",
);

const cut = (s: string) => s.trim().replace(/\s+/g, ' ').slice(0, 24).trim();

function nameOf(line: string): string {
  const quoted = line.match(/[«"“„]([^»"”“]{2,30})[»"”“]/u);
  if (quoted) return cut(quoted[1]);
  const said = line.match(
    /(?:названи[ея]|называется|зовется|зовётся|nomi|nomli|named|called|name is)\s*[:—-]?\s*([\p{L}\p{N}'’‘ʻ&.-]+(?:\s\p{Lu}[\p{L}\p{N}'’‘ʻ&.-]*){0,2})/iu,
  );
  if (said) return cut(said[1]);

  const words = [...line.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’‘ʻ&.-]*/gu)].map(m => ({
    w: m[0].replace(/[.'’‘ʻ-]+$/u, ''),
    at: m.index!,
    end: m.index! + m[0].length,
  }));
  const latin = (w: string) => /^[A-Za-z0-9'’‘ʻ&.-]+$/.test(w);
  const cyrillic = words.some(x => !latin(x.w));
  // A name is a run of words with a capital letter. Inside a Russian line any Latin word stands out by itself.
  const runs: { words: string[]; from: number; next: string }[] = [];
  words.forEach(({ w, at }, i) => {
    if (!(/^\p{Lu}/u.test(w) || (cyrillic && latin(w) && /[A-Za-z]/.test(w)))) return;
    const run = runs[runs.length - 1];
    const touching = i > 0 && at - words[i - 1].end === 1;
    if (run && touching && run.from + run.words.length === i && latin(run.words[0]) === latin(w)) run.words.push(w);
    else runs.push({ words: [w], from: i, next: '' });
    const after = words[i + 1];
    runs[runs.length - 1].next = after && after.at - words[i].end === 1 ? after.w : '';
  });
  for (const run of runs) {
    if (run.words.every(isKnown)) continue;
    // «Кофейня Nur» and «Qahvaxona Nur»: the kind of business stands first, the name follows.
    while (run.words.length > 1 && isBusiness(run.words[0])) run.words.shift();
    if (run.from === 0 && run.words.length === 1 && run.next && where(flat(run.next), PLACES) < 0) continue;
    const s = cut(run.words.slice(0, 3).join(' '));
    return latin(s) && s === s.toLowerCase() ? s[0].toUpperCase() + s.slice(1) : s;
  }
  return '';
}

export function parseLine(line: string): Parsed {
  const text = flat(line);
  if (text.trim().length < 2) return NOTHING;
  const trade = tradeOf(text);
  const kind = KINDS.find(([, stems]) => where(text, stems) >= 0)?.[0] ?? null;
  const features = FEATURES.filter(([, stems]) => where(text, stems) >= 0)
    .map(([id]) => id)
    // A Telegram bot is not a request for messages in Telegram.
    .filter(id => !(id === 'tg' && kind === 'bot' && !/заявк|уведомл|ariza|leads/.test(text)));
  const shopping = features.includes('pay') || features.includes('catalog');
  const guess = kind
    ? null
    : features.includes('account')
      ? 'webapp'
      : features.includes('pay') || (shopping && trade && TRADES[trade].kind === 'shop')
        ? 'shop'
        : trade
          ? TRADES[trade].kind
          : null;
  return { trade, kind, guess, features, name: nameOf(line), when: where(text, SOON) >= 0 ? 'asap' : null };
}

const LETTERS: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'yo',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
  ў: 'o',
  қ: 'q',
  ғ: 'g',
  ҳ: 'h',
};

/** The address such a site could have. */
export function addressOf(name: string): string {
  const slug = [...name.toLowerCase()]
    .map(ch => LETTERS[ch] ?? ch)
    .join('')
    .replace(/&/g, 'n')
    .replace(/['’‘ʻ.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug ? `${slug.slice(0, 22)}.uz` : '';
}
