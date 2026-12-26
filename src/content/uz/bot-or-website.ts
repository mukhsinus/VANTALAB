import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'Telegram-bot, sayt yoki veb-servis: biznesga nima kerak',
  lead: 'Sayt yangi mijozlarni topadi, bot kelganlarga xizmat ko‘rsatadi, veb-servis hisobni yuritadi. Nimadan boshlash kerakligini tushunamiz.',
  seo: {
    title: 'Telegram-bot yoki sayt: biznes uchun qaysi biri yaxshi — VANTA LAB',
    description:
      'Telegram-bot, sayt va veb-servis nimasi bilan farq qiladi, qachon bot yetadi va qachon saytsiz bo‘lmaydi. O‘zbekistondagi biznes uchun jadval, narxlar va misollar.',
  },
  parts: [
    {
      id: 'short',
      title: 'Qisqa javob',
      body: [
        {
          table: [
            ['Muammo nimada', 'Nimadan boshlash kerak'],
            [
              'Qidiruv va reklamadan yangi mijozlar kerak',
              '[Landing](/services/landing) yoki [sayt](/services/corporate-website)',
            ],
            ['Directda bir xil savollar', '[Telegram-bot](/services/telegram-bot)'],
            ['Mahsulot ko‘p, to‘lov kerak', '[Onlayn do‘kon](/services/online-store)'],
            ['Buyurtma va omborda chalkashlik', '[CRM](/services/crm)'],
            ['Hali yo‘q bo‘lgan yangi mahsulot', '[MVP](/services/mvp)'],
          ],
        },
      ],
    },
    {
      id: 'compare',
      title: 'Ular nimasi bilan farq qiladi',
      body: [
        {
          table: [
            ['', 'Telegram-bot', 'Sayt', 'Veb-servis'],
            [
              'Kim keladi',
              'Sizni allaqachon biladiganlar',
              'Qidiruv, reklama va AI yordamchilardan yangi odamlar',
              'Mijozlaringiz va xodimlaringiz',
            ],
            ['Google’da topiladimi', 'Deyarli hech qachon', 'Ha', 'Odatda faqat bosh sahifasi'],
            ['Mahsulotni ko‘rsatish', 'Rasm va tugmalar', 'Istagancha batafsil', 'Kartochka va jadvallar'],
            ['To‘lov', 'Bor', 'Bor', 'Bor'],
            ['Buyurtmalar hisobi', 'Oddiy', 'Oddiy', 'To‘liq'],
            ['Bizdagi narx', '{bot} dan', '{landing} dan', '{webapp} dan'],
          ],
        },
      ],
    },
    {
      id: 'bot',
      title: 'Qachon bot yetadi',
      body: [
        {
          list: [
            'Mijozlar kanalingizdan yoki tavsiya bilan keladi.',
            'Savollar takrorlanadi: narx, manzil, ish vaqti.',
            'Buyurtma oddiy: tanlash, manzil yozish, to‘lash.',
          ],
        },
        'Botning zaif joyi shuki, u tashqaridan ko‘rinmaydi. Odam havolani olmaguncha bot u uchun mavjud emas.',
      ],
    },
    {
      id: 'site',
      title: 'Qachon sayt kerak',
      body: [
        {
          list: [
            'Sizni Google va Yandexda qidirishadi yoki siz kabilar haqida ChatGPT’dan so‘rashadi.',
            'Reklama boshlayapsiz.',
            'Xarid haqida o‘ylab ko‘rishadi: taqqoslashadi, uyda maslahatlashishadi, bir haftadan keyin qaytishadi.',
            'Hamkorlar va tenderlar havola so‘raydi.',
          ],
        },
      ],
    },
    {
      id: 'service',
      title: 'Qachon veb-servis kerak',
      body: [
        {
          list: [
            'Bitta buyurtma bilan bir necha kishi ishlaydi.',
            'Ma’lumotni jadvaldan jadvalga ko‘chirishadi.',
            'Mijozlar, hamkorlar yoki filiallarga alohida kirish kerak.',
          ],
        },
        'Misol: [PitStop](/portfolio/pitstop) servisida avtoustaxona mashinalar, yozuvlar va ustalar bandligini yuritadi, mijoz esa o‘zi yoziladi.',
      ],
    },
    {
      id: 'together',
      title: 'Ular birga qanday ishlaydi',
      body: [
        'Sayt topadi va ishontiradi. Forma arizani Telegramga yuboradi. Bot javob beradi va eslatadi. CRM tarixni saqlaydi.',
        'Hammasidan birdan boshlash shart emas. [Manaku](/portfolio/manaku) do‘koni ikki qismdan iborat: mebelni saytda tanlashadi, har bir ariza haqida esa bot xabar beradi.',
      ],
    },
  ],
  faq: [
    {
      q: 'Telegram-bot sayt o‘rnini bosa oladimi?',
      a: 'Doimiy mijozlar uchun ha. Yangilarini bot o‘zi olib kelmaydi: uni qidiruv ham, AI yordamchilar ham ko‘rsatmaydi. Shuning uchun hech bo‘lmasa landing bo‘lgani ma’qul.',
    },
    {
      q: 'Qaysi biri arzonroq: botmi yoki sayt?',
      a: 'VANTA LAB’da bot {bot} dan, landing {landing} dan boshlanadi. Lekin ularni narxi bo‘yicha taqqoslashning ma’nosi kam: ular har xil vazifani bajaradi.',
    },
  ],
};
export default text;
