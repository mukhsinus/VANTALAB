import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'Telegram bot, website or web service: what your business needs',
  lead: 'A website finds new customers, a bot serves those who have already come, and a web service keeps the records. Here is how to tell where to start.',
  seo: {
    title: 'Telegram bot or website: which is better for business — VANTA LAB',
    description:
      'How a Telegram bot, a website and a web service differ, when a bot is enough and when you cannot do without a site. A table, prices and examples for businesses in Uzbekistan.',
  },
  parts: [
    {
      id: 'short',
      title: 'The short answer',
      body: [
        {
          table: [
            ['What hurts', 'Where to start'],
            [
              'You need new customers from search and ads',
              '[Landing page](/services/landing) or [website](/services/corporate-website)',
            ],
            ['The same questions in your DMs', '[Telegram bot](/services/telegram-bot)'],
            ['Many products, payments needed', '[Online store](/services/online-store)'],
            ['A mess with orders and stock', '[CRM](/services/crm)'],
            ['A new product that does not exist yet', '[MVP](/services/mvp)'],
          ],
        },
      ],
    },
    {
      id: 'compare',
      title: 'How they differ',
      body: [
        {
          table: [
            ['', 'Telegram bot', 'Website', 'Web service'],
            [
              'Who comes',
              'People who already know you',
              'New people from search, ads and AI assistants',
              'Your customers and employees',
            ],
            ['Found in Google', 'Almost never', 'Yes', 'Usually only the main page'],
            ['Showing a product', 'Photos and buttons', 'In as much detail as you like', 'Cards and tables'],
            ['Payment', 'Yes', 'Yes', 'Yes'],
            ['Order records', 'Simple', 'Simple', 'Complete'],
            ['Our price', 'from {bot}', 'from {landing}', 'from {webapp}'],
          ],
        },
      ],
    },
    {
      id: 'bot',
      title: 'When a bot is enough',
      body: [
        {
          list: [
            'Customers come from your channel or by recommendation.',
            'The questions repeat: price, address, opening hours.',
            'The order is simple: choose, give an address, pay.',
          ],
        },
        'The weak side of a bot is that nobody sees it from outside. Until a person has the link, the bot does not exist for them.',
      ],
    },
    {
      id: 'site',
      title: 'When you need a website',
      body: [
        {
          list: [
            'People look for you in Google and Yandex, or ask ChatGPT about businesses like yours.',
            'You are starting to advertise.',
            'The purchase takes thought: people compare, talk it over at home, come back in a week.',
            'Partners and tenders ask for a link.',
          ],
        },
      ],
    },
    {
      id: 'service',
      title: 'When you need a web service',
      body: [
        {
          list: [
            'Several people work with the same orders.',
            'Data is copied from one spreadsheet to another.',
            'Customers, partners or branches need their own login.',
          ],
        },
        'An example: in [PitStop](/portfolio/pitstop) a car workshop runs its cars, bookings and mechanics, and customers book by themselves.',
      ],
    },
    {
      id: 'together',
      title: 'How they work together',
      body: [
        'The website finds and convinces. The form sends the request to Telegram. The bot answers and reminds. The CRM keeps the history.',
        'You do not have to start with everything at once. The [Manaku](/portfolio/manaku) store runs on two parts: people choose furniture on the site, and a bot reports every request.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can a Telegram bot replace a website?',
      a: 'For regular customers, yes. A bot will not bring new ones by itself: neither search nor AI assistants show it. So it is worth having at least a landing page.',
    },
    {
      q: 'What is cheaper: a bot or a website?',
      a: 'At VANTA LAB a bot starts at {bot} and a landing page at {landing}. But comparing them by price makes little sense, because they do different jobs.',
    },
  ],
};
export default text;
