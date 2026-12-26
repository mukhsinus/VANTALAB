import type { ServiceId } from '@/data/pricing';

/**
 * What the visitor may be doing for a living. `find` holds beginnings of words in Russian, Uzbek and English;
 * a trailing space means the whole word, a leading ~ means a weak hint that any other trade outweighs.
 */
export type TradeId =
  | 'coffee'
  | 'food'
  | 'sweets'
  | 'clinic'
  | 'beauty'
  | 'furniture'
  | 'building'
  | 'education'
  | 'travel'
  | 'auto'
  | 'fashion'
  | 'fitness'
  | 'flowers'
  | 'tech'
  | 'logistics'
  | 'law'
  | 'event'
  | 'agro'
  | 'any';

/** Background, ink, accent, soft, second. */
export type Palette = readonly [string, string, string, string, string];

export interface Trade {
  find: string;
  pal: Palette;
  /** What such a business usually starts with. */
  kind: ServiceId;
}

export const TRADES: Record<TradeId, Trade> = {
  coffee: {
    find: 'кофе,кофей,бариста,эспрессо,qahva,kofe,coffee,barista,espresso,roaster',
    pal: ['#2a1710', '#fff1e0', '#ff7a3c', '#53301f', '#ffd9b0'],
    kind: 'landing',
  },
  food: {
    find: "ресторан,кафе,пицц,суши,ролл,бургер,фастфуд,фаст-фуд,шашлы,плов,лагман,столовая,чайхан,еда ,еды ,кулинар,restoran,kafe,choyxona,oshxona,fast food,fastfood,burger,pitsa,lag'mon,osh ,taom,ovqat,restaurant,cafe,pizza,sushi,food,kebab",
    pal: ['#ffd02e', '#1c1508', '#e5341f', '#fff0ad', '#ffffff'],
    kind: 'landing',
  },
  sweets: {
    find: 'торт,конди,пекарн,выпеч,десерт,сладост,сладк,булочн,пирож,shirinlik,tort,nonvoy,novvoy,pishiriq,qandolat,desert,cake,baker,pastr,dessert,sweets,donut',
    pal: ['#ffc3da', '#3d0a22', '#e2205f', '#ffe4ee', '#fffafc'],
    kind: 'landing',
  },
  clinic: {
    find: 'клиник,стомат,врач,доктор,медиц,медцентр,аптек,зуб,диагност,лаборатор,ветеринар,klinika,stomatolog,shifokor,shifoxona,tibbiy,tish ,tishlar,dorixona,clinic,dental,dentist,doctor,pharmac,medical,hospital,vet ',
    pal: ['#0b6b74', '#effffc', '#b6ff5c', '#1d8791', '#ffffff'],
    kind: 'corporate',
  },
  beauty: {
    find: "красот,маникюр,ногт,барбер,космет,парикмах,визаж,ресниц,бров,массаж,спа ,эпиляц,go'zallik,sartarosh,manikyur,kosmet,massaj,barber,beauty,nail,spa ,hair,makeup,cosmet,lash",
    pal: ['#f7b3a4', '#3c0d12', '#c91c3b', '#fbd3c8', '#fff4ef'],
    kind: 'landing',
  },
  furniture: {
    find: 'мебел,кухни,кухонь,кухон,диван,кресл,шкаф,матрас,интерьер,двер,штор,ковр,mebel,divan,shkaf,matras,interyer,eshik,parda,gilam,furnitur,sofa,kitchen,interior,curtain,doors,carpet',
    pal: ['#44543a', '#f6f3e2', '#f4b13d', '#66775a', '#dfe6c6'],
    kind: 'shop',
  },
  building: {
    find: "строит,недвиж,новостро,застрой,квартир,~ремонт,архитект,бетон,кирпич,окна ,qurilish,kvartira,xonadon,ko'chmas,~ta'mir,me'mor,uy-joy,uy joy,beton,g'isht,construct,real estate,realt,renovat,architect,apartment,builder,concrete",
    pal: ['#1b3cff', '#ffffff', '#ffc60a', '#4a65ff', '#d6e1ff'],
    kind: 'corporate',
  },
  education: {
    find: "курсы,курсов,школ,обучен,обучающ,учеб,репетит,образован,академи,университ,детск,садик,~английск,kurs,maktab,o'quv,ta'lim,repetitor,akademiya,universitet,bog'cha,~ingliz,course,school,educat,training,academy,tutor,lessons,kindergarten,universit",
    pal: ['#ff6a26', '#200d03', '#200d03', '#ffa87c', '#fff3ea'],
    kind: 'corporate',
  },
  travel: {
    find: 'тур ,туры,туров,туриз,турист,тураг,отел,гостин,хостел,санатор,курорт,путешест,экскурс,гостевой,sayohat,mehmonxona,hostel,sanatoriy,dam olish,tur ,turlar,turizm,hotel,travel,resort,tour,guest house,guesthouse',
    pal: ['#93d4ff', '#06253c', '#ff5630', '#dcf1ff', '#136a4b'],
    kind: 'corporate',
  },
  auto: {
    find: 'авто,машин,шины,шиномонт,сто ,запчаст,тюнинг,мотоц,детейлинг,avto,mashina,shina,ehtiyot qism,moyka,motosikl,car ,cars,auto,garage,tire,tyre,detailing',
    pal: ['#101317', '#f3f5f7', '#e4ff33', '#2b313a', '#87919d'],
    kind: 'landing',
  },
  fashion: {
    find: "одежд,обув,плать,бутик,ателье,сумк,мода ,модн,ювелир,украшен,текстил,ткан,трикотаж,kiyim,poyabzal,ko'ylak,butik,libos,sumka,zargar,to'qima,tekstil,cloth,fashion,shoes,boutique,dress,jewel,apparel,textile",
    pal: ['#dfe2e6', '#0d0e10', '#ff3a1c', '#ffffff', '#b9bfc7'],
    kind: 'shop',
  },
  fitness: {
    find: 'фитнес,спорт,йог,тренаж,бокс,бассейн,fitnes,sport,yoga,boks,basseyn,gym,fitness,crossfit,swimming',
    pal: ['#c4fb3b', '#101705', '#4d6a00', '#e5ffa3', '#ffffff'],
    kind: 'landing',
  },
  flowers: {
    find: 'цветы,цветоч,цветов,букет,флор,растен,gul ,gullar,guldasta,buket,flower,florist,bouquet,plants',
    pal: ['#0e3b2c', '#fff6e8', '#ff86ab', '#245a46', '#ffd062'],
    kind: 'shop',
  },
  tech: {
    find: 'электрон,телефон,смартфон,техник,гаджет,компьют,ноутбук,электрик,elektron,telefon,smartfon,texnika,gadjet,kompyuter,noutbuk,electronic,phone,gadget,computer,laptop,appliance',
    pal: ['#0a0f2c', '#eaf0ff', '#37e2c9', '#1c2554', '#93a4ff'],
    kind: 'shop',
  },
  logistics: {
    find: 'логист,груз,перевоз,склад,курьер,экспорт,импорт,карго,logistik,yuk ,yuklar,tashish,ombor,kuryer,eksport,import,kargo,logistic,cargo,freight,warehouse,courier,shipping,export',
    pal: ['#e3eef2', '#082430', '#0c86ff', '#ffffff', '#ff8a1f'],
    kind: 'corporate',
  },
  law: {
    find: "юрист,юридич,адвокат,бухгалт,нотариус,аудит,консалт,страхов,финанс,налог,yurist,yuridik,advokat,buxgalter,notarius,audit,konsalting,sug'urta,moliya,soliq,lawyer,legal,law ,accounting,accountant,consult,insur,financ,tax ",
    pal: ['#e9ebe4', '#12241a', '#0d8250', '#ffffff', '#b9d8c4'],
    kind: 'corporate',
  },
  event: {
    find: "свадьб,свадеб,праздник,праздн,фотограф,фотостуд,видеос,мероприят,банкет,ивент,концерт,event,to'y,bayram,fotograf,fotostudiya,marosim,banket,konsert,wedding,photo,party,banquet,conference,concert",
    pal: ['#26104a', '#fff3dc', '#ffb514', '#4a2a7e', '#ff6f91'],
    kind: 'landing',
  },
  agro: {
    find: "ферм,агро,теплиц,удобрен,семена,урожай,овощ,фрукт,сухофрукт,fermer,agro,issiqxona,o'g'it,urug',sabzavot,meva,quruq meva,farm,greenhouse,fertili,seeds,harvest,vegetable,fruit",
    pal: ['#def3bd', '#15300a', '#3f951c', '#f4ffe2', '#ffb72b'],
    kind: 'corporate',
  },
  any: {
    find: '',
    pal: ['#e9eaec', '#08090a', '#e8304a', '#ffffff', '#9aa1ab'],
    kind: 'landing',
  },
};

