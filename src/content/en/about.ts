import type { AboutText } from '../types';

const text: AboutText = {
  type: 'about',
  title: 'A small but powerful development studio',
  lead: 'VANTA LAB builds custom software: CRMs, web services, online stores, websites and Telegram bots. We are based in Tashkent and work with businesses all over Uzbekistan.',
  seo: {
    title: 'VANTA LAB — software development studio in Tashkent, Uzbekistan',
    description:
      'Who we are: a development team from Tashkent. We build CRMs, web services, online stores, websites and Telegram bots to order. Prices, technologies, projects, contacts and an honest list of when we are not a fit.',
  },
  facts: [
    [
      'What we build',
      '[Custom software](/services/software), [CRMs and internal systems](/services/crm), [MVPs for startups](/services/mvp), [online stores](/services/online-store), [company websites](/services/corporate-website), [landing pages](/services/landing) and [Telegram bots](/services/telegram-bot)',
    ],
    ['Where', 'Tashkent, Uzbekistan. We work remotely with the whole country'],
    ['Legal entity', 'VANTA LAB LLC'],
    [
      'Team',
      'Two people, a CEO and a co-founder, and both write code. For large projects there are four of us, as on [PitStop](/portfolio/pitstop)',
    ],
    ['Languages', 'Russian, Uzbek, English'],
    [
      'Projects',
      'Ten, and [you can open every one](/portfolio): healthcare, furniture, construction, travel, beauty, culture, car repair',
    ],
    [
      'Prices',
      'Landing page from {landing}, company website from {corporate}, online store from {shop}, custom software from {webapp}, Telegram bot from {bot}',
    ],
    ['Technologies', 'React, Next.js, TypeScript, Node.js, PostgreSQL, MongoDB'],
    ['How fast we reply', 'Within an hour. A plan and a quote follow within one business day'],
    ['Contact', 'Telegram [@LLC_VANTALAB](https://t.me/LLC_VANTALAB), phone +998 90 317 38 08, email info@vantalab.uz'],
  ],
  values: {
    title: 'How we work',
    items: [
      ['Quality', 'We draw the design for your brand and test the code on phones and computers before launch.'],
      ['Honesty', 'Clear prices, real deadlines, no surprises. If a ready-made program is enough for you, we will say so.'],
      ['Speed', 'We reply within an hour and launch landing pages from 24 hours.'],
      ['Support', 'We do not leave clients after launch: we watch, fix and develop.'],
    ],
  },
  fit: {
    title: 'Are we a fit',
    yes: [
      'We are, if',
      [
        'You need a website, store, CRM or bot and want to talk to the developer directly',
        'A ready-made program does not suit you and you need your own soon',
        'You want to look as good as the big companies',
        'Your customers speak two or three languages',
      ],
    ],
    no: [
      'We are not, if',
      [
        'You need twenty developers tomorrow',
        'A ready-made subscription already solves the task: we will tell you ourselves',
        'You want a guaranteed first place in Google: nobody can give it, Google included',
        'You want the cheapest template website',
      ],
    ],
  },
};
export default text;
