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
  /** Главная функция крупным планом. Снимок делает `npm run capture`, что показать — решает PLAN в скрипте. */
  detail?: { title: L; text: L };
  inside: L<string[]>;
  /** Только то, что можно пересчитать на самом сайте. Проценты роста и конверсии сюда не пишем: их никто не проверит. */
  figures?: { value: string | L; label: L }[];
  /** Одно действие на живом сайте, которое показывает работу лучше слов. Каждое проверено вживую на трёх языках. */
  check?: {
    /** Сразу нужная страница. */
    url: string | L;
    act: L;
    /** Строка, которую посетитель копирует и вставляет на том сайте. */
    paste?: L;
    /** Что он там увидит. Без чисел, которые завтра изменятся. */
    see: L;
  };
  /** Что отметить в расчёте, если человек нажал «Хочу похожий проект». */
  preset: { kind: ServiceId; features: FeatureId[] };
}

export const CASES: Case[] = [
  {
    id: 'medicare',
    name: 'Medicare',
    url: 'https://medicare.uz',
    kind: 'shop',
    tint: '#4A6BFF',
    term: { n: 6, unit: 'week' },
    team: 2,
    stack: ['Next.js', 'React', 'Node.js', 'PostgreSQL'],
    line: {
      ru: 'Оптовый магазин для клиник, где заказ пишут одной строкой, как обычную заявку.',
      uz: 'Klinikalar uchun ulgurji do‘kon: buyurtma oddiy arizadek bir qatorda yoziladi.',
      en: 'A wholesale store for clinics where an order is typed in one line, like a plain request.',
    },
    task: {
      ru: 'Дать клиникам, лабораториям и аптекам заказывать расходники без звонков и долгого поиска по каталогу.',
      uz: 'Klinika, laboratoriya va dorixonalarga sarf materiallarini qo‘ng‘iroqsiz va katalogda uzoq qidirmasdan buyurtma qilish imkonini berish.',
      en: 'Let clinics, labs and pharmacies order consumables without phone calls or long catalog searches.',
    },
    built: {
      ru: 'Магазин, который понимает обычный текст. Цены и наличие видны сразу, заказ оформляется в три шага.',
      uz: 'Oddiy matnni tushunadigan do‘kon. Narx va mavjudlik darhol ko‘rinadi, buyurtma uch qadamda rasmiylashtiriladi.',
      en: 'A store that understands plain text. Prices and stock are visible right away, and an order takes three steps.',
    },
    detail: {
      title: { ru: 'Заказ одной строкой', uz: 'Bir qatorda buyurtma', en: 'An order in one line' },
      text: {
        ru: 'Клиника пишет список так же, как в бумажной заявке. Сайт находит товары, ставит количество и сразу считает сумму.',
        uz: 'Klinika ro‘yxatni qog‘oz arizadagidek yozadi. Sayt mahsulotlarni topadi, miqdorni qo‘yadi va summani darhol hisoblaydi.',
        en: 'A clinic types the list just as it would on paper. The site finds the items, sets the quantities and adds up the total at once.',
      },
    },
    inside: {
      ru: ['Заказ обычным текстом', 'Заказ списком из Excel', '180+ товаров в 14 разделах', 'Наличие на складе', 'Личный кабинет', 'RU, UZ, EN'],
      uz: ['Oddiy matn bilan buyurtma', 'Excel ro‘yxati bilan buyurtma', '14 bo‘limda 180+ mahsulot', 'Ombordagi mavjudlik', 'Shaxsiy kabinet', 'RU, UZ, EN'],
      en: ['Orders in plain text', 'Orders from an Excel list', '180+ products in 14 sections', 'Stock availability', 'Customer account', 'RU, UZ, EN'],
    },
    figures: [
      { value: '180+', label: { ru: 'товаров', uz: 'mahsulot', en: 'products' } },
      { value: '14', label: { ru: 'разделов', uz: 'bo‘lim', en: 'sections' } },
      { value: '3', label: { ru: 'шага до заказа', uz: 'qadamda buyurtma', en: 'steps to order' } },
    ],
    check: {
      url: { ru: 'https://medicare.uz/ru', uz: 'https://medicare.uz/uz', en: 'https://medicare.uz/en' },
      act: {
        ru: 'Вставьте эту строку в поле заказа',
        uz: 'Shu qatorni buyurtma maydoniga qo‘ying',
        en: 'Paste this line into the order field',
      },
      paste: {
        ru: 'катетер 20G 50 шт, перчатки M 10 упаковок',
        uz: 'kateter 20G 50 dona, qo‘lqop M 10 quti',
        en: 'catheter 20G 50 pcs, gloves M 10 packs',
      },
      see: {
        ru: 'Сайт сам найдёт товары, поставит количество и посчитает сумму. По-узбекски и по-английски он понимает так же.',
        uz: 'Sayt mahsulotlarni o‘zi topadi, miqdorni qo‘yadi va summani hisoblaydi. Ruscha va inglizcha qatorni ham xuddi shunday tushunadi.',
        en: 'The site finds the items, sets the quantities and adds up the total. It reads Russian and Uzbek just as well.',
      },
    },
    preset: { kind: 'shop', features: ['catalog', 'account', 'crm', 'langs'] },
  },
  {
    id: 'manaku',
    name: 'Manaku',
    url: 'https://lux-furniture-demo.netlify.app',
    kind: 'shop',
    tint: '#2F9DBF',
    term: { n: 8, unit: 'week' },
    team: 2,
    stack: ['React', 'Node.js', 'MongoDB', 'Payme', 'Telegram Bot API'],
    line: {
      ru: 'Магазин мебельной фабрики: почти 300 моделей, которые легко выбрать по комнате, серии или типу.',
      uz: 'Mebel fabrikasi do‘koni: 300 ga yaqin modelni xona, seriya yoki turi bo‘yicha tanlash oson.',
      en: 'A furniture factory’s store: nearly 300 models, easy to pick by room, series or type.',
    },
    task: {
      ru: 'Показать мебель фабрики так, чтобы её выбрали и заказали, не приезжая в шоурум.',
      uz: 'Fabrika mebelini shourumga bormasdan tanlab, buyurtma qilinadigan qilib ko‘rsatish.',
      en: 'Show the factory’s furniture so well that people choose and order it without visiting a showroom.',
    },
    built: {
      ru: 'Магазин, где идут от комнаты к серии и от серии к предмету. О каждой заявке сообщает Telegram-бот.',
      uz: 'Xonadan seriyaga, seriyadan buyumga boriladigan do‘kon. Har bir ariza haqida Telegram-bot xabar beradi.',
      en: 'A store that leads from a room to a series and from a series to a single piece. A Telegram bot reports every request.',
    },
    detail: {
      title: { ru: 'Размер и цвет на выбор', uz: 'O‘lcham va rang tanlovi', en: 'A choice of size and colour' },
      text: {
        ru: 'На странице товара видны артикул, размеры и материал. Цвет берут из готовых декоров или просят любой из примерно 200 под заказ.',
        uz: 'Mahsulot sahifasida artikul, o‘lcham va material ko‘rinadi. Rang tayyor dekorlardan olinadi yoki 200 ga yaqin dekordan istalgani buyurtma qilinadi.',
        en: 'The product page shows the article number, sizes and material. Buyers take a stock finish or ask for any of about 200 made to order.',
      },
    },
    inside: {
      ru: ['Подбор по комнатам', '52 серии мебели', 'Размер и цвет на странице товара', 'Оплата через Payme', 'Telegram-бот для заявок', 'RU, UZ, EN'],
      uz: ['Xonalar bo‘yicha tanlash', '52 mebel seriyasi', 'Mahsulot sahifasida o‘lcham va rang', 'Payme orqali to‘lov', 'Arizalar uchun Telegram-bot', 'RU, UZ, EN'],
      en: ['Selection by room', '52 furniture series', 'Size and colour on the product page', 'Payme payments', 'Telegram bot for requests', 'RU, UZ, EN'],
    },
    figures: [
      { value: '52', label: { ru: 'серии мебели', uz: 'mebel seriyasi', en: 'furniture series' } },
      { value: '290+', label: { ru: 'моделей в каталоге', uz: 'katalogdagi model', en: 'models in the catalog' } },
      { value: '3', label: { ru: 'языка', uz: 'til', en: 'languages' } },
    ],
    check: {
      url: 'https://lux-furniture-demo.netlify.app/product/stol-pismennyy-ueclid-1',
      act: {
        ru: 'Поменяйте размер и цвет письменного стола',
        uz: 'Yozuv stolining o‘lchami va rangini o‘zgartiring',
        en: 'Change the size and colour of the desk',
      },
      see: {
        ru: 'Вариант собирается прямо на странице: размер, материал, декор. Редкий цвет можно попросить под заказ.',
        uz: 'Variant sahifaning o‘zida yig‘iladi: o‘lcham, material, dekor. Kamyob rangni buyurtma qilib so‘rash mumkin.',
        en: 'Your version comes together on the page: size, material, finish. A rare colour can be requested to order.',
      },
    },
    preset: { kind: 'shop', features: ['catalog', 'pay', 'tg', 'langs'] },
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
      ru: 'Салон красоты, который записывает клиентов сам: свободное время видно прямо на главной.',
      uz: 'Mijozlarni o‘zi yozadigan go‘zallik saloni: bo‘sh vaqt bosh sahifaning o‘zida ko‘rinadi.',
      en: 'A beauty salon that books clients by itself: free slots are right on the home page.',
    },
    task: {
      ru: 'Разгрузить администратора: пусть клиенты записываются сами и видят цену заранее.',
      uz: 'Administrator yukini kamaytirish: mijozlar o‘zi yozilsin va narxni oldindan ko‘rsin.',
      en: 'Take load off the front desk: let clients book themselves and see the price upfront.',
    },
    built: {
      ru: 'Сайт двух салонов с онлайн-записью. Клиент выбирает услугу, уровень мастера, салон и время, а цену знает до визита.',
      uz: 'Ikki salon uchun onlayn yozilishli sayt. Mijoz xizmat, usta darajasi, salon va vaqtni tanlaydi, narxni esa tashrifdan oldin biladi.',
      en: 'A website for two salons with online booking. Clients pick a service, a master level, a salon and a time, and know the price before the visit.',
    },
    detail: {
      title: { ru: 'Запись без звонка', uz: 'Qo‘ng‘iroqsiz yozilish', en: 'Booking without a call' },
      text: {
        ru: 'Услуга, салон и время собираются на одном экране вместе с ценой и длительностью. Остаются имя и телефон.',
        uz: 'Xizmat, salon va vaqt narx hamda davomiylik bilan bitta ekranda yig‘iladi. Faqat ism va telefon qoladi.',
        en: 'Service, salon and time come together on one screen with the price and duration. Only a name and a phone number are left.',
      },
    },
    inside: {
      ru: ['Свободное время на главной', 'Выбор услуги, салона и времени', 'Цены и длительность услуг', 'Уровень мастера на выбор', 'Два салона с картой', 'RU, UZ, EN'],
      uz: ['Bosh sahifada bo‘sh vaqt', 'Xizmat, salon va vaqtni tanlash', 'Xizmatlar narxi va davomiyligi', 'Usta darajasini tanlash', 'Xaritada ikki salon', 'RU, UZ, EN'],
      en: ['Free slots on the home page', 'Choice of service, salon and time', 'Service prices and durations', 'Choice of master level', 'Two salons on the map', 'RU, UZ, EN'],
    },
    figures: [
      { value: '2', label: { ru: 'салона в одной записи', uz: 'salon bitta yozilishda', en: 'salons in one booking' } },
      { value: '3', label: { ru: 'языка', uz: 'til', en: 'languages' } },
    ],
    check: {
      url: 'https://karolinabeauty.uz',
      act: {
        ru: 'Нажмите любое свободное время на главной',
        uz: 'Bosh sahifadagi istalgan bo‘sh vaqtni bosing',
        en: 'Press any free time on the home page',
      },
      see: {
        ru: 'Услуга, салон, дата и время подставятся сами, останутся имя и телефон. Салон настоящий, поэтому на этом шаге остановитесь.',
        uz: 'Xizmat, salon, sana va vaqt o‘zi qo‘yiladi, faqat ism va telefon qoladi. Salon haqiqiy, shuning uchun shu qadamda to‘xtang.',
        en: 'The service, salon, date and time fill themselves in, leaving a name and a phone number. The salon is real, so please stop there.',
      },
    },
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
      ru: 'Семейный курорт у Чарвака: гость видит свободные места, цену и дорогу до самых ворот.',
      uz: 'Chorvoq yaqinidagi oilaviy kurort: mehmon bo‘sh joylar, narx va darvozagacha yo‘lni ko‘radi.',
      en: 'A family resort near Charvak: guests see free places, prices and the way right to the gate.',
    },
    task: {
      ru: 'Показать курорт так, чтобы гость выбрал номер и понял, как доехать.',
      uz: 'Mehmon xona tanlab, qanday borishni tushunishi uchun kurortni ko‘rsatish.',
      en: 'Present the resort so a guest can pick a room and see how to get there.',
    },
    built: {
      ru: 'Сайт с бронированием и отдельной страницей пути: от трассы до ворот, с фотографией каждого поворота.',
      uz: 'Bron qilish va alohida yo‘l sahifasi bor sayt: trassadan darvozagacha, har bir burilish surati bilan.',
      en: 'A website with booking and a separate route page: from the highway to the gate, with a photo of every turn.',
    },
    detail: {
      title: { ru: 'Свободные места по датам', uz: 'Sanalar bo‘yicha bo‘sh joylar', en: 'Free places by date' },
      text: {
        ru: 'Гость ставит даты и видит, сколько мест осталось, сколько стоит ночь и какая нужна предоплата.',
        uz: 'Mehmon sanalarni qo‘yadi va nechta joy qolganini, bir kecha narxini va oldindan to‘lov miqdorini ko‘radi.',
        en: 'Guests set the dates and see how many places are left, the price per night and the deposit.',
      },
    },
    inside: {
      ru: ['Бронирование по датам', 'Цены и предоплата', 'Маршрут с фотографиями', 'Карта проезда', 'Рассказ о своём хозяйстве', 'RU, UZ, EN'],
      uz: ['Sanalar bo‘yicha bron', 'Narxlar va oldindan to‘lov', 'Suratli yo‘nalish', 'Yo‘l xaritasi', 'O‘z xo‘jaligi haqida hikoya', 'RU, UZ, EN'],
      en: ['Booking by date', 'Prices and deposit', 'Route with photos', 'Driving map', 'The story of the farm', 'RU, UZ, EN'],
    },
    check: {
      url: 'https://eco-life-etiqod.com/booking',
      act: {
        ru: 'Поставьте даты заезда и выезда',
        uz: 'Kelish va ketish sanalarini qo‘ying',
        en: 'Set the dates of arrival and departure',
      },
      see: {
        ru: 'Сразу видно, сколько мест свободно в эти дни, сколько стоит ночь и какая нужна предоплата.',
        uz: 'Shu kunlarda nechta joy bo‘shligi, bir kecha narxi va oldindan to‘lov miqdori darhol ko‘rinadi.',
        en: 'You see at once how many places are free on those days, the price per night and the deposit.',
      },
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
      ru: 'Портал, где художник загружает работы и правит черновик до последнего дня, а жюри ставит оценки онлайн.',
      uz: 'Rassom ishlarini yuklaydigan va qoralamani so‘nggi kungacha tahrirlaydigan, hakamlar esa onlayn baholaydigan portal.',
      en: 'A portal where artists upload their work and edit drafts until the last day, while the jury scores entries online.',
    },
    inside: {
      ru: ['7 номинаций', 'Кабинет участника', 'Черновики заявок', 'Загрузка видео и 3D-моделей', 'Оценки жюри онлайн', 'RU и EN'],
      uz: ['7 nominatsiya', 'Ishtirokchi kabineti', 'Ariza qoralamalari', 'Video va 3D-modellarni yuklash', 'Hakamlarning onlayn baholari', 'RU va EN'],
      en: ['7 categories', 'Participant account', 'Draft entries', 'Video and 3D model uploads', 'Online jury scoring', 'RU and EN'],
    },
    figures: [
      { value: '7', label: { ru: 'номинаций', uz: 'nominatsiya', en: 'categories' } },
      { value: '2', label: { ru: 'языка', uz: 'til', en: 'languages' } },
      { value: '21', label: { ru: 'призовое место', uz: 'sovrinli o‘rin', en: 'prizes' } },
    ],
    preset: { kind: 'webapp', features: ['account', 'admin', 'langs'] },
  },
  {
    id: 'modulbino',
    name: 'ModulBino',
    url: 'https://modulbino.uz',
    kind: 'landing',
    tint: '#8CCB4B',
    term: { n: 24, unit: 'hour' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Лендинг компании модульного строительства. От брифа до запуска прошли сутки.',
      uz: 'Modul qurilish kompaniyasi landingi. Brifdan ishga tushirishgacha bir kun o‘tdi.',
      en: 'A landing page for a modular construction company. Brief to launch took one day.',
    },
    task: {
      ru: 'Быстро выйти в сеть с сайтом, который показывает продукцию и приводит звонки.',
      uz: 'Mahsulotni ko‘rsatadigan va qo‘ng‘iroqlar olib keladigan sayt bilan tez internetga chiqish.',
      en: 'Get online fast with a site that shows the products and brings in calls.',
    },
    built: {
      ru: 'Лендинг на трёх языках: девять видов продукции, сильные стороны компании и телефоны, по которым звонят одним нажатием.',
      uz: 'Uch tildagi landing: to‘qqiz turdagi mahsulot, kompaniyaning kuchli tomonlari va bir bosishda qo‘ng‘iroq qilinadigan telefonlar.',
      en: 'A landing page in three languages: nine kinds of products, the company’s strengths and phone numbers that dial in one tap.',
    },
    inside: {
      ru: ['9 видов продукции', 'Звонок в одно касание', 'Мобильная версия', 'RU, UZ, EN'],
      uz: ['9 turdagi mahsulot', 'Bir bosishda qo‘ng‘iroq', 'Mobil versiya', 'RU, UZ, EN'],
      en: ['9 kinds of products', 'One-tap call', 'Mobile version', 'RU, UZ, EN'],
    },
    figures: [
      { value: '9', label: { ru: 'видов продукции', uz: 'turdagi mahsulot', en: 'kinds of products' } },
      { value: '3', label: { ru: 'языка', uz: 'til', en: 'languages' } },
    ],
    check: {
      url: 'https://modulbino.uz',
      act: {
        ru: 'Откройте с телефона и нажмите UZ',
        uz: 'Telefondan oching va RU ni bosing',
        en: 'Open it on a phone and press RU or UZ',
      },
      see: {
        ru: 'Вся страница, от заголовка до девяти видов продукции, сразу заговорит по-узбекски.',
        uz: 'Sarlavhadan to‘qqiz turdagi mahsulotgacha butun sahifa darhol rus tiliga o‘tadi.',
        en: 'The whole page, from the heading to the nine kinds of products, switches language at once.',
      },
    },
    preset: { kind: 'landing', features: ['tg', 'langs'] },
  },
  {
    id: 'pitstop',
    name: 'PitStop',
    url: 'https://pitstop-one.netlify.app',
    kind: 'webapp',
    tint: '#F0BA2E',
    term: { n: 2, unit: 'month' },
    team: 4,
    stack: ['React', 'Node.js', 'MongoDB'],
    line: {
      ru: 'Веб-сервис для автомастерских: клиент записывается сам, мастерская ведёт машины и расписание.',
      uz: 'Avtoservislar uchun veb-servis: mijoz o‘zi yoziladi, ustaxona mashinalar va jadvalni yuritadi.',
      en: 'A web service for car repair shops: clients book themselves, the shop runs its cars and schedule.',
    },
    task: {
      ru: 'Заменить тетради и чаты автосервиса одной системой учёта.',
      uz: 'Avtoservisning daftar va chatlarini bitta hisob tizimiga almashtirish.',
      en: 'Replace a repair shop’s notebooks and chats with a single system.',
    },
    built: {
      ru: 'Рабочий стол мастерской: машины в ремонте, записи на сегодня, срочные заказы и загрузка каждого мастера.',
      uz: 'Ustaxona ish stoli: ta’mirdagi mashinalar, bugungi yozuvlar, shoshilinch buyurtmalar va har bir ustaning bandligi.',
      en: 'A dashboard for the shop: cars under repair, today’s appointments, urgent jobs and every mechanic’s workload.',
    },
    detail: {
      title: { ru: 'Сторона клиента', uz: 'Mijoz tomoni', en: 'The client’s side' },
      text: {
        ru: 'Клиент ищет автосервис в своём городе, сравнивает рейтинг, услуги и цены и записывается на удобное время.',
        uz: 'Mijoz o‘z shahridan avtoservis qidiradi, reyting, xizmatlar va narxlarni solishtiradi va qulay vaqtga yoziladi.',
        en: 'Clients look for a repair shop in their city, compare ratings, services and prices, and book a convenient time.',
      },
    },
    inside: {
      ru: ['Карточки машин в ремонте', 'Статус каждого заказа', 'Расписание мастеров', 'Поиск сервиса по городу', 'Онлайн-запись', 'Рейтинги и цены'],
      uz: ['Ta’mirdagi mashinalar kartalari', 'Har bir buyurtma holati', 'Ustalar jadvali', 'Shahar bo‘yicha servis qidiruvi', 'Onlayn yozilish', 'Reyting va narxlar'],
      en: ['Cards for cars under repair', 'A status for every job', 'Mechanic schedule', 'Shop search by city', 'Online booking', 'Ratings and prices'],
    },
    check: {
      url: 'https://pitstop-one.netlify.app',
      act: {
        ru: 'Впишите город в строку поиска',
        uz: 'Qidiruv qatoriga shaharni yozing',
        en: 'Type a city into the search field',
      },
      paste: { ru: 'Tashkent', uz: 'Tashkent', en: 'Tashkent' },
      see: {
        ru: 'Останутся автосервисы Ташкента: рейтинг, услуги, уровень цен и запись. Рядом в меню рабочий стол самой мастерской.',
        uz: 'Faqat Toshkent avtoservislari qoladi: reyting, xizmatlar, narx darajasi va yozilish. Menyuda ustaxonaning ish stoli ham bor.',
        en: 'Only the shops in Tashkent stay: rating, services, price level and booking. The shop’s own dashboard is next to it in the menu.',
      },
    },
    preset: { kind: 'webapp', features: ['crm', 'booking', 'account', 'admin'] },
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
      ru: 'Магазин с крупными фотографиями, каталогом, избранным и корзиной на трёх языках.',
      uz: 'Yirik suratlar, katalog, sevimlilar va savat bilan uch tildagi do‘kon.',
      en: 'A store in three languages with large photos, a catalog, favourites and a cart.',
    },
    inside: {
      ru: ['Каталог', 'Избранное', 'Корзина', 'Регистрация', 'Карусель на первом экране', 'RU, UZ, EN'],
      uz: ['Katalog', 'Sevimlilar', 'Savat', 'Ro‘yxatdan o‘tish', 'Birinchi ekranda karusel', 'RU, UZ, EN'],
      en: ['Catalog', 'Favourites', 'Cart', 'Sign-up', 'Hero carousel', 'RU, UZ, EN'],
    },
    preset: { kind: 'shop', features: ['catalog', 'pay', 'langs'] },
  },
  {
    id: 'essenza',
    name: 'Essenza',
    url: 'https://perfume-demo.netlify.app',
    kind: 'corporate',
    tint: '#F08A2C',
    term: { n: 7, unit: 'day' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Сайт оптового поставщика парфюмерии: каталог с поиском и понятные условия.',
      uz: 'Ulgurji parfyumeriya yetkazib beruvchisi sayti: qidiruvli katalog va tushunarli shartlar.',
      en: 'A wholesale perfume supplier’s website: a searchable catalog and clear terms.',
    },
    task: {
      ru: 'Подать аромат, который нельзя понюхать, и говорить сразу с оптовыми покупателями.',
      uz: 'Hidlab bo‘lmaydigan atirni taqdim etish va to‘g‘ridan-to‘g‘ri ulgurji xaridorlar bilan gaplashish.',
      en: 'Present a fragrance you cannot smell and speak directly to wholesale buyers.',
    },
    built: {
      ru: 'Тёмная витрина с крупными флаконами, разделом брендов и преимуществами поставщика на трёх языках.',
      uz: 'Yirik flakonlar, brendlar bo‘limi va yetkazib beruvchining afzalliklari bilan uch tildagi to‘q vitrina.',
      en: 'A dark showcase in three languages with large bottles, a brand section and the supplier’s strengths.',
    },
    detail: {
      title: { ru: 'Каталог для оптовика', uz: 'Ulgurji xaridor uchun katalog', en: 'A catalog for wholesale' },
      text: {
        ru: 'Поиск по названию, а на каждой карточке бренд и минимальная партия: условия понятны без звонка.',
        uz: 'Nomi bo‘yicha qidiruv, har bir kartada brend va minimal partiya: shartlar qo‘ng‘iroqsiz tushunarli.',
        en: 'Search by name, with the brand and the minimum batch on every card: the terms are clear without a call.',
      },
    },
    inside: {
      ru: ['Каталог с поиском', 'Минимальная партия на карточке', 'Раздел брендов', 'RU, UZ, EN'],
      uz: ['Qidiruvli katalog', 'Kartada minimal partiya', 'Brendlar bo‘limi', 'RU, UZ, EN'],
      en: ['Searchable catalog', 'Minimum batch on every card', 'Brand section', 'RU, UZ, EN'],
    },
    check: {
      url: 'https://perfume-demo.netlify.app/catalog',
      act: {
        ru: 'Впишите название в поиск каталога',
        uz: 'Katalog qidiruviga nomni yozing',
        en: 'Type a name into the catalog search',
      },
      paste: { ru: 'dior', uz: 'dior', en: 'dior' },
      see: {
        ru: 'Останутся только эти ароматы, и на каждой карточке видна минимальная партия.',
        uz: 'Faqat shu atirlar qoladi, har bir kartada minimal partiya ko‘rinadi.',
        en: 'Only those fragrances stay, with the minimum batch on every card.',
      },
    },
    preset: { kind: 'corporate', features: ['catalog', 'langs', 'motion'] },
  },
  {
    id: 'luxlight',
    name: 'LuxLight',
    url: 'https://luxlight-demo.netlify.app',
    kind: 'landing',
    tint: '#2E9BFF',
    term: { n: 72, unit: 'hour' },
    team: 2,
    stack: ['React', 'Tailwind CSS'],
    line: {
      ru: 'Лендинг поставщика LED-освещения: продукция с характеристиками, светлая и тёмная тема.',
      uz: 'LED yoritish yetkazib beruvchisi landingi: ko‘rsatkichli mahsulotlar, yorug‘ va qorong‘i mavzu.',
      en: 'A landing page for an LED lighting supplier: products with specs, light and dark themes.',
    },
    task: {
      ru: 'Объяснить технический продукт просто и вызвать доверие у бизнеса.',
      uz: 'Texnik mahsulotni sodda tushuntirish va biznes ishonchini qozonish.',
      en: 'Explain a technical product simply and earn the trust of businesses.',
    },
    built: {
      ru: 'Презентация услуг и продукции, где мощность и световой поток указаны прямо на карточках.',
      uz: 'Quvvat va yorug‘lik oqimi kartalarning o‘zida ko‘rsatilgan xizmat va mahsulotlar taqdimoti.',
      en: 'A presentation of services and products, with power and luminous flux right on the cards.',
    },
    inside: {
      ru: ['Продукция с характеристиками', 'Услуги', 'Преимущества', 'Светлая и тёмная тема'],
      uz: ['Ko‘rsatkichli mahsulotlar', 'Xizmatlar', 'Afzalliklar', 'Yorug‘ va qorong‘i mavzu'],
      en: ['Products with specs', 'Services', 'Benefits', 'Light and dark themes'],
    },
    check: {
      url: 'https://luxlight-demo.netlify.app',
      act: {
        ru: 'Нажмите на солнце в шапке сайта',
        uz: 'Sayt tepasidagi quyoshni bosing',
        en: 'Press the sun in the header',
      },
      see: {
        ru: 'Сайт целиком станет тёмным, как шоурум с выключенным светом, и каждая страница останется читаемой.',
        uz: 'Butun sayt chirog‘i o‘chirilgan shourumdek qorong‘ilashadi, har bir sahifa esa o‘qishga qulay qoladi.',
        en: 'The whole site goes dark, like a showroom with the lights off, and every page stays readable.',
      },
    },
    preset: { kind: 'landing', features: ['catalog', 'tg', 'motion'] },
  },
];

export const caseById = (id: string | undefined): Case | undefined => CASES.find(c => c.id === id);

/** Проекты, которые проходят через главную. */
export const FEATURED: CaseId[] = ['medicare', 'manaku', 'karolina', 'ecolife', 'bekhzod', 'modulbino'];

/** Проекты, где работу сайта видно с первого же действия. Идут блоком на главной. */
export const PROVEN: CaseId[] = ['medicare', 'karolina', 'ecolife', 'pitstop'];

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

/** Подпись ссылки на проект: свой домен показываем как есть, служебный адрес хостинга клиенту ничего не скажет. */
export const siteLabel = (c: Case, open: string) => {
  const { host } = new URL(c.url);
  return host.endsWith('.netlify.app') ? open : host;
};
