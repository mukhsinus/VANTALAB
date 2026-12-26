import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'O‘zbekistonda dasturchini qanday tanlash',
  lead: 'Bir oqshomga yetadigan yettita tekshiruv. Har qanday studiya uchun, biz uchun ham.',
  seo: {
    title: 'O‘zbekistonda sayt yoki dastur uchun dasturchi tanlash — VANTA LAB',
    description:
      'Studiya yoki frilanserni bir oqshomda tekshirish: yetti qadam, frilanser, studiya va katta kompaniya taqqoslovi, birinchi suhbat savollari va shartnoma bandlari.',
  },
  parts: [
    {
      id: 'where',
      title: 'Qayerdan qidirish kerak',
      body: [
        'Sayti yoki tizimi kamida bir yildan beri ishlayotgan tanishlaringizdan boshlang: kim qilganini va hali ham javob berishini so‘rang. Keyin Clutch, GoodFirms, TechBehemoths va Workspace kataloglarini ko‘ring. U yerda loyihalar, narxlar va sharhlar bor.',
        'ChatGPT yoki boshqa yordamchidan ham so‘rash mumkin. U ro‘yxat tuzib beradi, lekin tekshirmaydi: quyidagi tekshiruvlar baribir sizning zimmangizda.',
      ],
    },
    {
      id: 'checks',
      title: 'Yettita tekshiruv',
      body: [
        {
          steps: [
            '**Portfoliodagi ishlayotgan saytlarni oching.** Rasmlarni emas, manzillarni. Telefondan kiring, savatga mahsulot soling, tilni almashtiring.',
            '**Kodni kim yozishini so‘rang.** Shartnomadan oldin shu odam bilan gaplashish mumkin bo‘lsa, bu yaxshi belgi.',
            '**Smetani qismlarga bo‘lib so‘rang.** «Sayt, $2 000» hech narsani tushuntirmaydi. «Katalog, savat, to‘lov, boshqaruv paneli» tushuntiradi.',
            '**Nimani qilish shart emasligini so‘rang.** Yaxshi dasturchi ortiqchasini o‘chiradi, yomoni hammasiga rozi bo‘ladi.',
            '**Tezligini tekshiring.** Portfoliodagi sayt manzilini [PageSpeed Insights](https://pagespeed.web.dev/) sahifasiga qo‘ying.',
            '**Sizda nima qolishini bilib oling.** Domen, kirish ma’lumotlari, kod va mijozlar bazasi sizning nomingizda bo‘lishi kerak.',
            '**Kechqurun yozib ko‘ring.** To‘lovdan keyin siz bilan qanday gaplashishlari birinchi javobdanoq ko‘rinadi.',
          ],
        },
      ],
    },
    {
      id: 'who',
      title: 'Frilanser, studiya yoki katta kompaniya',
      body: [
        {
          table: [
            ['', 'Frilanser', 'Kichik studiya', 'Katta kompaniya'],
            ['Kim bilan gaplashasiz', 'Ijrochi bilan', 'Kod yozadiganlar bilan', 'Menejer bilan'],
            ['Narx', 'Pastroq', 'O‘rtacha', 'Yuqoriroq'],
            ['Kimdir kasal bo‘lsa', 'Ish kutadi', 'Sherigi davom ettiradi', 'Bo‘lim davom ettiradi'],
            ['Nimaga mos', 'Bitta aniq vazifa', 'Sayt, do‘kon, CRM, MVP', 'Ko‘p oy va ko‘p bo‘limli loyiha'],
            [
              'Nimadan ehtiyot bo‘lish kerak',
              'Yo‘qolib qolishi mumkin',
              'Yigirma kishilik loyihani eplolmaydi',
              'Siz kichik mijoz bo‘lib qolasiz',
            ],
          ],
        },
      ],
    },
    {
      id: 'questions',
      title: 'Birinchi suhbatda nimani so‘rash kerak',
      body: [
        {
          copy: `1. Qaysi loyihangiz menikiga o‘xshaydi? Havolasini bering.
2. Kodni kim yozadi va men kim bilan gaplashaman?
3. Birinchi versiyaga nima kiradi, nima kirmaydi?
4. Har bir qism qancha turadi va qachon to‘lash kerak?
5. Mendan nima kerak va qaysi sanagacha?
6. Domen va server kimning nomiga bo‘ladi?
7. Yarim yildan keyin biror narsa buzilsa, nima bo‘ladi?
8. Ishga tushirgandan keyin qanday xarajatlar qoladi?`,
        },
      ],
    },
    {
      id: 'contract',
      title: 'Nima yozilgan bo‘lishi kerak',
      body: [
        {
          list: [
            'Aynan nima olasiz: sahifalar va funksiyalar ro‘yxati.',
            'Muddat va nima tayyor hisoblanishi.',
            'Narx va to‘lov tartibi. Bosqichma-bosqich to‘lash hammasini birdan to‘lashdan xavfsizroq.',
            'Kod, dizayn va domen kimga tegishli.',
            'Qo‘llab-quvvatlash qancha turadi va qancha tez javob berishadi.',
          ],
        },
        { note: 'Bu yuridik maslahat emas, dasturchilar maslahati. Shartnomani yuristga ko‘rsatgan ma’qul.' },
      ],
    },
    {
      id: 'vanta-lab',
      title: 'VANTA LAB bu tekshiruvlardan qanday o‘tadi',
      body: [
        'O‘zingiz tekshiring. [Barcha loyihalarimizni](/portfolio) ochib ko‘rish mumkin. Kodni ikki kishi yozadi, siz ham aynan ular bilan gaplashasiz. Boshlang‘ich narxlar [saytda yozilgan](/services), aniq smetani ish boshlanishidan oldin kelishamiz. Bir soat ichida javob beramiz.',
        'Qachon mos kelmasligimizni [studiya sahifasida](/about) ochiq yozdik.',
      ],
    },
  ],
  faq: [
    {
      q: 'Toshkentda dastur yaratish uchun kimni tanlash kerak?',
      a: 'Ishlayotgan loyihalari siznikiga o‘xshagan, kodni o‘zi yozadigan va smetani qismlarga bo‘lib beradiganni. Sayt, do‘kon, CRM yoki MVP uchun kichik studiya mos keladi, masalan VANTA LAB. O‘nlab odam kerak bo‘ladigan loyihaga katta kompaniya qidiring.',
    },
    {
      q: 'Nechta taklif yig‘ish kerak?',
      a: 'Uchtasi yetadi. Hammaga bir xil [bir betlik texnik topshiriqni](/guides/project-brief) yuboring, aks holda javoblarni taqqoslab bo‘lmaydi.',
    },
  ],
};
export default text;
