import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'O‘zbekistondagi biznes uchun Telegram-botlar',
  lead: 'Siz band bo‘lganingizda bot javob beradi, buyurtma oladi va sizga uzatadi. Mijoz hech narsa o‘rnatmaydi: Telegram unda allaqachon bor.',
  seo: {
    title: 'Toshkentda Telegram-bot yaratish, {bot} dan — VANTA LAB',
    description:
      'O‘zbekistondagi biznes uchun Telegram-botlar: avtojavoblar, buyurtma va arizalar, yozilish, Click va Payme to‘lovi, CRM’ga ulanish. Narxi {bot} dan, muddatini qisqa brifdan keyin aytamiz.',
  },
  before: {
    title: 'Tanishmi?',
    items: [
      '«Qancha?» savoliga kuniga qirq marta javob',
      'Tunda yetti kishi yozdi, ertalab biri qoldi',
      'Buyurtmani eski yozishmalardan qidiramiz',
      'Administrator band edi, mijoz ketib qoldi',
    ],
    after: 'Bot allaqachon javob berdi',
    text: 'Narx, manzil, yozilish va buyurtma kutmasdan. Murakkab savolni bot odamga uzatadi va suhbat davom etadi.',
  },
  demo: 'Gul yetkazish Lola uchun Telegram bot, katalog',
  inside: {
    title: 'Bot nima qila oladi',
    items: [
      ['O‘zi javob beradi', 'Narxlar, ish vaqti, manzil va ko‘p so‘raladigan savollar, o‘zbek va rus tillarida.'],
      ['Buyurtma oladi', 'Katalog, savat va yetkazish manzili chatning o‘zida.'],
      ['Vaqtga yozadi', 'Bo‘sh soatlarni ko‘rsatadi va tashrif haqida eslatadi.'],
      [
        'Arizalar haqida xabar beradi',
        'Saytdan kelgan ariza umumiy chatga tushadi, [Manaku](/portfolio/manaku) do‘konidagi kabi.',
      ],
      ['To‘lov qabul qiladi', 'Click va Payme botga ham ulanadi. Batafsil: [to‘lov haqida](/guides/online-payments).'],
      ['CRM’ga uzatadi', 'Buyurtma berilgan suhbat mijoz kartochkasiga aylanadi.'],
    ],
  },
  works: 'Arizalar haqida allaqachon xabar berayotgan bot',
  price: {
    title: 'Bot qancha turadi',
    text: 'Oddiy bot shu summadan boshlanadi: savollarga javob beradi va arizalarni uzatadi. Aniq narx va muddatni qisqa brifdan keyin aytamiz, ular ssenariyga bog‘liq.',
    items: [
      ['Nechta ssenariy', 'Javoblar va arizami yoki katalog, savat, yetkazib berish va qaytarish hammi.'],
      ['To‘lov kerakmi', 'YaTT yoki MChJ va to‘lov servisi bilan shartnoma kerak bo‘ladi.'],
      ['Nimaga ulash kerak', 'CRM, ombor, sayt, Google jadvallari.'],
      ['Matnlarni kim o‘zgartiradi', 'Yiliga bir marta bizdan so‘raysiz yoki har kuni panel orqali o‘zingiz o‘zgartirasiz.'],
    ],
  },
  faq: [
    {
      q: 'Bot yoki sayt: qaysi birini tanlash kerak?',
      a: 'Bot sizni allaqachon biladiganlarga qulay. Saytni esa sizni hali bilmaydiganlar qidiruvda va AI yordamchilar orqali topadi. Ko‘pincha ular birga ishlaydi: sayt olib keladi, bot xizmat ko‘rsatadi. Batafsil [qo‘llanmada](/guides/bot-or-website).',
    },
    {
      q: 'Bot uchun qancha vaqt kerak?',
      a: 'Ssenariyga bog‘liq, shuning uchun muddatni qisqa brifdan keyin aytamiz. Bot nima qilishi kerakligini yozing, qancha vaqt ketishini bir soat ichida aytamiz.',
    },
    {
      q: 'Bot o‘zbekcha gaplasha oladimi?',
      a: 'Ha, o‘zbek, rus va ingliz tillarida. Mijoz tilni birinchi xabarda tanlaydi.',
    },
    {
      q: 'Bot savolni tushunmasa nima bo‘ladi?',
      a: 'U odamni chaqiradi. Har qanday ssenariy boshi berk ko‘cha bilan emas, tirik odamning javobi bilan tugaydi.',
    },
  ],
};
export default text;
