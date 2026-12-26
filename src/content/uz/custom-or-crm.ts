import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'O‘z CRM yoki tayyori: qaysi birini tanlash kerak',
  lead: 'Tayyori boshlanishiga tezroq va arzonroq. O‘zingizniki tayyori ishingizni o‘ziga moslashtirishga majbur qilganda kerak bo‘ladi. Taqqoslaymiz va biz kerak bo‘lmagan holatlarni ham ochiq aytamiz.',
  seo: {
    title: 'O‘z CRM yoki tayyori: qanday tanlash va hisoblash — VANTA LAB',
    description:
      'Qachon Bitrix24 yoki amoCRM yetadi va qachon buyurtma asosida CRM kerak. Uch yillik xarajat hisobi, taqqoslash jadvali va ma’lumotlarni saqlash qoidalari.',
  },
  parts: [
    {
      id: 'ready',
      title: 'Tayyorini oling, agar',
      body: [
        {
          list: [
            'Voronkangiz oddiy bo‘lsa: ariza, qo‘ng‘iroq, bitim.',
            'Undan bir necha kishi foydalansa.',
            'Ertaga boshlash kerak bo‘lsa.',
            'Aynan nimani hisobga olmoqchi ekaningizni hali bilmasangiz.',
          ],
        },
        'Ular uchun to‘lov har xil. Bitrix24 kompaniya uchun bitta summa oladi va xodimlar sonini cheklaydi, amoCRM esa har bir foydalanuvchi uchun oyma-oy oladi.',
      ],
    },
    {
      id: 'own',
      title: 'O‘zingizniki kerak, agar',
      body: [
        {
          list: [
            'Tayyor CRM’dagi maydonlarning yarmi bo‘sh, keraklilari esa yo‘q bo‘lsa.',
            'CRM yonida baribir Excel va daftar yashasa.',
            'Xodimlar ko‘payib, obuna ham ular bilan birga o‘ssa.',
            'Hisob odatdagidan boshqacha bo‘lsa: ta’mirdagi mashinalar, o‘quv guruhlari, mehmonxona xonalari, tanlov ishlari.',
            'Mijoz yoki hamkorlarga ham alohida kirish kerak bo‘lsa.',
          ],
        },
      ],
    },
    {
      id: 'count',
      title: 'Qanday hisoblash kerak',
      body: [
        {
          steps: [
            'Barcha xodimlar uchun bir oylik obuna narxini oling.',
            '36 oyga ko‘paytiring.',
            'Joriy etish, pullik modullar va noqulaylikni aylanib o‘tishga ketadigan soatlarni qo‘shing.',
            'O‘z tizimingiz smetasi bilan taqqoslang. Bizda u {webapp} dan boshlanadi, unga server va qo‘llab-quvvatlashni qo‘shing.',
          ],
        },
        'Summalar yaqin bo‘lsa, tayyorini oling. O‘zingizniki sezilarli yutishi kerak: pulda yoki tayyori umuman qila olmaydigan narsada.',
      ],
    },
    {
      id: 'compare',
      title: 'Taqqoslash',
      body: [
        {
          table: [
            ['', 'Tayyor CRM', 'O‘z CRM'],
            ['Boshlash', 'Bugun', '{webappTerm}'],
            ['To‘lov', 'Har oy', 'Ishlab chiqish uchun, keyin server va qo‘llab-quvvatlash'],
            ['Yangi funksiyalar', 'Ishlab chiqaruvchi qaror qilgani', 'Sizga keragi'],
            ['Servis bozordan ketsa', 'Ko‘chishga to‘g‘ri keladi', 'Tizim sizda qoladi'],
            ['O‘rgatish', 'Kurs va videolar bor', 'Ekranlar ishingizni takrorlaydi'],
          ],
        },
      ],
    },
    {
      id: 'data',
      title: 'Mijozlar ma’lumotlarini qayerda saqlash kerak',
      body: [
        '2026-yil 27-martdan O‘RQ-1125 qonuni amal qiladi. Biometrik va genetik ma’lumotlar hamda aloqa abonentlarining ma’lumotlari O‘zbekistonda qolishi shart.',
        'Boshqa shaxsiy ma’lumotlarni shartlardan biri bajarilsa, chet elda saqlash mumkin: mamlakat tasdiqlangan ro‘yxatda bo‘lsa, namunaviy shartnoma shartlari imzolangan bo‘lsa yoki xalqaro standartlarga rioya qilinsa. Bu serverlari xorijda turgan tayyor CRM’larga ham tegishli.',
        { note: 'Yangi qonun bo‘yicha amaliyot endi shakllanyapti. Tafsilotlarni yuristdan aniqlang.' },
      ],
    },
    {
      id: 'middle',
      title: 'Uchinchi yo‘l',
      body: [
        'Tayyor CRM’ni qoldirib, yonida unga yetishmaydigan narsani qilish mumkin: bitimlarni o‘zi ochadigan [bot](/services/telegram-bot) yoki mijozlar uchun shaxsiy kabinet. Vaqt o‘tib bu ham kamlik qilsa, [o‘z tizimingiz](/services/crm) qanday bo‘lishi kerakligini aniq bilib olgan bo‘lasiz.',
      ],
    },
  ],
  faq: [
    {
      q: 'O‘zbekistonda buyurtma asosidagi CRM qancha turadi?',
      a: 'VANTA LAB’da {webapp} dan, birinchi ishlaydigan versiya muddati {webappTerm}. Aniq summani brifdan keyin, ish boshlanishidan oldin aytamiz.',
    },
    {
      q: 'Tayyor CRM’dan o‘zimiznikiga o‘tish mumkinmi?',
      a: 'Ha. Mijozlar va bitimlar jadval qilib yuklab olinadi, tartibga keltiriladi va yangi tizimga yuklanadi. Hech narsa yo‘qolmasligi uchun ikkalasi bir muddat yonma-yon ishlaydi.',
    },
  ],
  sources: [
    ['Bitrix24: narxlar', 'https://www.bitrix24.com/prices/'],
    ['vc.ru: amoCRM joriy etish qancha turadi', 'https://vc.ru/marketing/2949862-stoimost-vnedreniya-amocrm'],
    ['Lex.uz: O‘RQ-1125 qonuni', 'https://lex.uz/docs/8104580'],
    [
      'Kursiv: qaysi ma’lumotlarni xorijda saqlash mumkin',
      'https://uz.kursiv.media/opinions/dannye-klientov-mozhno-hranit-za-rubezhom-chto-kompanii-proverit-do-perenosa/',
    ],
    ['Spot: shaxsiy ma’lumotlar', 'https://www.spot.uz/ru/2026/03/27/personal-data/'],
  ],
};
export default text;
