import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'Payme, Click va Uzum: saytda to‘lovni qanday qabul qilish',
  lead: 'Sayt Uzcard va Humo kartalarini qabul qilishi uchun YaTT yoki MChJ, to‘lov servisi bilan shartnoma va saytga ulash kerak. Shartlarni taqqoslaymiz va bosqichlarni ko‘rib chiqamiz.',
  seo: {
    title: 'Saytga Payme, Click va Uzumni ulash: komissiyalar — VANTA LAB',
    description:
      'Sayt uchun Payme, Click va Uzum Bank komissiyalari, qanday hujjatlar kerak, ulash qanday o‘tadi va elektron tijorat qonunida 2026-yil 12-dekabrdan nima o‘zgardi.',
  },
  parts: [
    {
      id: 'compare',
      title: 'Taqqoslash',
      body: [
        {
          table: [
            ['Servis', 'Komissiya', 'Nima muhim'],
            [
              'Payme',
              'Onlayn do‘kon uchun 2%, bazangizga ulanmasdan 1,5%, joyida QR orqali 1%',
              'Kassani faollashtirish uchun bankingizdan ePOS terminali kerak',
            ],
            [
              'Click',
              'Sohaga qarab 1,5 dan 2,5% gacha',
              'O‘zini o‘zi band qilgan shaxs QR-kod orqali shartnomasiz pul qabul qilishi mumkin',
            ],
            [
              'Uzum Bank',
              'Manbalar har xil: Uzum kartalari uchun 0%, boshqalari uchun 0,4% yoki 2%',
              'Ekvayring turiga bog‘liq, tarifni bankdan aniqlang',
            ],
          ],
        },
        {
          note: 'Tariflar o‘zgarib turadi va mahsulot turiga bog‘liq. Biz ularni 2026-yil 26-dekabrda tekshirdik, shartnomadan oldin servisning o‘zidan aniqlang.',
        },
      ],
    },
    {
      id: 'documents',
      title: 'Nimalar kerak bo‘ladi',
      body: [
        {
          list: [
            '**YaTT, XK yoki MChJ.** Saytdagi kassa uchun ro‘yxatdan o‘tgan biznes va shartnoma kerak.',
            '**Hujjatlar.** Rahbarning pasporti va ro‘yxatdan o‘tganlik guvohnomasi, QQS to‘lovchisiga esa QQS guvohnomasi ham. Uzum Bank rekvizitlar, logotip va direktorni tayinlash buyrug‘ini ham so‘raydi, YaTTdan tashqari.',
            '**ePOS terminali.** Uni xizmat ko‘rsatuvchi bank beradi, u Payme kassasi uchun kerak.',
            '**MXIK kodlari.** Bular mahsulotlarning 17 xonali kodlari. Ularni [tasnif.soliq.uz](https://tasnif.soliq.uz) saytidan qidirishadi, sotib olingan mahsulot uchun yetkazib beruvchining kodi olinadi.',
          ],
        },
      ],
    },
    {
      id: 'steps',
      title: 'Qanday ulanadi',
      body: [
        {
          steps: [
            'Servisni tanlang va uning saytida ariza qoldiring.',
            'Shartnomani imzolang. Payme’da buni onlayn, elektron imzo bilan yoki usiz qilish mumkin.',
            'Kirish ma’lumotlarini oling. Masalan, Click’da bular merchant_id, service_id va secret_key.',
            'Dasturchi saytni servisga ulaydi va uchta holatni tekshiradi: to‘lov o‘tdi, to‘lov o‘tmadi, pul qaytarildi.',
            'O‘zingizdan haqiqiy karta bilan biror narsa sotib oling va shundan keyingina to‘lovni hammaga oching.',
          ],
        },
      ],
    },
    {
      id: 'inside',
      title: '«To‘lash» bosilganda nima bo‘ladi',
      body: [
        'Xaridor servisning ilovasiga yoki sahifasiga o‘tadi. Keyin servisning o‘zi saytingizga murojaat qiladi: avval bunday buyurtma bormi va summa to‘g‘rimi deb so‘raydi, so‘ng pul yechilganini xabar qiladi. Click’da bu so‘rovlar Prepare va Complete deb ataladi va har biri maxfiy kalit bilan imzolanadi.',
        'Karta raqamini xaridor sizda emas, to‘lov servisida kiritadi, shuning uchun uni saqlash kerak emas.',
      ],
    },
    {
      id: 'law',
      title: 'Qaytarish: qonunda nima o‘zgardi',
      body: [
        'Elektron tijorat to‘g‘risidagi qonunga tuzatishlar (O‘RQ-1173) 2026-yil 12-dekabrdan amal qiladi. Sotuvchi mahsulot va pulni qanday qaytarishni xaridorga oldindan tushuntirishi shart. Xarid uchun birinchi navbatda maydoncha emas, aynan sotuvchi javob beradi.',
        'Buning uchun alohida sahifa qiling va to‘lov tugmasi yoniga unga havola qo‘ying.',
        { note: 'Biz yurist emas, dasturchimiz. Qaytarish shartlarini yuristga ko‘rsating.' },
      ],
    },
    {
      id: 'choose',
      title: 'Qaysi birini tanlash kerak',
      body: [
        {
          list: [
            '**Har kuni buyurtma bo‘ladigan do‘kon:** Payme va Click birga. Xaridor kartasi qayerda ulangan bo‘lsa, o‘sha yerda to‘laydi.',
            '**Bitta mahsulot yoki xizmat:** boshlanishiga to‘lov havolasi yoki QR-kod yetadi.',
            '**Telegramdagi savdo:** Click va Payme [botga](/services/telegram-bot) ham ulanadi. Lekin raqamli mahsulot, masalan kurs yoki obuna, Telegram ichida faqat Telegram Stars evaziga sotiladi: bu Telegramning o‘z qoidasi.',
            '**Bir nechta shartnoma qilgingiz kelmasa:** bitta shartnoma bilan bir nechta servisni ulab beradigan vositachilar bor, masalan Multicard.',
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: 'YaTT yoki MChJsiz to‘lov qabul qilish mumkinmi?',
      a: 'Saytda mumkin emas: saytga ulangan kassani Payme YaTT, XK, MChJ va boshqa tashkilotlarga ochadi. O‘zini o‘zi band qilganlarga QR-kod orqali to‘lov mos keladi: Click ularni shartnomasiz ulaydi. Sohangiz uchun shartlarni servisning o‘zidan aniqlang.',
    },
    {
      q: 'VANTA LAB’da to‘lovni ulash qancha turadi?',
      a: 'Onlayn to‘lov {shop} dan boshlanadigan [onlayn do‘kon](/services/online-store) narxiga kiradi. Saytingiz allaqachon bor bo‘lsa, havolasini yuboring: ulash narxini qisqa brifdan keyin aytamiz.',
    },
  ],
  sources: [
    ['Payme Business: tariflar', 'https://business.payme.uz/uz/solutions'],
    ['Payme: kassani kim ochishi mumkin', 'https://business.help.paycom.uz/'],
    ['Payme: elektron imzosiz shartnoma', 'https://business.help.paycom.uz/biznes/sozdanie-biznesa-bez-etsp/'],
    ['Payme: dasturchilar uchun hujjatlar', 'https://developer.help.paycom.uz/'],
    ['Click Business: tariflar', 'https://business.click.uz/ru'],
    ['Click: dasturchilar uchun hujjatlar', 'https://docs.click.uz/en/?p=5'],
    ['Click: o‘zini o‘zi band qilganlar uchun to‘lov', 'https://business.click.uz/ru/employed'],
    ['Telegram: raqamli mahsulotlar Stars evaziga', 'https://core.telegram.org/bots/payments-stars'],
    ['Biznes uchun Uzum Bank', 'https://merchants.uzumbank.uz/ru/'],
    ['Uzum: ekvayring nima', 'https://uzum.uz/media/chto-takoye-ekvayring/'],
    [
      'UzDaily: 12-dekabrdan elektron tijoratning yangi qoidalari',
      'https://www.uzdaily.uz/ru/uzbekistan-meniaet-pravila-elektronnoi-torgovli-s-12-dekabria/',
    ],
    ['Spot: elektron tijorat qonuniga tuzatishlar', 'https://www.spot.uz/ru/2026/09/11/e-commerce-amendments/'],
    [
      'Buxgalter.uz: qaysi MXIK kodi to‘g‘ri',
      'https://buxgalter.uz/ru/publish/doc/text172694_kakoy_ikpu_na_tovar_schitat_vernym',
    ],
  ],
};
export default text;
