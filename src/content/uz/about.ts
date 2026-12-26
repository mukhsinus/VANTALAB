import type { AboutText } from '../types';

const text: AboutText = {
  type: 'about',
  title: 'Kichik, ammo kuchli dasturlash studiyasi',
  lead: 'VANTA LAB buyurtma asosida dasturiy ta’minot yaratadi: CRM, veb-servislar, onlayn do‘konlar, saytlar va Telegram-botlar. Biz Toshkentdamiz va butun O‘zbekistondagi biznes bilan ishlaymiz.',
  seo: {
    title: 'VANTA LAB — Toshkentdagi dasturiy ta’minot studiyasi, O‘zbekiston',
    description:
      'Biz kimmiz: Toshkentdagi dasturchilar jamoasi. Buyurtma asosida CRM, veb-servislar, onlayn do‘konlar, saytlar va Telegram-botlar yaratamiz. Narxlar, texnologiyalar, loyihalar, aloqa va qachon mos kelmasligimiz haqida ochiq ro‘yxat.',
  },
  facts: [
    [
      'Nima qilamiz',
      '[Maxsus dasturlar](/services/software), [CRM va hisob tizimlari](/services/crm), [startaplar uchun MVP](/services/mvp), [onlayn do‘konlar](/services/online-store), [korporativ saytlar](/services/corporate-website), [landinglar](/services/landing) va [Telegram-botlar](/services/telegram-bot)',
    ],
    ['Qayerda', 'Toshkent, O‘zbekiston. Butun mamlakat bilan masofadan ishlaymiz'],
    ['Yuridik shaxs', 'VANTA LAB LLC'],
    [
      'Jamoa',
      'Ikki kishi: bosh direktor va hammuassis, ikkalasi ham kod yozadi. Katta loyihalarda, masalan [PitStop](/portfolio/pitstop) ustida, to‘rt kishi bo‘lib ishlaymiz',
    ],
    ['Tillar', 'O‘zbek, rus, ingliz'],
    [
      'Loyihalar',
      'O‘nta, va [har birini ochib ko‘rish mumkin](/portfolio): tibbiyot, mebel, qurilish, turizm, go‘zallik, madaniyat, avtoservis',
    ],
    [
      'Narxlar',
      'Landing {landing} dan, korporativ sayt {corporate} dan, onlayn do‘kon {shop} dan, maxsus dastur {webapp} dan, Telegram-bot {bot} dan',
    ],
    ['Texnologiyalar', 'React, Next.js, TypeScript, Node.js, PostgreSQL, MongoDB'],
    ['Qancha tez javob beramiz', 'Bir soat ichida. Reja va smetani bir ish kunida yuboramiz'],
    ['Aloqa', 'Telegram [@LLC_VANTALAB](https://t.me/LLC_VANTALAB), telefon +998 90 317 38 08, email info@vantalab.uz'],
  ],
  values: {
    title: 'Qanday ishlaymiz',
    items: [
      ['Sifat', 'Dizaynni brendingizga moslab chizamiz, kodni ishga tushirishdan oldin telefon va kompyuterlarda tekshiramiz.'],
      ['Halollik', 'Ochiq narxlar, real muddatlar, kutilmagan xarajatlarsiz. Sizga tayyor dastur yetsa, shuni aytamiz.'],
      ['Tezlik', 'Bir soat ichida javob beramiz. Landingni 24 soatdan ishga tushiramiz.'],
      ['Qo‘llab-quvvatlash', 'Ishga tushirgandan keyin mijozni tashlab ketmaymiz: kuzatamiz, tuzatamiz va rivojlantiramiz.'],
    ],
  },
  fit: {
    title: 'Bir-birimizga mos kelamizmi',
    yes: [
      'Mos kelamiz, agar',
      [
        'Sayt, do‘kon, CRM yoki bot kerak bo‘lsa va to‘g‘ridan-to‘g‘ri dasturchi bilan gaplashmoqchi bo‘lsangiz',
        'Tayyor dastur to‘g‘ri kelmasa, o‘zingizniki esa tez kerak bo‘lsa',
        'Katta kompaniyalardan qolishmay ko‘rinish muhim bo‘lsa',
        'Mijozlaringiz ikki yoki uch tilda gaplashsa',
      ],
    ],
    no: [
      'Mos kelmaymiz, agar',
      [
        'Ertaga yigirmata dasturchi kerak bo‘lsa',
        'Vazifani tayyor obuna hal qilayotgan bo‘lsa: buni o‘zimiz aytamiz',
        'Google’da birinchi o‘rin kafolati kerak bo‘lsa: uni hech kim, hatto Google ham bermaydi',
        'Shablondan yig‘ilgan eng arzon sayt kerak bo‘lsa',
      ],
    ],
  },
};
export default text;