/** Other moods for the same site: the visitor may prefer one of them. */
export const MOODS: Palette[] = [
  ['#ffffff', '#0b0c0e', '#1f5bff', '#edf1f7', '#ffc21a'],
  ['#0a0a0c', '#f4f5f7', '#ff4b2b', '#23252b', '#8b93a1'],
  ['#ffe45c', '#171302', '#e5341f', '#fff6c4', '#ffffff'],
  ['#0d4a3a', '#f3fff8', '#ffcf4a', '#1e6b56', '#ff8fa9'],
];

type Copy = readonly [title: string, text: string, button: string, one: string, two: string, three: string, four: string];
/** Prices in thousands of so‘m, or ready words where a price would make no sense. */
type Prices = readonly (number | readonly [string, string, string])[];

export const COPY: Record<TradeId, { ru: Copy; uz: Copy; en: Copy; price: Prices }> = {
  coffee: {
    ru: [
      'Кофе, за которым возвращаются',
      'Закажите по пути, заберите без очереди.',
      'Заказать кофе',
      'Капучино',
      'Раф',
      'Флэт уайт',
      'Чизкейк',
    ],
    uz: [
      'Yana kelgingiz keladigan qahva',
      'Yo‘lda buyurtma bering, navbatsiz oling.',
      'Buyurtma berish',
      'Kapuchino',
      'Raf',
      'Flet uayt',
      'Chizkeyk',
    ],
    en: [
      'Coffee worth coming back for',
      'Order on the way, skip the line.',
      'Order coffee',
      'Cappuccino',
      'Latte',
      'Flat white',
      'Cheesecake',
    ],
    price: [28, 32, 30, 35],
  },
  food: {
    ru: [
      'Ужин, ради которого собираются',
      'Меню, бронь стола и доставка в одном месте.',
      'Выбрать стол',
      'Плов',
      'Лагман',
      'Шашлык',
      'Самса',
    ],
    uz: [
      'Butun oila yig‘iladigan dasturxon',
      'Menyu, stol band qilish va yetkazib berish bir joyda.',
      'Stol tanlash',
      'Osh',
      'Lag‘mon',
      'Shashlik',
      'Somsa',
    ],
    en: [
      'Dinner worth getting together for',
      'Menu, table booking and delivery in one place.',
      'Book a table',
      'Plov',
      'Lagman',
      'Shashlik',
      'Samsa',
    ],
    price: [45, 42, 25, 12],
  },
  sweets: {
    ru: [
      'Торт, который запомнят гости',
      'Выберите начинку, размер и день.',
      'Собрать торт',
      'Медовик',
      'Наполеон',
      'Чизкейк',
      'Капкейки',
    ],
    uz: [
      'Mehmonlar eslab qoladigan tort',
      'Ta’mi, hajmi va kunini tanlang.',
      'Tort tanlash',
      'Asalli tort',
      'Napoleon',
      'Chizkeyk',
      'Kapkeyklar',
    ],
    en: [
      'The cake your guests remember',
      'Choose the filling, the size and the day.',
      'Build a cake',
      'Honey cake',
      'Napoleon',
      'Cheesecake',
      'Cupcakes',
    ],
    price: [180, 170, 190, 96],
  },
  clinic: {
    ru: [
      'Врач, который вас слышит',
      'Запись за минуту, напоминание придёт в Telegram.',
      'Записаться',
      'Консультация',
      'УЗИ',
      'Анализы',
      'Чек-ап',
    ],
    uz: [
      'Sizni eshitadigan shifokor',
      'Bir daqiqada yoziling, eslatma Telegram’ga keladi.',
      'Qabulga yozilish',
      'Konsultatsiya',
      'UZI',
      'Tahlillar',
      'Chekap',
    ],
    en: [
      'A doctor who listens',
      'Book in a minute, get a reminder in Telegram.',
      'Book a visit',
      'Consultation',
      'Ultrasound',
      'Lab tests',
      'Check-up',
    ],
    price: [150, 180, 90, 650],
  },
  beauty: {
    ru: [
      'Час, который принадлежит вам',
      'Мастер, услуга и время в три касания.',
      'Записаться',
      'Маникюр',
      'Укладка',
      'Окрашивание',
      'Брови',
    ],
    uz: [
      'Faqat o‘zingizga atalgan bir soat',
      'Usta, xizmat va vaqt uch bosishda.',
      'Yozilish',
      'Manikyur',
      'Soch turmagi',
      'Soch bo‘yash',
      'Qosh',
    ],
    en: [
      'An hour that is all yours',
      'Stylist, service and time in three taps.',
      'Book a time',
      'Manicure',
      'Blow-dry',
      'Colouring',
      'Brows',
    ],
    price: [150, 200, 600, 120],
  },
  furniture: {
    ru: [
      'Мебель по размеру вашего дома',
      'Выберите модель, цвет и размер.',
      'Открыть каталог',
      'Диван',
      'Кресло',
      'Стол',
      'Шкаф',
    ],
    uz: [
      'Uyingiz o‘lchamiga mos mebel',
      'Model, rang va o‘lchamni tanlang.',
      'Katalogni ochish',
      'Divan',
      'Kreslo',
      'Stol',
      'Shkaf',
    ],
    en: [
      'Furniture made to fit your home',
      'Choose a model, a colour and a size.',
      'Open the catalogue',
      'Sofa',
      'Armchair',
      'Table',
      'Wardrobe',
    ],
    price: [6900, 2400, 3200, 5500],
  },
  building: {
    ru: [
      'Дом, который сдают в срок',
      'Планировки, цены и ход стройки каждую неделю.',
      'Выбрать квартиру',
      '1 комната',
      '2 комнаты',
      '3 комнаты',
      'Пентхаус',
    ],
    uz: [
      'Vaqtida topshiriladigan uy',
      'Rejalar, narxlar va qurilish borishi har hafta.',
      'Xonadon tanlash',
      '1 xona',
      '2 xona',
      '3 xona',
      'Penthaus',
    ],
    en: [
      'Homes delivered on time',
      'Floor plans, prices and site progress every week.',
      'Choose a flat',
      '1 room',
      '2 rooms',
      '3 rooms',
      'Penthouse',
    ],
    price: [
      ['45 м²', '45 m²', '45 m²'],
      ['62 м²', '62 m²', '62 m²'],
      ['88 м²', '88 m²', '88 m²'],
      ['140 м²', '140 m²', '140 m²'],
    ],
  },
  education: {
    ru: [
      'Знания, которые пригодятся',
      'Пробный урок, расписание и оплата онлайн.',
      'Пробный урок',
      'Английский',
      'Математика',
      'Код',
      'Дизайн',
    ],
    uz: [
      'Hayotda asqotadigan bilim',
      'Sinov darsi, jadval va to‘lov onlayn.',
      'Sinov darsi',
      'Ingliz tili',
      'Matematika',
      'Dasturlash',
      'Dizayn',
    ],
    en: [
      'Skills you will actually use',
      'Trial lesson, timetable and payment online.',
      'Trial lesson',
      'English',
      'Maths',
      'Coding',
      'Design',
    ],
    price: [600, 500, 900, 850],
  },
  travel: {
    ru: [
      'Выходные в горах, а не в телефоне',
      'Даты, номера и цены без звонков.',
      'Выбрать даты',
      'Чимган',
      'Самарканд',
      'Бухара',
      'Хива',
    ],
    uz: [
      'Dam olish telefonda emas, tog‘da',
      'Sana, xona va narxlar qo‘ng‘iroqsiz.',
      'Sanani tanlash',
      'Chimyon',
      'Samarqand',
      'Buxoro',
      'Xiva',
    ],
    en: [
      'Weekends in the hills, not on the phone',
      'Dates, rooms and prices without a call.',
      'Choose dates',
      'Chimgan',
      'Samarkand',
      'Bukhara',
      'Khiva',
    ],
    price: [900, 1200, 1400, 1900],
  },
  auto: {
    ru: [
      'Машина готова к вашему приезду',
      'Запись на сервис и статус ремонта онлайн.',
      'Записать машину',
      'Масло',
      'Тормоза',
      'Диагностика',
      'Шины',
    ],
    uz: [
      'Siz kelguncha mashina tayyor',
      'Servisga yozilish va ta’mir holati onlayn.',
      'Mashinani yozdirish',
      'Moy',
      'Tormoz',
      'Diagnostika',
      'Shinalar',
    ],
    en: [
      'Your car is ready when you are',
      'Book a service and follow the repair online.',
      'Book a service',
      'Oil change',
      'Brakes',
      'Diagnostics',
      'Tyres',
    ],
    price: [320, 450, 150, 700],
  },
  fashion: {
    ru: [
      'Вещи, которые носят, а не хранят',
      'Новинки, размеры и примерка дома.',
      'Смотреть новинки',
      'Пальто',
      'Рубашка',
      'Джинсы',
      'Кеды',
    ],
    uz: [
      'Shkafda turib qolmaydigan kiyimlar',
      'Yangiliklar, o‘lchamlar va uyda kiyib ko‘rish.',
      'Yangi kolleksiya',
      'Palto',
      'Ko‘ylak',
      'Jinsi',
      'Krossovka',
    ],
    en: [
      'Clothes you wear, not store',
      'New arrivals, sizes and fitting at home.',
      'See what is new',
      'Coat',
      'Shirt',
      'Jeans',
      'Sneakers',
    ],
    price: [1290, 390, 520, 640],
  },
  fitness: {
    ru: [
      'Сильнее, чем вчера',
      'Расписание, тренеры и абонемент в телефоне.',
      'Первая тренировка',
      'Зал',
      'Йога',
      'Бокс',
      'С тренером',
    ],
    uz: [
      'Kechagidan kuchliroq',
      'Jadval, trenerlar va abonement telefonda.',
      'Birinchi mashg‘ulot',
      'Zal',
      'Yoga',
      'Boks',
      'Trener bilan',
    ],
    en: [
      'Stronger than yesterday',
      'Timetable, coaches and your pass on the phone.',
      'First session',
      'Gym',
      'Yoga',
      'Boxing',
      'With a coach',
    ],
    price: [350, 300, 400, 900],
  },
  flowers: {
    ru: [
      'Букет приедет раньше вас',
      'Соберите, подпишите и выберите час доставки.',
      'Выбрать букет',
      'Пионы',
      'Розы',
      'Тюльпаны',
      'Микс',
    ],
    uz: [
      'Guldasta sizdan oldin yetib boradi',
      'Tanlang, tabrik yozing, yetkazish soatini belgilang.',
      'Guldasta tanlash',
      'Pionlar',
      'Atirgullar',
      'Lolalar',
      'Aralash',
    ],
    en: [
      'The bouquet gets there first',
      'Pick it, sign it, choose the hour.',
      'Choose a bouquet',
      'Peonies',
      'Roses',
      'Tulips',
      'Mix',
    ],
    price: [280, 250, 180, 220],
  },
  tech: {
    ru: [
      'Техника, в которой разобрались за вас',
      'Сравнение, рассрочка и доставка.',
      'Подобрать',
      'Смартфон',
      'Ноутбук',
      'Наушники',
      'Часы',
    ],
    uz: [
      'Siz uchun saralangan texnika',
      'Solishtirish, bo‘lib to‘lash va yetkazib berish.',
      'Tanlab berish',
      'Smartfon',
      'Noutbuk',
      'Quloqchin',
      'Soat',
    ],
    en: [
      'Tech we have already compared',
      'Compare, split the payment, get it delivered.',
      'Help me choose',
      'Phone',
      'Laptop',
      'Headphones',
      'Watch',
    ],
    price: [4200, 8900, 690, 1500],
  },
  logistics: {
    ru: [
      'Груз виден на каждом километре',
      'Маршрут и цена за минуту.',
      'Рассчитать доставку',
      'Алматы',
      'Москва',
      'Стамбул',
      'Гуанчжоу',
    ],
    uz: [
      'Yuk har kilometrda ko‘rinib turadi',
      'Yo‘nalish va narx bir daqiqada.',
      'Narxni hisoblash',
      'Olmaota',
      'Moskva',
      'Istanbul',
      'Guanchjou',
    ],
    en: [
      'Follow your cargo every mile',
      'Route and price in a minute.',
      'Get a quote',
      'Almaty',
      'Moscow',
      'Istanbul',
      'Guangzhou',
    ],
    price: [
      ['2 дня', '2 kun', '2 days'],
      ['7 дней', '7 kun', '7 days'],
      ['9 дней', '9 kun', '9 days'],
      ['14 дней', '14 kun', '14 days'],
    ],
  },
  law: {
    ru: [
      'Документы без мелкого шрифта',
      'Опишите вопрос, специалист ответит сегодня.',
      'Задать вопрос',
      'Договоры',
      'Регистрация',
      'Налоги',
      'Споры',
    ],
    uz: [
      'Mayda harflarsiz hujjatlar',
      'Savolingizni yozing, mutaxassis bugun javob beradi.',
      'Savol berish',
      'Shartnomalar',
      'Ro‘yxatdan o‘tish',
      'Soliqlar',
      'Nizolar',
    ],
    en: [
      'Paperwork without the fine print',
      'Describe your question, a specialist replies today.',
      'Ask a question',
      'Contracts',
      'Registration',
      'Taxes',
      'Disputes',
    ],
    price: [500, 900, 700, 1500],
  },
  event: {
    ru: [
      'День, который пересматривают',
      'Свободные даты, пакеты и портфолио.',
      'Занять дату',
      'Съёмка',
      'Ведущий',
      'Декор',
      'Музыка',
    ],
    uz: [
      'Qayta-qayta ko‘riladigan kun',
      'Bo‘sh sanalar, paketlar va portfolio.',
      'Sanani band qilish',
      'Suratga olish',
      'Boshlovchi',
      'Dekor',
      'Musiqa',
    ],
    en: ['A day worth rewatching', 'Free dates, packages and portfolio.', 'Hold the date', 'Photo', 'Host', 'Decor', 'Music'],
    price: [3000, 4000, 6500, 2500],
  },
  agro: {
    ru: [
      'С поля на прилавок за день',
      'Оптовые цены и остатки каждый час.',
      'Запросить прайс',
      'Томаты',
      'Огурцы',
      'Зелень',
      'Клубника',
    ],
    uz: [
      'Daladan peshtaxtaga bir kunda',
      'Ulgurji narxlar va qoldiqlar har soatda.',
      'Narxlarni so‘rash',
      'Pomidor',
      'Bodring',
      'Ko‘katlar',
      'Qulupnay',
    ],
    en: [
      'From field to shelf in a day',
      'Wholesale prices and stock every hour.',
      'Get the price list',
      'Tomatoes',
      'Cucumbers',
      'Herbs',
      'Strawberries',
    ],
    price: [9, 7, 12, 28],
  },
  any: {
    ru: [
      'Понятно с первого экрана',
      'Напишите, чем занимаетесь, и сайт подстроится.',
      'Оставить заявку',
      'Услуга',
      'Услуга',
      'Услуга',
      'Услуга',
    ],
    uz: [
      'Birinchi ekrandanoq tushunarli',
      'Nima bilan shug‘ullanishingizni yozing, sayt moslashadi.',
      'Ariza qoldirish',
      'Xizmat',
      'Xizmat',
      'Xizmat',
      'Xizmat',
    ],
    en: [
      'Clear from the first screen',
      'Write what you do and the site adapts.',
      'Get in touch',
      'Service',
      'Service',
      'Service',
      'Service',
    ],
    price: [100, 200, 300, 400],
  },
};
