import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Telegram bots for business in Uzbekistan',
  lead: 'A bot answers, takes orders and passes them to you while you are busy. Customers install nothing: they already have Telegram.',
  seo: {
    title: 'Telegram bot development in Tashkent from {bot} — VANTA LAB',
    description:
      'Telegram bots for business in Uzbekistan: auto-replies, orders and leads, booking, Click and Payme payments, CRM integration. Price from {bot}, timeline after a short brief.',
  },
  before: {
    title: 'Sound familiar?',
    items: [
      'You answer “how much?” forty times a day',
      'Seven wrote at night, one waited for you',
      'You look for an order in last week’s chat',
      'The front desk was busy, the client left',
    ],
    after: 'The bot has already replied',
    text: 'Price, address, booking and order without waiting. A difficult question goes to a person, and the conversation carries on.',
  },
  demo: 'Telegram bot for flower delivery Lola, catalog',
  inside: {
    title: 'What a bot can do',
    items: [
      ['Answers by itself', 'Prices, hours, address and common questions, in Russian, Uzbek and English.'],
      ['Takes orders', 'Catalog, cart and delivery address right in the chat.'],
      ['Books a time', 'Shows free slots and reminds people about the visit.'],
      ['Reports leads', 'A request from the website lands in your team chat, as at the [Manaku](/portfolio/manaku) store.'],
      ['Takes payments', 'Click and Payme can be connected to a bot too. More [about payments](/guides/online-payments).'],
      ['Passes data to your CRM', 'A chat with an order becomes a customer card.'],
    ],
  },
  works: 'A bot that already reports leads',
  price: {
    title: 'What a bot costs',
    text: 'This is where a simple bot starts: it answers questions and passes on requests. We name the exact price and timeline after a short brief, as both depend on the scenario.',
    items: [
      ['How many scenarios', 'Answers and a request, or also a catalog, cart, delivery and returns.'],
      ['Whether you need payments', 'You will need a registered business and a contract with a payment service.'],
      ['What to connect', 'CRM, warehouse, website, Google Sheets.'],
      ['Who changes the texts', 'You ask us once a year, or change them yourself every day in a panel.'],
    ],
  },
  faq: [
    {
      q: 'A bot or a website: which one?',
      a: 'A bot is handy for people who already know you. A website is found in search and through AI assistants by those who do not. They often work together: the site brings people in, the bot serves them. More [in the guide](/guides/bot-or-website).',
    },
    {
      q: 'How long does a bot take?',
      a: 'It depends on the scenario, so we name the timeline after a short brief. Describe what the bot should do, and within an hour we will tell you how long it takes.',
    },
    {
      q: 'Can the bot speak Uzbek?',
      a: 'Yes: Uzbek, Russian and English. The customer picks a language in the first message.',
    },
    {
      q: 'What if the bot does not understand a question?',
      a: 'It calls a person. Every scenario ends with a human answer, not a dead end.',
    },
  ],
};
export default text;
