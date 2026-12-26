import type { Lang } from '@/i18n';
import type { CaseId } from '@/data/cases';
import type { TradeId } from './trades';

type Words = {
  nav: [string, string];
  catalog: string;
  booking: string;
  pick: string;
  booked: string;
  goods: string;
  pay: string;
  payDo: string;
  paid: string;
  hello: string;
  orders: string;
  bonus: string;
  lead: string;
  form: string;
  phone: string;
  send: string;
  sent: string;
  stages: [string, string, string];
  statuses: [string, string, string];
  admin: string;
  saved: string;
  search: string;
  today: string;
  days: string[];
  people: [string, string, string, string];
  you: string;
  address: string;
  chat: string;
};

/** Everything the visitor's future site says about itself, whatever the trade. */
export const WORDS: Record<Lang, Words> = {
  ru: {
    nav: ['О нас', 'Контакты'],
    catalog: 'Каталог',
    booking: 'Запись',
    pick: 'Выберите время',
    booked: 'Вы записаны',
    goods: 'Выбирают чаще всего',
    pay: 'К оплате',
    payDo: 'Оплатить',
    paid: 'Оплачено',
    hello: 'Здравствуйте, Азиза',
    orders: 'Заказы',
    bonus: 'Бонусы',
    lead: 'Новая заявка',
    form: 'Оставьте номер, мы перезвоним',
    phone: '+998 90 123 45 67',
    send: 'Отправить',
    sent: 'Отправлено',
    stages: ['Новые', 'В работе', 'Готово'],
    statuses: ['Новый', 'Оплачен', 'Готов'],
    admin: 'Админка',
    saved: 'Цена обновлена на сайте',
    search: 'Поиск',
    today: 'Сегодня',
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    people: ['Азиза', 'Тимур', 'Дильноза', 'Рустам'],
    you: 'Ваш бренд',
    address: 'vash-sait.uz',
    chat: 'бот',
  },
  uz: {
    nav: ['Biz haqimizda', 'Aloqa'],
    catalog: 'Katalog',
    booking: 'Yozilish',
    pick: 'Vaqtni tanlang',
    booked: 'Siz yozildingiz',
    goods: 'Eng ko‘p tanlanadi',
    pay: 'To‘lov',
    payDo: 'To‘lash',
    paid: 'To‘landi',
    hello: 'Assalomu alaykum, Aziza',
    orders: 'Buyurtmalar',
    bonus: 'Bonuslar',
    lead: 'Yangi ariza',
    form: 'Raqamingizni qoldiring, qo‘ng‘iroq qilamiz',
    phone: '+998 90 123 45 67',
    send: 'Yuborish',
    sent: 'Yuborildi',
    stages: ['Yangi', 'Jarayonda', 'Tayyor'],
    statuses: ['Yangi', 'To‘langan', 'Tayyor'],
    admin: 'Admin panel',
    saved: 'Narx saytda yangilandi',
    search: 'Qidirish',
    today: 'Bugun',
    days: ['Ya', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'],
    people: ['Aziza', 'Temur', 'Dilnoza', 'Rustam'],
    you: 'Brendingiz',
    address: 'saytingiz.uz',
    chat: 'bot',
  },
  en: {
    nav: ['About', 'Contact'],
    catalog: 'Catalogue',
    booking: 'Booking',
    pick: 'Choose a time',
    booked: 'You are booked',
    goods: 'Picked most often',
    pay: 'To pay',
    payDo: 'Pay',
    paid: 'Paid',
    hello: 'Hello, Aziza',
    orders: 'Orders',
    bonus: 'Bonuses',
    lead: 'New request',
    form: 'Leave your number, we will call back',
    phone: '+998 90 123 45 67',
    send: 'Send',
    sent: 'Sent',
    stages: ['New', 'In progress', 'Done'],
    statuses: ['New', 'Paid', 'Ready'],
    admin: 'Admin panel',
    saved: 'The price on the site is updated',
    search: 'Search',
    today: 'Today',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    people: ['Aziza', 'Timur', 'Dilnoza', 'Rustam'],
    you: 'Your brand',
    address: 'your-site.uz',
    chat: 'bot',
  },
};

/** What stands in the header while the visitor has not said the name. */
export const LABEL: Record<Exclude<TradeId, 'any'>, Record<Lang, string>> = {
  coffee: { ru: 'Кофейня', uz: 'Qahvaxona', en: 'Coffee shop' },
  food: { ru: 'Ресторан', uz: 'Restoran', en: 'Restaurant' },
  sweets: { ru: 'Кондитерская', uz: 'Qandolatxona', en: 'Bakery' },
  clinic: { ru: 'Клиника', uz: 'Klinika', en: 'Clinic' },
  beauty: { ru: 'Салон красоты', uz: 'Go‘zallik saloni', en: 'Beauty salon' },
  furniture: { ru: 'Мебель', uz: 'Mebel', en: 'Furniture' },
  building: { ru: 'Стройка', uz: 'Qurilish', en: 'Construction' },
  education: { ru: 'Учебный центр', uz: 'O‘quv markaz', en: 'School' },
  travel: { ru: 'Отель и туры', uz: 'Mehmonxona', en: 'Travel' },
  auto: { ru: 'Автосервис', uz: 'Avtoservis', en: 'Car service' },
  fashion: { ru: 'Одежда', uz: 'Kiyim', en: 'Fashion' },
  fitness: { ru: 'Фитнес', uz: 'Fitnes', en: 'Fitness' },
  flowers: { ru: 'Цветы', uz: 'Gullar', en: 'Flowers' },
  tech: { ru: 'Электроника', uz: 'Elektronika', en: 'Electronics' },
  logistics: { ru: 'Логистика', uz: 'Logistika', en: 'Logistics' },
  law: { ru: 'Консалтинг', uz: 'Konsalting', en: 'Consulting' },
  event: { ru: 'Праздники', uz: 'Bayramlar', en: 'Events' },
  agro: { ru: 'Агро', uz: 'Agro', en: 'Agro' },
};

/** A visitor who came from a case sees a site of the same trade. */
export const CASE_TRADE: Record<CaseId, TradeId> = {
  medicare: 'clinic',
  manaku: 'furniture',
  karolina: 'beauty',
  ecolife: 'travel',
  bekhzod: 'education',
  modulbino: 'building',
  pitstop: 'auto',
  mazzo: 'food',
  essenza: 'beauty',
  luxlight: 'furniture',
};

/** 28 → «28 000 сум». */
export function som(thousands: number, lang: Lang): string {
  const n = `${String(thousands).replace(/\B(?=(\d{3})+$)/g, lang === 'en' ? ',' : '\u00a0')}${lang === 'en' ? ',' : '\u00a0'}000`;
  return lang === 'ru' ? `${n}\u00a0сум` : lang === 'uz' ? `${n}\u00a0so‘m` : `UZS\u00a0${n}`;
}
