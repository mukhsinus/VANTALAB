import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'What a website costs in Uzbekistan',
  lead: 'Our landing pages start at {landing}, company websites at {corporate}, online stores at {shop} and custom software at {webapp}. Here is what makes up the price and where not to pay extra.',
  seo: {
    title: 'What a website costs in Uzbekistan: prices and timelines — VANTA LAB',
    description:
      'Website prices in Uzbekistan: landing page from {landing}, company website from {corporate}, online store from {shop}. What makes up the price and what you pay after launch.',
  },
  parts: [
    {
      id: 'prices',
      title: 'Prices and timelines',
      body: [
        'These are the starting prices of VANTA LAB. We name the exact price after a short brief, before work starts.',
        {
          table: [
            ['What', 'Price', 'Timeline', 'When it fits'],
            ['[Landing page](/services/landing)', 'from {landing}', '{landingTerm}', 'Ads, a single service, a new product'],
            [
              '[Company website](/services/corporate-website)',
              'from {corporate}',
              '{corporateTerm}',
              'Several services, partners, tenders',
            ],
            ['[Online store](/services/online-store)', 'from {shop}', '{shopTerm}', 'Products, a cart and payment'],
            ['[Custom software](/services/software)', 'from {webapp}', '{webappTerm}', 'CRM, customer accounts, booking'],
            ['[Telegram bot](/services/telegram-bot)', 'from {bot}', '{botTerm}', 'Answers and orders in a chat'],
          ],
        },
      ],
    },
    {
      id: 'why',
      title: 'Why “just a website” gets such different quotes',
      body: [
        'Two people ask for the same thing, and the quotes differ several times over. Five things make the difference.',
        {
          list: [
            '**How many different pages to design.** Ten similar service pages share one layout. Ten different ones need ten.',
            '**What the site has to calculate.** Showing a text is simple. Checking free slots, working out delivery or updating the stock takes longer.',
            '**What it connects to.** Payme, Click, CRM, Telegram: every link means code, a contract and testing.',
            '**How many languages.** Russian, Uzbek and English live at separate addresses, and everything has to be proofread in each.',
            '**Whose texts and photos.** Ready materials shorten the timeline more than paying extra for speed.',
          ],
        },
      ],
    },
    {
      id: 'template',
      title: 'Site builder, template or code',
      body: [
        {
          table: [
            ['', 'Site builder', 'CMS template', 'Custom code'],
            ['To start', 'Cheap, in an evening', 'Inexpensive, in a few days', 'Costs more, from 24 hours with us'],
            ['Every month', 'Subscription', 'Hosting and updates', 'Hosting'],
            ['Your own features', 'Only what is there', 'Through plugins', 'Anything'],
            ['Speed', 'Depends on the service', 'Depends on the plugins', 'In your hands'],
            ['Taking it with you', 'Usually not possible', 'Possible', 'Possible'],
          ],
        },
        'To test an idea over a weekend, take a site builder. If the site has to sell for years, calculate and grow, code makes more sense.',
      ],
    },
    {
      id: 'after',
      title: 'What a website costs after launch',
      body: [
        {
          list: [
            '**Domain.** Paid once a year. Register it to yourself or your company, not to the contractor.',
            '**Hosting or a server.** An inexpensive one is enough for a landing page. A store or a CRM needs a server with a database and backups.',
            '**Payment service.** It takes a percentage of every payment. More [in the guide to Payme, Click and Uzum](/guides/online-payments).',
            '**Changes and support.** Agree in advance on what they cost and how fast you get an answer.',
          ],
        },
      ],
    },
    {
      id: 'save',
      title: 'How to pay less',
      body: [
        {
          steps: [
            'Start with one goal: a request, a call or a purchase.',
            'Collect your logo, price list, photos and answers to common questions before the start.',
            'Launch the first version without anything that “might come in handy”.',
            'Show two or three websites you like and say why. It saves hours of discussion.',
          ],
        },
        'There is a ready template for this [in our guide to briefs](/guides/project-brief).',
      ],
    },
    {
      id: 'warning',
      title: 'What should worry you',
      body: [
        {
          list: [
            'You got a price without a single question.',
            'The portfolio is all pictures and not one live website.',
            'You are promised first place in Google. [Google itself says](https://developers.google.com/search/docs/beginner/do-i-need-seo) that nobody can guarantee it.',
            'The domain and the logins stay with the contractor.',
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: 'How much does a landing page cost in Tashkent?',
      a: 'At VANTA LAB it is from {landing}, timeline {landingTerm}. That includes the design, a mobile version, SEO basics and the launch.',
    },
    {
      q: 'How much does an online store with Payme or Click cost?',
      a: 'At VANTA LAB it is from {shop}, timeline {shopTerm}. The catalog, cart, payment, customer accounts and admin panel are included. The payment service fee is separate and paid by the store.',
    },
    {
      q: 'Why are the prices in dollars?',
      a: 'They are easier to compare that way. The exact amount and the payment terms are agreed in the quote before work starts.',
    },
  ],
  sources: [['Google: do you need an SEO?', 'https://developers.google.com/search/docs/beginner/do-i-need-seo']],
};
export default text;
