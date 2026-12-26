import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Toshkentda buyurtma asosida dastur yaratish',
  lead: 'Dasturlarni aynan sizning biznesingiz qanday ishlashiga moslab yozamiz: CRM, hisob-kitob, shaxsiy kabinetlar, bron qilish, portallar va ichki tizimlar.',
  seo: {
    title: 'Toshkentda dasturiy ta’minot ishlab chiqish, {webapp} dan — VANTA LAB',
    description:
      'O‘zbekistondagi dasturiy ta’minot studiyasi: CRM, hisob tizimlari, shaxsiy kabinetlar, bron qilish va veb-servislar. Narxi {webapp} dan, muddati {webappTerm}.',
  },
  before: {
    title: 'Tanishmi?',
    items: [
      'Buyurtmalar uchta chatda va bitta daftarda',
      'Excel jadvalini har oqshom qo‘lda ko‘chiramiz',
      'Tayyor dasturda hammasi bor, keragi yo‘q',
      'Qoldiqni bilish uchun omborga telefon qilamiz',
    ],
    after: 'Hammasining o‘rniga bitta tizim',
    text: 'Buyurtmalar, mijozlar, ombor va hisobotlar bir joyda turadi. Har bir xodim o‘ziga keraklisini ko‘radi, siz esa hammasini, telefondan ham.',
  },
  demo: 'Ombor va yetkazib berish Karvon, CRM va shaxsiy kabinet',
  inside: {
    title: 'Buyurtma asosida nimalar yozamiz',
    items: [
      ['CRM va hisob', 'Mijozlar, buyurtmalar, pul va vazifalar bitta tizimda. Batafsil: [buyurtma asosida CRM](/services/crm).'],
      [
        'Shaxsiy kabinetlar',
        'Mijoz, hamkor yoki xodim o‘z kabinetiga kiradi va buyurtmalari, hujjatlari hamda ularning holatini ko‘radi.',
      ],
      [
        'Bron qilish va yozilish',
        'Bo‘sh vaqt darhol ko‘rinadi, bir vaqtga ikki kishi yozilib qolmaydi. [Karolina Beauty Room](/portfolio/karolina) mijozlarni shunday yozadi.',
      ],
      [
        'Portallar va platformalar',
        'Arizalar, fayl yuklash, tekshirish va baholash: [Kodbekhzod](/portfolio/bekhzod) tanlovi portalidagi kabi.',
      ],
      [
        'Mahsulotning birinchi versiyasi',
        '1–3 haftada mijozlarga berish va investorga ko‘rsatish mumkin bo‘lgan ishlaydigan mahsulot. Batafsil: [MVP](/services/mvp).',
      ],
      ['Boshqa servislarga ulash', 'Payme va Click, Telegram, xaritalar, email, ombor: API’si bor hamma narsa.'],
    ],
  },
  works: 'Ochib ko‘rish mumkin bo‘lgan tizimlar',
  price: {
    title: 'Maxsus dastur qancha turadi',
    text: 'Birinchi ishlaydigan versiya shu summadan boshlanadi: bitta asosiy vazifa oxirigacha yechiladi. Keyin tizimni bosqichma-bosqich rivojlantiramiz, har bir bosqich narxini u boshlanishidan oldin bilasiz.',
    items: [
      ['Nechta rol bor', 'Mijoz, menejer, ombor, direktor: har birining o‘z ekranlari va o‘z huquqlari bo‘ladi.'],
      ['Nimaga ulash kerak', 'To‘lov, ombor, kassa, telefoniya. Servisning ochiq API’si bo‘lsa, hammasi osonroq.'],
      [
        'Qanday ma’lumotni ko‘chirish kerak',
        'Bitta toza jadval oson ko‘chadi. Bitta mahsulot har xil nomlangan beshta jadvalni avval tartibga keltiramiz.',
      ],
      [
        'Qanday hisobotlar kerak',
        'Bir kunlik buyurtmalarni sanash oson. Har bir mahsulot va xodim bo‘yicha foyda ko‘proq ma’lumot va ko‘proq ish talab qiladi.',
      ],
    ],
  },
  faq: [
    {
      q: 'Ishlab chiqish qancha vaqt oladi?',
      a: 'Birinchi ishlaydigan versiya muddati {webappTerm}. [Kodbekhzod](/portfolio/bekhzod) tanlovi portalini 2 haftada qildik. Avtoustaxonalar uchun [PitStop](/portfolio/pitstop) servisi 2 oy oldi, unda to‘rt kishi ishladi.',
    },
    {
      q: 'Qaysi texnologiyalarda yozasiz?',
      a: 'Ekranlar uchun React, Next.js va TypeScript, server uchun Node.js, ma’lumotlar uchun PostgreSQL yoki MongoDB. Bular keng tarqalgan texnologiyalar: boshqa dasturchi kerak bo‘lib qolsa, u tez tushunib oladi.',
    },
    {
      q: 'Balki tayyor dastur olish osonroqdir?',
      a: 'Ko‘pincha shunday. Vazifani arzon obuna hal qilsa, buni ochiq aytamiz. O‘z dasturingiz tayyori ishingizni o‘ziga moslashtirishga majbur qilganda kerak bo‘ladi. Taqqoslash [CRM haqidagi qo‘llanmada](/guides/custom-or-crm).',
    },
    {
      q: 'Boshlash uchun mendan nima kerak?',
      a: 'Hozir hammasi qanday ishlashini aytib berish: buyurtmani kim oladi, qayerga yozadi va u qayerda yo‘qoladi. Texnik til shart emas. Tayyorlanib kelmoqchi bo‘lsangiz, [texnik topshiriq shabloni](/guides/project-brief) bor.',
    },
    {
      q: 'Toshkentdan tashqaridagi kompaniyalar bilan ishlaysizmi?',
      a: 'Ha, butun O‘zbekiston bo‘ylab. Qo‘ng‘iroqda gaplashamiz, har bir versiyani havola orqali ko‘rsatamiz va Telegramda javob beramiz.',
    },
  ],
};
export default text;
