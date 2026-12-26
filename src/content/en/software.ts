import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Custom software development in Tashkent',
  lead: 'We write programs around the way your business actually works: CRMs, accounting, customer accounts, booking, portals and internal systems.',
  seo: {
    title: 'Custom software development in Tashkent from {webapp} — VANTA LAB',
    description:
      'Software development studio in Uzbekistan: CRMs, internal systems, customer accounts, booking and web services. Price from {webapp}, timeline {webappTerm}.',
  },
  before: {
    title: 'Sound familiar?',
    items: [
      'Orders live in three chats and a notebook',
      'Every evening someone retypes the Excel file',
      'Ready software does all but the main thing',
      'To check the stock, you call the warehouse',
    ],
    after: 'One system instead of all that',
    text: 'Orders, customers, stock and reports sit in one place. Each person sees their part, and you see everything, on your phone too.',
  },
  demo: 'Warehouse and delivery Karvon, CRM and customer accounts',
  inside: {
    title: 'What we build to order',
    items: [
      ['CRM and accounting', 'Customers, orders, money and tasks in one system. More [about custom CRMs](/services/crm).'],
      ['Personal accounts', 'A customer, partner or employee signs in and sees their own orders, documents and statuses.'],
      [
        'Booking',
        'Free slots are visible right away and nobody is booked twice. This is how [Karolina Beauty Room](/portfolio/karolina) takes appointments.',
      ],
      [
        'Portals and platforms',
        'Applications, file uploads, review and scoring, as on the [Kodbekhzod](/portfolio/bekhzod) competition portal.',
      ],
      [
        'First versions of products',
        'A working product in 1–3 weeks to hand to customers and show to an investor. More [about MVPs](/services/mvp).',
      ],
      ['Links to other services', 'Payme and Click, Telegram, maps, email, warehouse: anything that has an API.'],
    ],
  },
  works: 'Systems you can open',
  price: {
    title: 'What custom software costs',
    text: 'This is where a first working version starts: one main task, solved completely. After that we grow the system step by step, and you know the price of each step before it begins.',
    items: [
      ['How many roles', 'Customer, manager, warehouse, director: each needs their own screens and permissions.'],
      ['What to connect', 'Payments, stock, tills, telephony. It is easiest when the other service has an open API.'],
      [
        'What data to move',
        'One clean spreadsheet moves easily. Five spreadsheets that name the same product differently have to be tidied up first.',
      ],
      [
        'Which reports you need',
        'Counting the orders of the day is simple. Profit by product and by employee takes more data and more work.',
      ],
    ],
  },
  faq: [
    {
      q: 'How long does development take?',
      a: 'The timeline is {webappTerm} for a first working version. The [Kodbekhzod](/portfolio/bekhzod) competition portal took 2 weeks. [PitStop](/portfolio/pitstop), a service for car workshops, took 2 months with four people on it.',
    },
    {
      q: 'What do you build with?',
      a: 'React, Next.js and TypeScript for the screens, Node.js for the server, PostgreSQL or MongoDB for the data. These are common technologies, so another developer can pick the project up quickly if you ever need one.',
    },
    {
      q: 'Would a ready-made program be simpler?',
      a: 'Often, yes. If an inexpensive subscription solves the task, we will say so. Your own software makes sense when the ready-made one forces you to change how you work. See the comparison [in our CRM guide](/guides/custom-or-crm).',
    },
    {
      q: 'What do you need from me to start?',
      a: 'Tell us how things work today: who takes the order, where it is written down and where it gets lost. No technical language needed. If you want to prepare, there is a [brief template](/guides/project-brief).',
    },
    {
      q: 'Do you work with companies outside Tashkent?',
      a: 'Yes, all over Uzbekistan. We talk on calls, send every version as a link and answer on Telegram.',
    },
  ],
};
export default text;
