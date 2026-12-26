import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Landing 24 soatdan',
  lead: 'Bitta tugmaga olib boradigan bitta sahifa: ariza, qo‘ng‘iroq yoki buyurtma. Dizayni brendingizga mos, arizalar esa Telegramga keladi.',
  seo: {
    title: 'Toshkentda landing yaratish, {landing} dan — VANTA LAB',
    description:
      'O‘zbekistonda landing sahifalar: brendga mos dizayn, mobil versiya, arizalar Telegramda. Narxi {landing} dan, muddati {landingTerm}. ModulBino landingini bir sutkada ishga tushirdik.',
  },
  before: {
    title: 'Tanishmi?',
    items: [
      'Reklama ertaga, olib boradigan joy yo‘q',
      'Mijozlar bir xil savolni qayta-qayta beradi',
      'Reklamadagi havola Instagramga olib boradi',
      'Qancha odam kelganini hech kim bilmaydi',
    ],
    after: 'Reklama tugmaga olib boradi',
    text: 'Odam taklif, narx, savollarga javob va bitta tugmani ko‘radi. Bir soniyadan keyin ariza Telegramingizda.',
  },
  demo: 'Ingliz tili kurslari Grow, yozilish va arizalar Telegramda',
  inside: {
    title: 'Ichida nima bor',
    items: [
      ['Birinchi ekran', 'Nimani, kimga va qanchaga taklif qilasiz. Pastga surmasdan ham darhol tushunarli.'],
      ['Savollarga javoblar', 'Directda so‘raladigan hamma narsa sahifada yozib qo‘yilgan.'],
      ['Bitta tugma', 'Qo‘ng‘iroq, Telegram yoki forma. Ariza to‘g‘ri chatga keladi.'],
      ['Brendga mos dizayn', 'Shablon va konstruktorlarsiz, o‘zimiz chizamiz.'],
      ['Avval telefon', 'Reklamadan telefon orqali kelishadi, shuning uchun ishni telefondan boshlaymiz.'],
      ['Hisoblagichlar', 'Yandex Metrica va Google Analytics odamlar qayerdan kelgani va nimani bosganini ko‘rsatadi.'],
    ],
  },
  works: 'Ochib ko‘rish mumkin bo‘lgan landinglar',
  price: {
    title: 'Landing qancha turadi',
    text: 'Bu summaga dizayn, telefon va kompyuterlar uchun verstka, SEO asosi va ishga tushirish kiradi. Aniq narxni qisqa brifdan keyin aytamiz.',
    items: [
      ['Sahifa uzunligi', 'Taklif va formami yoki katalog, sharhlar, xarita va hisob-kitob hammi.'],
      [
        'Matn va rasmlar',
        'Tayyor materiallar bilan bir sutka real muddat. Ularni yig‘ish kerak bo‘lsa, shuni ham hisobga olamiz.',
      ],
      ['Nechta til', 'Har bir tilning o‘z manzili bor va har birida hammasini qayta o‘qib chiqish kerak.'],
      ['Animatsiya', 'Yengil paydo bo‘lishdan tortib birinchi ekrandagi 3D’gacha.'],
    ],
  },
  faq: [
    {
      q: 'Rostdan ham bir sutkadami?',
      a: 'Rostdan. Uch tildagi [ModulBino](/portfolio/modulbino) landingi brifdan ishga tushirishgacha 24 soatda tayyor bo‘ldi. Buning uchun tayyor rasmlar, narxlar ro‘yxati va sizdan tez javoblar kerak.',
    },
    {
      q: 'Landing saytdan nimasi bilan farq qiladi?',
      a: 'Landing bitta harakatga olib boradi: qo‘ng‘iroq qilish, yozilish, sotib olish. Sayt kompaniya haqida to‘liq aytib beradi va ko‘p sahifadan iborat. Bitta reklama kampaniyasi uchun odatda landing yetadi.',
    },
    {
      q: 'Keyin undan do‘kon qilish mumkinmi?',
      a: 'Ha. Biz sahifani konstruktorda yig‘maymiz, kod yozamiz, shuning uchun unga katalog, to‘lov va shaxsiy kabinet qo‘shish mumkin.',
    },
    {
      q: 'Landingni Google’da topishadimi?',
      a: 'Kompaniya nomi bo‘yicha ha. «Toshkentda kvartira ta’miri» kabi umumiy so‘rovlarda bitta sahifaga qiyin: u yerda alohida xizmat sahifalari va maqolalar yordam beradi. Landing reklama va ijtimoiy tarmoqlar bilan birga eng yaxshi ishlaydi.',
    },
  ],
};
export default text;
