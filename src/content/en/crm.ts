import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Custom CRM and internal systems',
  lead: 'A system with exactly as many fields as you need. Customers, orders, stock and reports in one place, in Russian, Uzbek and English.',
  seo: {
    title: 'Custom CRM development in Tashkent from {webapp} — VANTA LAB',
    description:
      'Custom CRMs for business in Uzbekistan: customers, leads, orders, stock, reports and Telegram reminders. Price from {webapp}, timeline {webappTerm}.',
  },
  before: {
    title: 'Sound familiar?',
    items: [
      'A manager left and took the customers along',
      'A website lead sank in the group chat',
      'Only Dilshod remembers who to call back',
      'The monthly report takes three days',
    ],
    after: 'The customers stay with the company',
    text: 'Every lead becomes a card: who, what and when to call back. The person in charge sees their tasks, the director sees the whole picture.',
  },
  demo: 'Training center Ziyo, CRM and customer accounts',
  inside: {
    title: 'What such a system does',
    items: [
      [
        'Remembers the customer',
        'Phone, order history and agreements. A new manager picks up exactly where the last one stopped.',
      ],
      ['Loses no leads', 'From the website, Telegram or an operator: they all land in one list, and each has someone in charge.'],
      ['Shows the status', 'New, in progress, ready, paid. The names and the order are the ones you already use.'],
      ['Counts the stock', 'Something is sold and the stock goes down. Nobody copies anything by hand.'],
      ['Splits access', 'A manager sees their customers, the warehouse sees shipments, the director sees the money.'],
      ['Reminds on Telegram', 'Who to call back and which order is urgent: the system writes first.'],
    ],
  },
  works: 'Systems already at work',
  price: {
    title: 'What a custom CRM costs',
    text: 'You pay for development, not for every employee every month. Server costs and the exact total are in the quote before work starts.',
    items: [
      [
        'How many people and roles',
        'Three people with the same rights need a simple system. Branches, a warehouse and accounting need screens of their own.',
      ],
      [
        'What you already have',
        'Customers from spreadsheets, notebooks and chats have to be brought together and cleared of duplicates.',
      ],
      ['What to connect', 'Website, Telegram bot, payments, telephony, warehouse.'],
      ['Which reports you need', 'The more angles you want, the more data has to be collected every day.'],
    ],
  },
  faq: [
    {
      q: 'Why is a custom CRM better than a ready-made one?',
      a: 'It follows your work, not the other way round. But if an ordinary sales pipeline is enough for you, take a ready-made one: it is faster and cheaper. We explain how to choose [in the guide](/guides/custom-or-crm).',
    },
    {
      q: 'Can you move our customers from Excel?',
      a: 'Yes. You send the spreadsheets, we bring them to one format, remove duplicates and load them into the system.',
    },
    {
      q: 'How long does a CRM take?',
      a: 'The timeline is {webappTerm} for a first working version. [PitStop](/portfolio/pitstop), where a workshop runs its cars, bookings and mechanics, took four people 2 months.',
    },
    {
      q: 'Where will customer data be stored?',
      a: 'Wherever you decide: on a server in Uzbekistan or abroad. Since 27 March 2026 biometric data, genetic data and data about telecom subscribers must stay in the country. The rest may be stored abroad under the conditions of the law. Details are [in the guide](/guides/custom-or-crm#data).',
    },
    {
      q: 'Does the system work on a phone?',
      a: 'Yes. It opens in the browser of a phone, tablet or computer, and there is nothing to install.',
    },
  ],
};
export default text;
