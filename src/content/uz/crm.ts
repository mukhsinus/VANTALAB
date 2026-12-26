import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Buyurtma asosida CRM va hisob tizimlari',
  lead: 'Sizga nechta maydon kerak bo‘lsa, shuncha maydonli tizim. Mijozlar, buyurtmalar, ombor va hisobotlar bir joyda, o‘zbek va rus tillarida.',
  seo: {
    title: 'Toshkentda buyurtma asosida CRM yaratish, {webapp} dan — VANTA LAB',
    description:
      'O‘zbekistonda biznesingizga mos CRM: mijozlar, arizalar, buyurtmalar, ombor, hisobotlar va Telegramdagi eslatmalar. Narxi {webapp} dan, muddati {webappTerm}.',
  },
  before: {
    title: 'Tanishmi?',
    items: [
      'Menejer ketdi, mijozlar bazasi ham ketdi',
      'Saytdan kelgan ariza chatda yo‘qoldi',
      'Kimga telefon qilishni faqat Dilshod biladi',
      'Oylik hisobotni uch kun yig‘amiz',
    ],
    after: 'Baza kompaniyada qoladi',
    text: 'Har bir ariza kartochkaga aylanadi: kim, nima va qachon qayta qo‘ng‘iroq qilish kerak. Mas’ul xodim o‘z vazifalarini, rahbar esa butun manzarani ko‘radi.',
  },
  demo: 'O‘quv markaz Ziyo, CRM va shaxsiy kabinet',
  inside: {
    title: 'Bunday tizim nima qila oladi',
    items: [
      [
        'Mijozni eslab qoladi',
        'Telefon, buyurtmalar tarixi va kelishuvlar. Yangi menejer ishni to‘xtagan joyidan davom ettiradi.',
      ],
      [
        'Arizalarni yo‘qotmaydi',
        'Saytdan, Telegramdan yoki operatordan: hammasi bitta ro‘yxatga tushadi va har birining mas’uli bor.',
      ],
      ['Holatni ko‘rsatadi', 'Yangi, jarayonda, tayyor, to‘langan. Nomlari va tartibi sizda qanday bo‘lsa, shunday.'],
      ['Qoldiqni hisoblaydi', 'Mahsulot sotilsa, omborda kamayadi. Hech kim qo‘lda ko‘chirib yozmaydi.'],
      ['Huquqlarni ajratadi', 'Menejer o‘z mijozlarini, ombor jo‘natmalarni, rahbar esa pulni ko‘radi.'],
      ['Telegramda eslatadi', 'Kimga qo‘ng‘iroq qilish vaqti keldi, qaysi buyurtma shoshilinch: tizim o‘zi yozadi.'],
    ],
  },
  works: 'Allaqachon ishlayotgan tizimlar',
  price: {
    title: 'Buyurtma asosidagi CRM qancha turadi',
    text: 'Siz har oy har bir xodim uchun emas, ishlab chiqish uchun to‘laysiz. Server xarajatlari va aniq summani ish boshlanishidan oldin smetada ko‘rasiz.',
    items: [
      [
        'Necha kishi va nechta rol',
        'Huquqlari bir xil uch kishiga oddiy tizim yetadi. Filiallar, ombor va buxgalteriyaga o‘z ekranlari kerak.',
      ],
      [
        'Nimalar yig‘ilib qolgan',
        'Jadvallar, daftarlar va chatlardagi mijozlarni bir joyga to‘plab, takrorlarini olib tashlash kerak.',
      ],
      ['Nimaga ulash kerak', 'Sayt, Telegram-bot, to‘lov, telefoniya, ombor.'],
      ['Qanday hisobotlar kerak', 'Qancha ko‘p kesim kerak bo‘lsa, har kuni shuncha ko‘p ma’lumot yig‘ish kerak bo‘ladi.'],
    ],
  },
  faq: [
    {
      q: 'O‘z CRM tayyoridan nimasi bilan yaxshi?',
      a: 'U sizning ishingizga moslashadi, siz unga emas. Lekin oddiy savdo voronkasi yetarli bo‘lsa, tayyorini oling: bu tezroq va arzonroq. Qanday tanlashni [qo‘llanmada](/guides/custom-or-crm) tushuntirdik.',
    },
    {
      q: 'Mijozlarni Excel’dan ko‘chirish mumkinmi?',
      a: 'Ha. Jadvallarni yuborasiz, biz ularni bir ko‘rinishga keltiramiz, takrorlarni olib tashlaymiz va tizimga yuklaymiz.',
    },
    {
      q: 'CRM’ni qancha vaqtda qilasiz?',
      a: 'Birinchi ishlaydigan versiya muddati {webappTerm}. Ustaxona mashinalar, yozuvlar va ustalar bandligini yuritadigan [PitStop](/portfolio/pitstop) servisini to‘rt kishi 2 oyda qildik.',
    },
    {
      q: 'Mijozlar ma’lumotlari qayerda saqlanadi?',
      a: 'Qayerda saqlashni siz hal qilasiz: O‘zbekistondagi serverda yoki xorijda. 2026-yil 27-martdan biometrik va genetik ma’lumotlar hamda aloqa abonentlarining ma’lumotlari mamlakatda qolishi shart, qolganlarini qonun shartlari asosida chet elda saqlash mumkin. Batafsil [qo‘llanmada](/guides/custom-or-crm#data).',
    },
    {
      q: 'Tizim telefonda ishlaydimi?',
      a: 'Ha. U telefon, planshet va kompyuter brauzerida ochiladi, hech narsa o‘rnatish shart emas.',
    },
  ],
};
export default text;
