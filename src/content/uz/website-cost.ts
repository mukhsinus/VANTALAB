import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'O‘zbekistonda sayt qancha turadi',
  lead: 'Bizda landing {landing} dan, korporativ sayt {corporate} dan, onlayn do‘kon {shop} dan, maxsus dastur {webapp} dan boshlanadi. Narx nimadan tashkil topishini va qayerda ortiqcha to‘lash shart emasligini ko‘rib chiqamiz.',
  seo: {
    title: 'O‘zbekistonda sayt qancha turadi: narxlar va muddatlar — VANTA LAB',
    description:
      'O‘zbekistonda sayt narxi: landing {landing} dan, korporativ sayt {corporate} dan, onlayn do‘kon {shop} dan. Narx nimadan tashkil topadi va ishga tushirgach nimaga to‘lanadi.',
  },
  parts: [
    {
      id: 'prices',
      title: 'Narxlar va muddatlar',
      body: [
        'Bular VANTA LAB’ning boshlang‘ich narxlari. Aniq summani qisqa brifdan keyin, ish boshlanishidan oldin aytamiz.',
        {
          table: [
            ['Nima', 'Narx', 'Muddat', 'Qachon mos keladi'],
            ['[Landing](/services/landing)', '{landing} dan', '{landingTerm}', 'Reklama, bitta xizmat, yangi mahsulot'],
            [
              '[Korporativ sayt](/services/corporate-website)',
              '{corporate} dan',
              '{corporateTerm}',
              'Bir nechta xizmat, hamkorlar, tenderlar',
            ],
            ['[Onlayn do‘kon](/services/online-store)', '{shop} dan', '{shopTerm}', 'Mahsulotlar, savat va to‘lov'],
            ['[Maxsus dastur](/services/software)', '{webapp} dan', '{webappTerm}', 'CRM, shaxsiy kabinetlar, bron qilish'],
            ['[Telegram-bot](/services/telegram-bot)', '{bot} dan', '{botTerm}', 'Chatda javob va buyurtmalar'],
          ],
        },
      ],
    },
    {
      id: 'why',
      title: 'Nega «oddiy sayt» uchun har xil narx aytishadi',
      body: [
        'Ikki kishi bir xil narsa so‘raydi, smetalar esa bir necha barobar farq qiladi. Farqni besh narsa yaratadi.',
        {
          list: [
            '**Nechta har xil sahifa chizish kerak.** O‘xshash o‘nta xizmat sahifasi bitta maket bo‘yicha qilinadi. Har xil o‘ntasiga o‘nta maket kerak.',
            '**Sayt nimani hisoblashi kerak.** Matnni ko‘rsatish oson. Bo‘sh vaqtni tekshirish, yetkazib berish narxini hisoblash yoki ombordagi qoldiqni kamaytirish uzoqroq.',
            '**Nimaga ulash kerak.** Payme, Click, CRM, Telegram: har bir ulanish kod, shartnoma va tekshiruv degani.',
            '**Nechta til.** O‘zbek, rus va ingliz versiyalari alohida manzillarda turadi va har birida hammasini qayta o‘qib chiqish kerak.',
            '**Matn va rasmlar kimda.** Tayyor materiallar muddatni tezlik uchun qo‘shimcha to‘lovdan ko‘ra ko‘proq qisqartiradi.',
          ],
        },
      ],
    },
    {
      id: 'template',
      title: 'Konstruktor, shablon yoki kod',
      body: [
        {
          table: [
            ['', 'Konstruktor', 'CMS shabloni', 'Buyurtma asosida kod'],
            ['Boshlash', 'Arzon, bir oqshomda', 'Qimmat emas, bir necha kunda', 'Qimmatroq, bizda 24 soatdan'],
            ['Har oy', 'Obuna', 'Xosting va yangilanishlar', 'Xosting'],
            ['O‘z funksiyalaringiz', 'Faqat bori', 'Plaginlar orqali', 'Istalgani'],
            ['Tezlik', 'Servisga bog‘liq', 'Plaginlarga bog‘liq', 'Sizning qo‘lingizda'],
            ['O‘zingiz bilan olib ketish', 'Odatda mumkin emas', 'Mumkin', 'Mumkin'],
          ],
        },
        'G‘oyani dam olish kunlarida tekshirib ko‘rmoqchi bo‘lsangiz, konstruktorni oling. Sayt yillar davomida sotishi, hisoblashi va o‘sishi kerak bo‘lsa, kod oqilonaroq.',
      ],
    },
    {
      id: 'after',
      title: 'Ishga tushirgandan keyin sayt qancha turadi',
      body: [
        {
          list: [
            '**Domen.** Yiliga bir marta to‘lanadi. Uni pudratchiga emas, o‘zingizga yoki kompaniyangizga rasmiylashtiring.',
            '**Xosting yoki server.** Landingga arzoni yetadi, do‘kon va CRM uchun ma’lumotlar bazasi va zaxira nusxalari bor server kerak.',
            '**To‘lov servisi.** Har bir to‘lovdan foiz oladi. Batafsil [Payme, Click va Uzum haqidagi qo‘llanmada](/guides/online-payments).',
            '**Tuzatish va qo‘llab-quvvatlash.** Qancha turishi va qancha tez javob berishlarini oldindan kelishib oling.',
          ],
        },
      ],
    },
    {
      id: 'save',
      title: 'Qanday kamroq to‘lash mumkin',
      body: [
        {
          steps: [
            'Bitta maqsaddan boshlang: ariza, qo‘ng‘iroq yoki xarid.',
            'Logotip, narxlar ro‘yxati, rasmlar va ko‘p so‘raladigan savollarga javoblarni boshlashdan oldin to‘plang.',
            'Birinchi versiyani «kerak bo‘lib qolar» degan narsalarsiz ishga tushiring.',
            'Sizga yoqadigan ikki-uchta saytni ko‘rsating va nimasi yoqishini ayting. Bu soatlab muhokamani tejaydi.',
          ],
        },
        'Buning uchun tayyor shablon [texnik topshiriq haqidagi qo‘llanmada](/guides/project-brief) bor.',
      ],
    },
    {
      id: 'warning',
      title: 'Nimalar shubha uyg‘otishi kerak',
      body: [
        {
          list: [
            'Hech narsa so‘ramasdan narx aytishdi.',
            'Portfolioda faqat rasmlar bor, bitta ham ishlaydigan sayt yo‘q.',
            'Google’da birinchi o‘rinni va’da qilishyapti. [Google’ning o‘zi yozadi](https://developers.google.com/search/docs/beginner/do-i-need-seo): buni hech kim kafolatlay olmaydi.',
            'Domen va kirish ma’lumotlari pudratchida qoladi.',
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Toshkentda landing qancha turadi?',
      a: 'VANTA LAB’da {landing} dan, muddati {landingTerm}. Bu summaga dizayn, mobil versiya, SEO asosi va ishga tushirish kiradi.',
    },
    {
      q: 'Payme yoki Click to‘lovi bor onlayn do‘kon qancha turadi?',
      a: 'VANTA LAB’da {shop} dan, muddati {shopTerm}. Katalog, savat, to‘lov, shaxsiy kabinet va boshqaruv paneli shu summaga kiradi. To‘lov servisining komissiyasi alohida, uni do‘kon to‘laydi.',
    },
    {
      q: 'Nega narxlar dollarda?',
      a: 'Shunday taqqoslash osonroq. Aniq summa va to‘lov tartibini ish boshlanishidan oldin smetada kelishamiz.',
    },
  ],
  sources: [['Google: SEO mutaxassisi kerakmi', 'https://developers.google.com/search/docs/beginner/do-i-need-seo']],
};
export default text;
