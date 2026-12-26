import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'Sayt yoki dastur uchun texnik topshiriq qanday yoziladi',
  lead: 'Oddiy so‘zlar bilan yozilgan bir bet yetadi. Quyida nusxa olsa bo‘ladigan shablon va uni qanday to‘ldirishga misol.',
  seo: {
    title: 'Sayt yoki dasturga texnik topshiriq: shablon va misol — VANTA LAB',
    description:
      'Bir betlik oddiy texnik topshiriq shabloni: nusxa oling va to‘ldiring. O‘quv markazi uchun tayyor misol va smetani oshirib yuboradigan ko‘p uchraydigan xatolar.',
  },
  parts: [
    {
      id: 'why',
      title: 'Texnik topshiriq nima uchun kerak',
      body: [
        'Siz va dasturchi bir narsani tasavvur qilishingiz uchun. Ma’lumotlar bazasi va server dasturchining tashvishi. Sizning qismingiz osonroq: kim foydalanadi, nima qiladi va oxirida nima chiqishi kerak.',
      ],
    },
    {
      id: 'template',
      title: 'Shablon',
      body: [
        {
          copy: `1. Kompaniya nima bilan shug‘ullanadi
(bir-ikki gap)

2. Sayt yoki dastur nima uchun kerak
(eng muhim bitta maqsad: arizalar, savdo, hisobda tartib)

3. Kim foydalanadi
(mijozlar, menejerlar, ombor, direktor)

4. Har biri nima qiladi, qadamma-qadam
(mijoz: mahsulotni topadi, savatga soladi, to‘laydi)

5. Nimasiz ishga tushirib bo‘lmaydi
(ko‘pi bilan besh band)

6. Keyin nimani qo‘shish mumkin

7. Nimaga ulash kerak
(Payme, Click, Telegram, CRM, ombor)

8. Tillar

9. Nimalar tayyor
(logotip, matnlar, rasmlar, domen, eski sayt)

10. Qaysi saytlar yoqadi va nimasi bilan

11. Qaysi sanagacha ishga tushirish kerak va nega

12. Budjet, hech bo‘lmasa qanchadan qanchagacha`,
        },
      ],
    },
    {
      id: 'example',
      title: 'Misol: o‘quv markazi',
      body: [
        {
          list: [
            '**Kompaniya.** O‘quv markazi, 12 ta ingliz tili guruhi, ikkita filial.',
            '**Maqsad.** Arizalarni yo‘qotmaslik va kim to‘lamaganini ko‘rish.',
            '**Kim foydalanadi.** Administrator, o‘qituvchilar, direktor.',
            '**Qadamlar.** Administrator o‘quvchini kiritadi, guruhni tanlaydi va to‘lovni belgilaydi. O‘qituvchi davomatni telefondan belgilaydi. Direktor qarzlarni va guruhlar to‘lganini ko‘radi.',
            '**Ishga tushirish uchun kerak.** O‘quvchilar, guruhlar, to‘lovlar, davomat va qarz haqida Telegramda eslatma.',
            '**Keyin.** Ota-ona kabineti va onlayn to‘lov.',
            '**Tayyor.** O‘quvchilar ro‘yxati bor Excel jadvali.',
            '**Muddat.** O‘quv yili boshlanguncha.',
          ],
        },
        'Bu «falonchadan falonchagacha» emas, haqiqiy smeta olish uchun yetadi.',
      ],
    },
    {
      id: 'mistakes',
      title: 'Ko‘p uchraydigan xatolar',
      body: [
        {
          list: [
            '**Vazifa o‘rniga tugmalarni tasvirlash.** «O‘ngda ko‘k tugma» uning nimaga kerakligini tushuntirmaydi.',
            '**«Amazon kabi, faqat oddiyroq».** U yerda sizga yoqadigan bitta narsani ayting.',
            '**Hammasi birdaniga kerak.** Hammasi muhim bo‘lsa, birinchi nimani qilishni siz uchun dasturchi hal qiladi.',
            '**Budjet haqida jim turish.** Chegarani bilgan dasturchi taxmin qilmaydi, shu chegaraga sig‘adigan yechim taklif qiladi.',
          ],
        },
      ],
    },
    {
      id: 'no',
      title: 'Texnik topshiriq yozgingiz kelmasa',
      body: [
        'Yozmang. [Loyihani hisoblagichda yig‘ing](/#estimate): keraklisini belgilang va boshlang‘ich narxni darhol ko‘ring. Yoki vazifani Telegramda o‘z so‘zlaringiz bilan aytib bering, reja va funksiyalar ro‘yxatini biz tuzamiz.',
      ],
    },
  ],
  faq: [
    {
      q: 'Texnik topshiriqni kim yozishi kerak: buyurtmachimi yoki dasturchi?',
      a: 'Buyurtmachi boshlaydi, chunki o‘z ishini faqat u biladi. Texnik tafsilotlarni dasturchi qo‘shadi, keyin ikkala tomon bitta matnga rozi bo‘ladi.',
    },
    {
      q: 'Landing uchun texnik topshiriq kerakmi?',
      a: 'Besh qator yetadi: nima sotasiz, kimga, qanchaga, odam nima qilishi kerak va arizalarni qayerga yuborish kerak.',
    },
  ],
};
export default text;
