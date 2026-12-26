import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'O‘zbekiston kompaniyalari uchun korporativ saytlar',
  lead: 'Havolasini yuborgingiz keladigan sayt: xizmatlar, loyihalar, jamoa, hujjatlar va aloqa uch tilda.',
  seo: {
    title: 'Toshkentda korporativ sayt yaratish, {corporate} dan — VANTA LAB',
    description:
      'O‘zbekistonda korporativ saytlar: 10 tagacha sahifa, boshqaruv paneli, SEO asosi, o‘zbek, rus va ingliz tillari. Narxi {corporate} dan, muddati {corporateTerm}. Misollar: Karolina Beauty Room, Eco Life Resort, Essenza.',
  },
  before: {
    title: 'Tanishmi?',
    items: [
      'Sayt bor, lekin havolasini berishga uyalamiz',
      'Taqdimotni 40 megabaytli faylda yuboramiz',
      'Saytdagi narxlar ikki yil oldingi',
      'Hamkor sayt so‘radi, Instagram yubordik',
    ],
    after: 'Taqdimot o‘rniga bitta havola',
    text: 'Hamkor uni uchrashuvda, mijoz esa kechasi telefonda ochadi. Narx va yangiliklarni o‘zingiz bir daqiqada almashtirasiz.',
  },
  demo: 'Qurilish kompaniyasi Binokor, loyihalar va uch til',
  inside: {
    title: 'Ichida nima bor',
    items: [
      ['10 tagacha sahifa', 'Kompaniya haqida, xizmatlar, loyihalar, jamoa, hujjatlar, vakansiyalar, aloqa.'],
      ['Boshqaruv paneli', 'Matn, narx va rasmlarni o‘zingiz, dasturchisiz almashtirasiz.'],
      ['Uch til', 'O‘zbek, rus va ingliz tillari, har birining qidiruvda o‘z manzili bor.'],
      ['Qidiruv uchun asos', 'Sarlavhalar, sayt xaritasi, mikrobelgilar va tezlik: Google va Yandex aynan shularga qaraydi.'],
      ['Arizalar Telegramda', 'Forma ism va telefonni darhol chatingizga yuboradi.'],
      [
        'Yozilish yoki bron',
        'Kerak bo‘lsa, bo‘sh vaqt saytning o‘zida ko‘rinadi, [Karolina Beauty Room](/portfolio/karolina) saytidagi kabi.',
      ],
    ],
  },
  works: 'Biz qilgan kompaniya saytlari',
  price: {
    title: 'Korporativ sayt qancha turadi',
    text: 'Bu summaga 10 tagacha sahifa, boshqaruv paneli, SEO asosi va telefonlar uchun verstka kiradi. Aniq smetani ish boshlanishidan oldin kelishamiz.',
    items: [
      ['Nechta har xil sahifa', 'Bir-biriga o‘xshash o‘nta xizmat sahifasini qilish har xil beshtasidan osonroq.'],
      [
        'Matn va rasmlar bormi',
        'Tayyor materiallar ishga tushirishni yaqinlashtiradi. Bo‘lmasa, ularni kim tayyorlashini kelishamiz.',
      ],
      ['Sayt hisob-kitob qilishi kerakmi', 'Yozilish, bron, narxni hisoblash: har bir shunday funksiya ish qo‘shadi.'],
      ['Qancha harakat kerak', 'Sokin bo‘lishi ham mumkin, shu saytdagidek bo‘lishi ham.'],
    ],
  },
  faq: [
    {
      q: 'Sayt qancha vaqt oladi?',
      a: 'Muddati {corporateTerm}. Bron qilish bor [Eco Life](/portfolio/ecolife) kurorti saytini 72 soatda, ikki salonga onlayn yozilish bor [Karolina Beauty Room](/portfolio/karolina) saytini 7 kunda ishga tushirdik.',
    },
    {
      q: 'Yangi sayt qilmasdan eskisini yangilash mumkinmi?',
      a: 'Havolasini yuboring. Nimani qoldirish mumkinligini ko‘ramiz va qaysi biri arzonroq chiqishini ochiq aytamiz: tuzatishmi yoki yangi saytmi.',
    },
    {
      q: 'Saytni Google va Yandexda topishadimi?',
      a: 'Asosini darhol qo‘yamiz: tushunarli manzillar, sarlavhalar, sayt xaritasi, mikrobelgilar va tezlik. Keyingi o‘rin matnlar, sharhlar va raqobatchilarga bog‘liq. Birinchi o‘rinni hech kim va’da qila olmaydi, buni [Google’ning o‘zi yozadi](https://developers.google.com/search/docs/beginner/do-i-need-seo).',
    },
    {
      q: 'Domen va xostingda yordam berasizmi?',
      a: 'Ha, tanlash va ulashga yordam beramiz. Domenni boshidanoq kompaniyangiz nomiga olgan ma’qul: shunda pudratchi almashsa ham u sizniki bo‘lib qoladi.',
    },
  ],
};
export default text;
