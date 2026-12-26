import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'Custom CRM or ready-made: which to choose',
  lead: 'A ready-made one is faster and cheaper to start with. Your own makes sense when the ready-made one forces you to change how you work. We compare them and say honestly when you do not need us.',
  seo: {
    title: 'Custom CRM or ready-made: how to choose and what to count — VANTA LAB',
    description:
      'When Bitrix24 or amoCRM is enough and when you need a custom CRM. The cost over three years, a comparison table and where to store customer data in Uzbekistan.',
  },
  parts: [
    {
      id: 'ready',
      title: 'Take a ready-made one if',
      body: [
        {
          list: [
            'You have an ordinary pipeline: lead, call, deal.',
            'Only a few people will use it.',
            'You need to start tomorrow.',
            'You do not know yet what exactly you want to track.',
          ],
        },
        'They charge in different ways. Bitrix24 takes one price per company with a limit on the number of users, amoCRM charges for each user per month.',
      ],
    },
    {
      id: 'own',
      title: 'You need your own if',
      body: [
        {
          list: [
            'Half the fields in the ready-made CRM are empty, and the ones you need are missing.',
            'Excel and a notebook still live next to the CRM.',
            'The team is growing, and the subscription grows with it.',
            'What you track is unusual: cars under repair, study groups, hotel rooms, competition entries.',
            'Customers or partners need their own login too.',
          ],
        },
      ],
    },
    {
      id: 'count',
      title: 'How to count',
      body: [
        {
          steps: [
            'Take the monthly subscription price for all employees.',
            'Multiply it by 36 months.',
            'Add the setup, paid modules and the hours spent working around what does not fit.',
            'Compare it with a quote for your own system. Ours starts at {webapp}; add a server and support to it.',
          ],
        },
        'If the totals are close, take the ready-made one. Your own system should win clearly: in money, or in what the ready-made one simply cannot do.',
      ],
    },
    {
      id: 'compare',
      title: 'Comparison',
      body: [
        {
          table: [
            ['', 'Ready-made CRM', 'Custom CRM'],
            ['Start', 'Today', '{webappTerm}'],
            ['Payment', 'Every month', 'For development, then server and support'],
            ['New features', 'What the maker decided', 'What you need'],
            ['If the service leaves the market', 'You have to move', 'The system stays with you'],
            ['Training', 'There are courses and videos', 'The screens follow your work'],
          ],
        },
      ],
    },
    {
      id: 'data',
      title: 'Where to store customer data',
      body: [
        'Law ZRU-1125 has been in force since 27 March 2026. Biometric data, genetic data and data about telecom subscribers must stay in Uzbekistan.',
        'Other personal data may be stored abroad if one of these conditions is met: the country is on the approved list, standard contractual terms are signed, or international standards are followed. This also applies to ready-made CRMs whose servers are abroad.',
        { note: 'Practice under the new law is only taking shape. Check the details with a lawyer.' },
      ],
    },
    {
      id: 'middle',
      title: 'The third way',
      body: [
        'You can keep the ready-made CRM and build only what it lacks: a [bot](/services/telegram-bot) that creates deals by itself, or an account for your customers. If one day that is not enough either, you will already know exactly what [your own system](/services/crm) should be.',
      ],
    },
  ],
  faq: [
    {
      q: 'How much does a custom CRM cost in Uzbekistan?',
      a: 'At VANTA LAB it is from {webapp}, and the timeline is {webappTerm} for a first working version. We name the exact price after a brief, before work starts.',
    },
    {
      q: 'Can we move from a ready-made CRM to our own?',
      a: 'Yes. Customers and deals are exported as a spreadsheet, tidied up and loaded into the new system. For a while both run side by side so that nothing is lost.',
    },
  ],
  sources: [
    ['Bitrix24: prices', 'https://www.bitrix24.com/prices/'],
    ['vc.ru: what amoCRM costs to set up', 'https://vc.ru/marketing/2949862-stoimost-vnedreniya-amocrm'],
    ['Lex.uz: law ZRU-1125', 'https://lex.uz/docs/8104580'],
    [
      'Kursiv: which data may be stored abroad',
      'https://uz.kursiv.media/opinions/dannye-klientov-mozhno-hranit-za-rubezhom-chto-kompanii-proverit-do-perenosa/',
    ],
    ['Spot: personal data', 'https://www.spot.uz/ru/2026/03/27/personal-data/'],
  ],
};
export default text;
