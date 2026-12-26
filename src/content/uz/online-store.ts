import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Toshkentda onlayn do‘kon yaratish',
  lead: 'Katalog, savat, Payme, Click yoki Uzum orqali to‘lov va darhol Telegramga tushadigan buyurtmalar. O‘zbekistondagi biznes uchun boshidan oxirigacha o‘zimiz qilamiz.',
  seo: {
    title: 'Toshkentda onlayn do‘kon yaratish, {shop} dan — VANTA LAB',
    description:
      'O‘zbekistonda onlayn do‘konlar: katalog, savat, Payme, Click va Uzum to‘lovi, Telegramdagi buyurtmalar. Narxi {shop} dan, muddati {shopTerm}. Ishlayotgan misollar: Medicare, Manaku, Mazzo.',
  },
  before: {
    title: 'Tanishmi?',
    items: [
      'Narxni directda har kimga alohida yozamiz',
      'Kechasi so‘radi, javobni ertalab berdik',
      'Buyurtma qog‘ozga yozilgan edi, yo‘qoldi',
      'Omborda nima borligini bitta odam biladi',
    ],
    after: 'Do‘kon o‘zi javob beradi',
    text: 'Narx, o‘lcham va mavjudlik sahifada turadi. Xaridor tungi soat uchda ham bir daqiqada to‘laydi, siz esa buyurtmani Telegramda va boshqaruv panelida ko‘rasiz.',
  },
  demo: 'Kiyim do‘koni Moda, katalog va Payme to‘lovi',
  inside: {
    title: 'Ichida nima bor',
    items: [
      ['Katalog', 'Toifalar, filtrlar, o‘lchamlar, ranglar va qidiruv. Mahsulotlarni o‘zingiz, dasturchisiz qo‘shasiz.'],
      [
        'Savat va to‘lov',
        'Payme, Click, Uzum yoki qabul qilganda to‘lash. Qaysi birini tanlashni [to‘lov haqidagi qo‘llanmada](/guides/online-payments) ko‘rib chiqdik.',
      ],
      ['Buyurtmalar Telegramda', 'Yangi buyurtma chatga keladi: ism, telefon, tarkibi va summasi.'],
      ['Shaxsiy kabinet', 'Xaridor buyurtmalarini ko‘radi va istalganini takrorlay oladi.'],
      ['Boshqaruv paneli', 'Narxlar, qoldiqlar, chegirmalar va buyurtma holatlari bitta joyda o‘zgaradi.'],
      [
        'Uch til',
        'O‘zbek, rus va ingliz versiyalari alohida manzillarda turadi, shuning uchun do‘konni har bir tilda topishadi.',
      ],
    ],
  },
  works: 'Kirib ko‘rish mumkin bo‘lgan do‘konlar',
  price: {
    title: 'Onlayn do‘kon qancha turadi',
    text: 'Bu summaga katalog, savat, to‘lov, shaxsiy kabinet va boshqaruv paneli kiradi. Aniq smetani qisqa brifdan keyin, ish boshlanishidan oldin kelishamiz.',
    items: [
      ['Qancha mahsulot va variant', 'Yuzta oddiy mahsulotni yuklash o‘lchami, rangi va to‘plami bor yigirmatasidan tezroq.'],
      ['Nimaga ulash kerak', 'Ombor, kassa, CRM, yetkazib berish. Har bir ulanish ish qo‘shadi.'],
      ['Qanday dizayn kerak', 'Sokin vitrina animatsiya va 3D’dan tezroq tayyor bo‘ladi.'],
      ['Nechta til', 'Mahsulot kartochkalarini tarjima qilish ba’zan kod yozishdan ko‘proq vaqt oladi.'],
    ],
  },
  faq: [
    {
      q: 'Onlayn do‘konni qancha vaqtda qilasiz?',
      a: 'Muddati {shopTerm}. [Mazzo](/portfolio/mazzo) choyshab do‘koni 3 hafta, [Medicare](/portfolio/medicare) tibbiy mahsulotlar do‘koni 6 hafta, Payme to‘lovi va Telegram-boti bor [Manaku](/portfolio/manaku) esa 8 hafta oldi.',
    },
    {
      q: 'Qanday to‘lovni ulash mumkin?',
      a: 'Payme, Click, Uzum Bank va qabul qilganda to‘lash. YaTT yoki MChJ hamda to‘lov servisi bilan shartnoma kerak: uni siz imzolaysiz, biz ulaymiz.',
    },
    {
      q: 'Mahsulot va narxlarni o‘zim o‘zgartira olamanmi?',
      a: 'Ha. Buning uchun boshqaruv paneli bor: mahsulotlar, rasmlar, narxlar, qoldiqlar va buyurtmalar. Dasturchi kerak emas.',
    },
    {
      q: 'Internet-savdo haqidagi qonunda nima o‘zgardi?',
      a: '2026-yil 12-dekabrdan sotuvchi mahsulot va pulni qanday qaytarishni xaridorga oldindan tushuntirishi shart. Buning uchun do‘konda alohida sahifa qilamiz, qaytarish shartlarini esa o‘zingiz belgilaysiz.',
    },
    {
      q: 'Instagramim bor. Do‘kon nimaga kerak?',
      a: 'Instagram mahsulotni ko‘rsatadi, lekin savatni hisoblamaydi va to‘lov qabul qilmaydi. Do‘konni qidiruvda topishadi, u kechasi ham ishlaydi, havolasi esa profilingizda turadi.',
    },
  ],
};
export default text;
