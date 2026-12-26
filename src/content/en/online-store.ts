import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Online store development in Tashkent',
  lead: 'Catalog, cart, payment through Payme, Click or Uzum, and orders straight to Telegram. Turnkey, for businesses in Uzbekistan.',
  seo: {
    title: 'Online store development in Tashkent from {shop} — VANTA LAB',
    description:
      'Online stores in Uzbekistan: catalog, cart, Payme, Click and Uzum payments, orders in Telegram. Price from {shop}, timeline {shopTerm}. Live examples: Medicare, Manaku, Mazzo.',
  },
  before: {
    title: 'Sound familiar?',
    items: [
      'You send the price to everyone one by one',
      'They asked at night, you replied by noon',
      'The order was on a scrap of paper, now lost',
      'Only one person knows what is in stock',
    ],
    after: 'The store answers for you',
    text: 'Price, size and stock are on the page. A customer pays in a minute, even at three in the morning, and you see the order on Telegram and in the admin panel.',
  },
  demo: 'Clothing store Moda, catalog and Payme payment',
  inside: {
    title: 'What is inside',
    items: [
      ['Catalog', 'Categories, filters, sizes, colors and search. You add products yourself, without a developer.'],
      [
        'Cart and payment',
        'Payme, Click, Uzum or cash on delivery. We compare them [in the payments guide](/guides/online-payments).',
      ],
      ['Orders on Telegram', 'A new order arrives in your chat: name, phone, items and total.'],
      ['Customer account', 'A customer sees their orders and can repeat any of them.'],
      ['Admin panel', 'Prices, stock, discounts and order statuses are changed in one place.'],
      ['Three languages', 'Russian, Uzbek and English live at their own addresses, so people find the store in each language.'],
    ],
  },
  works: 'Stores you can walk into',
  price: {
    title: 'What an online store costs',
    text: 'This includes the catalog, cart, payment, customer accounts and the admin panel. We agree on the exact quote after a short brief, before work starts.',
    items: [
      ['How many products and variants', 'A hundred simple products go in faster than twenty with sizes, colors and sets.'],
      ['What to connect', 'Warehouse, till, CRM, delivery. Every link adds work.'],
      ['What design you want', 'A calm storefront is quicker to make than animation and 3D.'],
      ['How many languages', 'Translating product cards sometimes takes longer than writing the code.'],
    ],
  },
  faq: [
    {
      q: 'How long does an online store take?',
      a: 'The timeline is {shopTerm}. The [Mazzo](/portfolio/mazzo) bed linen store took 3 weeks, the [Medicare](/portfolio/medicare) store of medical supplies took 6 weeks, and [Manaku](/portfolio/manaku), with Payme payments and a Telegram bot, took 8 weeks.',
    },
    {
      q: 'Which payments can you connect?',
      a: 'Payme, Click, Uzum Bank and cash on delivery. You need a registered business and a contract with the payment service: you sign it, we connect it.',
    },
    {
      q: 'Can I change products and prices myself?',
      a: 'Yes. That is what the admin panel is for: products, photos, prices, stock and orders. No developer needed.',
    },
    {
      q: 'What has changed in the e-commerce law?',
      a: 'Since 12 December 2026 a seller must explain in advance how the buyer can return goods and get the money back. We make a separate page for it in the store, and you set the return terms.',
    },
    {
      q: 'I already have Instagram. Why a store?',
      a: 'Instagram shows a product but does not total a cart or take a payment. A store is found in search, works at night, and its link goes in your profile.',
    },
  ],
};
export default text;
