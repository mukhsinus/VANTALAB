import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Startap uchun MVP 1–3 haftada',
  lead: 'Mahsulotning mijozlarga berish va investorga ko‘rsatish mumkin bo‘lgan birinchi ishlaydigan versiyasi. Oxirigacha yetkazilgan bitta asosiy funksiya.',
  seo: {
    title: 'O‘zbekistonda startap uchun MVP yaratish, {webapp} dan — VANTA LAB',
    description:
      'MVP’ni 1–3 haftada qilamiz: ro‘yxatdan o‘tish, asosiy funksiya va admin panelga ega veb-servis. Narxi {webapp} dan. Kodbekhzod tanlovi portali 2 haftada ishga tushdi.',
  },
  before: {
    title: 'Tanishmi?',
    items: [
      'G‘oya yarim yildan beri taqdimotda yotibdi',
      'Investor «aytmang, ko‘rsating» deydi',
      'Funksiyalar ro‘yxati uch betga cho‘zildi',
      'O‘xshash servisni boshqalar ochib bo‘ldi',
    ],
    after: 'Undan allaqachon foydalanishyapti',
    text: 'Birinchi odamlar ro‘yxatdan o‘tadi, bosib ko‘radi, adashadi va nima yetishmasligini aytadi. Keyingi qarorni taxminga emas, ularning harakatlariga qarab qabul qilasiz.',
  },
  demo: 'Ovqat yetkazib berish Dasturxon, shaxsiy kabinet va to‘lov',
  inside: {
    title: 'Birinchi versiyaga nimalar kiradi',
    items: [
      ['Bitta asosiy funksiya', 'Odamlar aynan shuning uchun keladi. Qolgani ro‘yxatda o‘z navbatini kutadi.'],
      ['Ro‘yxatdan o‘tish va kirish', 'Har bir foydalanuvchining o‘z kabineti va o‘z ma’lumotlari bor.'],
      ['Admin panel', 'Kim kelgani va nima qilganini ko‘rasiz, istalgan narsani to‘g‘rilay olasiz.'],
      ['Kerak bo‘lsa, to‘lov', 'Payme, Click yoki Uzum. Eng muhimini tekshirish uchun: odamlar pul to‘lashga tayyormi.'],
      ['«Bu hali qoralama» demaydigan dizayn', 'Birinchi versiya kichik, lekin tayyor mahsulotdek ko‘rinadi.'],
      [
        'Rivojlantirsa bo‘ladigan kod',
        'React, Node.js va oddiy ma’lumotlar bazasi. Ikkinchi versiyani noldan boshlash shart emas.',
      ],
    ],
  },
  works: 'Ishga tushirilgan servislar',
  price: {
    title: 'MVP qancha turadi',
    text: 'Ro‘yxat qancha qisqa bo‘lsa, ishga tushirish shuncha yaqin. Birinchi versiya usiz ham yashay oladigan hamma narsani birga o‘chiramiz va aniq summani ish boshlanishidan oldin aytamiz.',
    items: [
      ['Nechta rol bor', 'Faqat xaridormi yoki sotuvchi, kuryer va moderator hammi.'],
      ['To‘lov kerakmi', 'Vaqt faqat kodga emas, to‘lov servisi bilan shartnomaga ham ketadi.'],
      ['Dizayn bormi', 'Tayyor maketlar ishni tezlashtiradi. Bo‘lmasa, o‘zimiz chizamiz.'],
      ['Oddiy ekranlardan murakkabroq nima bor', 'Xarita, video, 3D, bildirishnomalar: har biri ish qo‘shadi.'],
    ],
  },
  faq: [
    {
      q: 'MVP nima?',
      a: 'Minimal ishlaydigan mahsulot: faqat eng asosiysi ishlaydigan birinchi versiya. U katta mablag‘ sarflashdan oldin g‘oyani tirik odamlarda tekshirish uchun kerak.',
    },
    {
      q: 'Rostdan ham 1–3 haftada ulgurasizmi?',
      a: 'Birinchi versiyada bitta asosiy funksiya bo‘lsa, ha. Ishtirokchi kabineti, ishlarni yuklash va hakamlar baholari bor [Kodbekhzod](/portfolio/bekhzod) portalini ikki kishi 2 haftada qildik. Kattaroq servis, [PitStop](/portfolio/pitstop), 2 oy oldi.',
    },
    {
      q: 'Menda faqat g‘oya bor, texnik topshiriq yo‘q. Shu yetadimi?',
      a: 'Ha. Kim foydalanishini va u birinchi bo‘lib nima qilishini aytib bering. Reja va funksiyalar ro‘yxatini birga tuzamiz. O‘zingiz boshlamoqchi bo‘lsangiz, [texnik topshiriq shablonini](/guides/project-brief) oling.',
    },
    {
      q: 'Birinchi versiyadan keyin nima bo‘ladi?',
      a: 'Odamlar nimadan foydalanayotganini ko‘ramiz va keyingi funksiyani qo‘shamiz. Aloqada qolamiz va mahsulotni rivojlantiramiz.',
    },
  ],
};
export default text;
