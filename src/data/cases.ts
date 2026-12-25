import type { Lang } from '@/i18n';
import type { Duration } from '@/i18n/format';
import type { FeatureId, ServiceId } from './pricing';

/**
 * Все проекты студии. Один проект — одна запись, на трёх языках.
 * Порядок записей = порядок на сайте. Картинки собирает `npm run capture` (см. scripts/capture.mjs).
 */
export type CaseId =
  | 'medicare'
  | 'manaku'
  | 'karolina'
  | 'ecolife'
  | 'bekhzod'
  | 'modulbino'
  | 'pitstop'
  | 'mazzo'
  | 'essenza'
  | 'luxlight';

export type Kind = 'shop' | 'landing' | 'corporate' | 'webapp';
type L<T = string> = Record<Lang, T>;

export interface Case {
  id: CaseId;
  name: string;
  url: string;
  kind: Kind;
  /** Цвет проекта: подсвечивает сцену, когда проект на экране. */
  tint: string;
  term: Duration;
  team: number;
  stack: string[];
  /** Одна фраза: что это и для кого. */
  line: L;
  task: L;
  built: L;
  inside: L<string[]>;
  /** Только цифры, за которыми стоит факт. */
  figures?: { value: string | L; label: L }[];
  /** Что отметить в расчёте, если человек нажал «Хочу похожий проект». */
  preset: { kind: ServiceId; features: FeatureId[] };
}

export const CASES: Case[] = [
  {
    id: 'medicare',
    name: 'Medicare',
    url: 'https://medicare.uz',
    kind: 'shop',
    tint: '#3EA2F5',
    term: { n: 6, unit: 'week' },
    team: 2,
    stack: ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'Stripe'],
    line: {
      ru: 'Интернет-магазин медицинских товаров, где нужную позицию находят за пару касаний.',
      uz: 'Kerakli mahsulot bir necha bosishda topiladigan tibbiy tovarlar onlayn do‘koni.',
      en: 'A medical supplies store where the right item is a couple of taps away.',
    },
    task: {
      ru: 'Продавать медицинские товары онлайн: с понятной навигацией и быстрым оформлением заказа.',
      uz: 'Tibbiy tovarlarni onlayn sotish: tushunarli navigatsiya va tez buyurtma bilan.',
      en: 'Sell medical supplies online with clear navigation and a fast checkout.',
    },
    built: {
      ru: 'Полноценный магазин: каталог с фильтрами, корзина, онлайн-оплата и связь с CRM.',
      uz: 'To‘liq do‘kon: filtrli katalog, savat, onlayn to‘lov va CRM bilan aloqa.',
      en: 'A complete store: filtered catalog, cart, online payment and a CRM connection.',
    },
    inside: {
      ru: ['Каталог 100+ товаров', 'Умная фильтрация', 'Онлайн-оплата', 'Личный кабинет', 'Интеграция с CRM'],
      uz: ['100+ mahsulot katalogi', 'Aqlli filtrlash', 'Onlayn to‘lov', 'Shaxsiy kabinet', 'CRM integratsiya'],
      en: ['Catalog of 100+ products', 'Smart filters', 'Online payment', 'User accounts', 'CRM integration'],
    },
    figures: [
      { value: '+65%', label: { ru: 'к продажам', uz: 'savdo o‘sishi', en: 'in sales' } },
      {
        value: { ru: '4,2%', uz: '4,2%', en: '4.2%' },
        label: { ru: 'конверсия в заказ', uz: 'buyurtma konversiyasi', en: 'order conversion' },
      },
      { value: '320%', label: { ru: 'ROI за 3 месяца', uz: '3 oyda ROI', en: 'ROI in 3 months' } },
    ],
    preset: { kind: 'shop', features: ['catalog', 'pay', 'account', 'crm'] },
  },
  {
    id: 'manaku',
    name: 'Manaku',
    url: 'https://manaku.uz',
    kind: 'shop',
    tint: '#D7A871',
    term: { n: 8, unit: 'week' },
    team: 2,
    stack: ['React', 'Node.js', 'MongoDB', 'Telegram Bot API'],
    line: {
      ru: 'Мебельный магазин, который продаёт интерьером, а уведомляет через Telegram.',
      uz: 'Interyer orqali sotadigan va Telegram orqali xabar beradigan mebel do‘koni.',
      en: 'A furniture store that sells with interiors and notifies through Telegram.',
    },
    task: {
      ru: 'Показать премиальную мебель так, чтобы её захотели купить, не приезжая в салон.',
      uz: 'Premium mebelni salonga bormasdan ham sotib olgisi keladigan qilib ko‘rsatish.',
      en: 'Show premium furniture so well that people want it without visiting a showroom.',
    },
    built: {
      ru: 'Магазин с анимациями, системой лояльности и Telegram-ботом, который сообщает о заказах.',
      uz: 'Animatsiyalar, sodiqlik tizimi va buyurtmalar haqida xabar beruvchi Telegram-botli do‘kon.',
      en: 'A store with animation, a loyalty system and a Telegram bot that reports every order.',
    },
    inside: {
      ru: ['Визуальный каталог', 'Система лояльности', 'Telegram-бот', 'Мобильная версия', 'Быстрый заказ'],
      uz: ['Vizual katalog', 'Sodiqlik tizimi', 'Telegram-bot', 'Mobil versiya', 'Tez buyurtma'],
      en: ['Visual catalog', 'Loyalty system', 'Telegram bot', 'Mobile version', 'Quick order'],
    },
    figures: [
      { value: '+80%', label: { ru: 'к заказам', uz: 'buyurtmalar o‘sishi', en: 'in orders' } },
      { value: '+45%', label: { ru: 'к повторным покупкам', uz: 'takroriy xaridlar', en: 'in repeat purchases' } },
      {
        value: { ru: '< 2 с', uz: '< 2 s', en: '< 2 s' },
        label: { ru: 'загрузка страницы', uz: 'sahifa yuklanishi', en: 'page load' },
      },
    ],
    preset: { kind: 'shop', features: ['catalog', 'pay', 'tg', 'motion'] },
  },
  {
    id: 'karolina',
    name: 'Karolina Beauty Room',
    url: 'https://karolinabeauty.uz',
    kind: 'corporate',
    tint: '#E39AA8',
    term: { n: 7, unit: 'day' },
    team: 2,
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Node.js', 'MongoDB'],
    line: {
      ru: 'Салон красоты, который записывает клиентов сам: филиал, мастер, дата, время.',
      uz: 'Mijozlarni o‘zi yozadigan go‘zallik saloni: filial, usta, sana, vaqt.',
      en: 'A beauty salon that books clients by itself: branch, master, date, time.',
    },
    task: {
      ru: 'Разгрузить администратора: пусть клиенты записываются сами и видят цену заранее.',
      uz: 'Administrator yukini kamaytirish: mijozlar o‘zi yozilsin va narxni oldindan ko‘rsin.',
      en: 'Take load off the front desk: let clients book themselves and see the price upfront.',
    },
    built: {
      ru: 'Сайт салона с онлайн-записью: выбираете филиал, услугу, уровень мастера, дату и время.',
      uz: 'Onlayn yozilishli salon sayti: filial, xizmat, usta darajasi, sana va vaqtni tanlaysiz.',
      en: 'A salon website with online booking: pick a branch, service, master level, date and time.',
    },
    inside: {
      ru: ['Запись в 3 клика', 'Три уровня мастеров', 'Цена зависит от мастера', 'Выбор филиала', 'RU, UZ, EN'],
      uz: ['3 bosishda yozilish', 'Ustalarning uch darajasi', 'Narx ustaga bog‘liq', 'Filial tanlash', 'RU, UZ, EN'],
      en: ['Booking in 3 clicks', 'Three master levels', 'Price depends on the master', 'Branch selection', 'RU, UZ, EN'],
    },
    figures: [
      { value: '3', label: { ru: 'клика до записи', uz: 'bosishda yozilish', en: 'clicks to book' } },
      { value: '3', label: { ru: 'языка', uz: 'til', en: 'languages' } },
    ],
    preset: { kind: 'corporate', features: ['booking', 'langs', 'admin'] },
  },
  {
    id: 'ecolife',
    name: 'Eco Life Resort',
    url: 'https://eco-life-etiqod.com',
    kind: 'corporate',
    tint: '#5DB565',
    term: { n: 72, unit: 'hour' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Горный курорт у Чарвака: номера, удобства и дорога до места на одном сайте.',
      uz: 'Chorvoq yaqinidagi tog‘ kurorti: xonalar, qulayliklar va yo‘l bitta saytda.',
      en: 'A mountain resort near Charvak: rooms, amenities and the way there on one site.',
    },
    task: {
      ru: 'Показать курорт так, чтобы гость выбрал номер и понял, как доехать.',
      uz: 'Mehmon xona tanlab, qanday borishni tushunishi uchun kurortni ko‘rsatish.',
      en: 'Present the resort so a guest can pick a room and see how to get there.',
    },
    built: {
      ru: 'Сайт с галереей номеров, описанием удобств и отдыха и точной картой проезда.',
      uz: 'Xonalar galereyasi, qulayliklar tavsifi va aniq yo‘l xaritasi bilan sayt.',
      en: 'A website with a room gallery, amenities and activities, and a precise route map.',
    },
    inside: {
      ru: ['Галерея номеров', 'Интерактивная карта', 'Описание удобств', 'Маршрут до курорта'],
      uz: ['Xonalar galereyasi', 'Interaktiv xarita', 'Qulayliklar tavsifi', 'Kurortgacha yo‘l'],
      en: ['Room gallery', 'Interactive map', 'Amenities', 'Route to the resort'],
    },
    preset: { kind: 'corporate', features: ['booking', 'langs'] },
  },
  {
    id: 'bekhzod',
    name: 'Kodbekhzod',
    url: 'https://kodbekhzod.netlify.app',
    kind: 'webapp',
    tint: '#E0AE4A',
    term: { n: 2, unit: 'week' },
    team: 2,
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT'],
    line: {
      ru: 'Платформа международного конкурса при поддержке Министерства культуры Узбекистана.',
      uz: 'O‘zbekiston Madaniyat vazirligi ko‘magidagi xalqaro tanlov platformasi.',
      en: 'The platform of an international contest supported by the Ministry of Culture of Uzbekistan.',
    },
    task: {
      ru: 'Собрать заявки художников со всего мира в одном месте и дать конкурсу достойное лицо.',
      uz: 'Butun dunyo rassomlari arizalarini bir joyda yig‘ish va tanlovga munosib qiyofa berish.',
      en: 'Collect entries from artists around the world in one place and give the contest a worthy face.',
    },
    built: {
      ru: 'Портал с номинациями, этапами, личным кабинетом участника и панелью для организаторов.',
      uz: 'Nominatsiyalar, bosqichlar, ishtirokchi kabineti va tashkilotchilar paneli bo‘lgan portal.',
      en: 'A portal with categories, stages, participant accounts and a panel for the organisers.',
    },
    inside: {
      ru: ['7 номинаций', 'Подача заявок онлайн', 'Кабинет участника', 'Панель организатора', 'RU и EN'],
      uz: ['7 nominatsiya', 'Onlayn ariza topshirish', 'Ishtirokchi kabineti', 'Tashkilotchi paneli', 'RU va EN'],
      en: ['7 categories', 'Online submissions', 'Participant account', 'Organiser panel', 'RU and EN'],
    },
    figures: [
      { value: '7', label: { ru: 'номинаций', uz: 'nominatsiya', en: 'categories' } },
      { value: '2', label: { ru: 'языка', uz: 'til', en: 'languages' } },
    ],
    preset: { kind: 'webapp', features: ['account', 'admin', 'langs'] },
  },
  {
    id: 'modulbino',
    name: 'ModulBino',
    url: 'https://modulbino.uz',
    kind: 'landing',
    tint: '#5B9BD5',
    term: { n: 24, unit: 'hour' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Лендинг компании модульного строительства. От брифа до запуска прошли сутки.',
      uz: 'Modul qurilish kompaniyasi landingi. Brifdan ishga tushirishgacha bir kun o‘tdi.',
      en: 'A landing page for a modular construction company. Brief to launch took one day.',
    },
    task: {
      ru: 'Быстро выйти в сеть с сайтом, который объясняет услуги и собирает заявки.',
      uz: 'Xizmatlarni tushuntiradigan va arizalar yig‘adigan sayt bilan tez internetga chiqish.',
      en: 'Get online fast with a site that explains the services and collects requests.',
    },
    built: {
      ru: 'Лендинг с услугами, преимуществами и формой заявки, готовый к поисковикам.',
      uz: 'Xizmatlar, afzalliklar va ariza formasi bo‘lgan, qidiruvga tayyor landing.',
      en: 'A search-ready landing page with services, advantages and a request form.',
    },
    inside: {
      ru: ['Презентация услуг', 'Форма заявки', 'Мобильная версия', 'SEO-структура'],
      uz: ['Xizmatlar taqdimoti', 'Ariza formasi', 'Mobil versiya', 'SEO tuzilma'],
      en: ['Service showcase', 'Request form', 'Mobile version', 'SEO structure'],
    },
    preset: { kind: 'landing', features: ['tg', 'langs'] },
  },
  {
    id: 'pitstop',
    name: 'PitStop',
    url: 'https://pitstop-one.netlify.app',
    kind: 'webapp',
    tint: '#8FB4E8',
    term: { n: 2, unit: 'month' },
    team: 4,
    stack: ['React', 'Node.js', 'MongoDB'],
    line: {
      ru: 'Веб-сервис для автосервиса: клиенты, машины, мастера и задачи в одном окне.',
      uz: 'Avtoservis uchun veb-servis: mijozlar, mashinalar, ustalar va vazifalar bitta oynada.',
      en: 'A web service for car repair shops: clients, cars, mechanics and tasks in one window.',
    },
    task: {
      ru: 'Заменить тетради и чаты автосервиса одной системой учёта.',
      uz: 'Avtoservisning daftar va chatlarini bitta hisob tizimiga almashtirish.',
      en: 'Replace a repair shop’s notebooks and chats with a single system.',
    },
    built: {
      ru: 'Система учёта клиентов, автомобилей и работ с расписанием мастеров.',
      uz: 'Mijozlar, avtomobillar va ishlar hisobi, ustalar jadvali bilan.',
      en: 'A system that tracks clients, cars and jobs, with a schedule for mechanics.',
    },
    inside: {
      ru: ['CRM', 'Учёт автомобилей', 'Расписание мастеров', 'Управление задачами'],
      uz: ['CRM', 'Avtomobillar hisobi', 'Ustalar jadvali', 'Vazifalarni boshqarish'],
      en: ['CRM', 'Vehicle records', 'Mechanic schedule', 'Task management'],
    },
    preset: { kind: 'webapp', features: ['crm', 'account', 'admin'] },
  },
  {
    id: 'mazzo',
    name: 'Mazzo Premium',
    url: 'https://mazzo-premium.netlify.app',
    kind: 'shop',
    tint: '#C5474C',
    term: { n: 3, unit: 'week' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Магазин премиального постельного белья с эстетикой хорошего отеля.',
      uz: 'Yaxshi mehmonxona estetikasidagi premium choyshablar do‘koni.',
      en: 'A premium bedding store with the look of a good hotel.',
    },
    task: {
      ru: 'Передать качество ткани через экран и довести до корзины.',
      uz: 'Mato sifatini ekran orqali yetkazish va savatgacha olib borish.',
      en: 'Convey the quality of the fabric through a screen and lead to the cart.',
    },
    built: {
      ru: 'Магазин с крупными фотографиями, каталогом и корзиной на нескольких языках.',
      uz: 'Yirik suratlar, katalog va savat bilan bir nechta tildagi do‘kon.',
      en: 'A multi-language store with large photos, a catalog and a cart.',
    },
    inside: {
      ru: ['Слайдер на первом экране', 'Каталог', 'Корзина', 'Несколько языков'],
      uz: ['Birinchi ekranda slayder', 'Katalog', 'Savat', 'Bir nechta til'],
      en: ['Hero slider', 'Catalog', 'Cart', 'Several languages'],
    },
    preset: { kind: 'shop', features: ['catalog', 'pay', 'langs'] },
  },
  {
    id: 'essenza',
    name: 'Essenza',
    url: 'https://perfume-demo.netlify.app',
    kind: 'shop',
    tint: '#E8924A',
    term: { n: 7, unit: 'day' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Сайт парфюмерного дистрибьютора: каталог, история бренда и форма заказа.',
      uz: 'Parfyumeriya distribyutori sayti: katalog, brend tarixi va buyurtma formasi.',
      en: 'A perfume distributor’s website: catalog, brand story and order form.',
    },
    task: {
      ru: 'Подать аромат, который нельзя понюхать, и принимать оптовые заказы.',
      uz: 'Hidlab bo‘lmaydigan atirni taqdim etish va ulgurji buyurtmalarni qabul qilish.',
      en: 'Present a fragrance you cannot smell and take wholesale orders.',
    },
    built: {
      ru: 'Сайт с каталогом продукции, историей бренда и формой оптового заказа.',
      uz: 'Mahsulotlar katalogi, brend tarixi va ulgurji buyurtma formasi bo‘lgan sayt.',
      en: 'A website with a product catalog, the brand story and a wholesale order form.',
    },
    inside: {
      ru: ['Каталог продукции', 'История бренда', 'Форма заказа', 'Несколько языков'],
      uz: ['Mahsulotlar katalogi', 'Brend tarixi', 'Buyurtma formasi', 'Bir nechta til'],
      en: ['Product catalog', 'Brand story', 'Order form', 'Several languages'],
    },
    preset: { kind: 'shop', features: ['catalog', 'langs', 'motion'] },
  },
  {
    id: 'luxlight',
    name: 'LuxLight',
    url: 'https://luxlight-demo.netlify.app',
    kind: 'landing',
    tint: '#4C8DFF',
    term: { n: 72, unit: 'hour' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Лендинг поставщика LED-освещения с каталогом решений и формой заявки.',
      uz: 'LED yoritish yetkazib beruvchisining yechimlar katalogi va ariza formali landingi.',
      en: 'A landing page for an LED lighting supplier with solutions and a request form.',
    },
    task: {
      ru: 'Объяснить технический продукт просто и собрать заявки от бизнеса.',
      uz: 'Texnik mahsulotni sodda tushuntirish va biznesdan arizalar yig‘ish.',
      en: 'Explain a technical product simply and collect requests from businesses.',
    },
    built: {
      ru: 'Сайт-презентация с продукцией, преимуществами, этапами работы и формой заявки.',
      uz: 'Mahsulotlar, afzalliklar, ish bosqichlari va ariza formasi bo‘lgan taqdimot sayti.',
      en: 'A presentation site with products, benefits, the work process and a request form.',
    },
    inside: {
      ru: ['Каталог продукции', 'Преимущества', 'Этапы работы', 'Форма заявки'],
      uz: ['Mahsulotlar katalogi', 'Afzalliklar', 'Ish bosqichlari', 'Ariza formasi'],
      en: ['Product showcase', 'Benefits', 'Work process', 'Request form'],
    },
    preset: { kind: 'landing', features: ['catalog', 'tg', 'motion'] },
  },
];

export const caseById = (id: string | undefined): Case | undefined => CASES.find(c => c.id === id);

/** Проекты, которые проходят через главную. */
export const FEATURED: CaseId[] = ['medicare', 'manaku', 'karolina', 'ecolife', 'bekhzod', 'modulbino'];

/** Порядок плиток в текстуре диска (src/assets/horizon/atlas.webp). Не менять без пересборки атласа. */
export const DISC_ORDER: CaseId[] = [
  'medicare',
  'manaku',
  'modulbino',
  'ecolife',
  'pitstop',
  'mazzo',
  'luxlight',
  'essenza',
  'bekhzod',
  'karolina',
];

export const host = (url: string) => new URL(url).host;
