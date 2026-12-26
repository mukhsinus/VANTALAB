import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'Company websites for businesses in Uzbekistan',
  lead: 'A website you are happy to send a link to: services, projects, team, documents and contacts in three languages.',
  seo: {
    title: 'Company website development in Tashkent from {corporate} — VANTA LAB',
    description:
      'Company websites in Uzbekistan: up to 10 pages, a CMS panel, SEO basics, Russian, Uzbek and English. Price from {corporate}, timeline {corporateTerm}. Examples: Karolina Beauty Room, Eco Life Resort, Essenza.',
  },
  before: {
    title: 'Sound familiar?',
    items: [
      'You have a site but never share the link',
      'You email a 40 MB presentation instead',
      'The prices on it are two years old',
      'Asked for a website, you send Instagram',
    ],
    after: 'One link instead of a presentation',
    text: 'A partner opens it in the meeting, a customer at night on the phone. You change prices and news yourself, in a minute.',
  },
  demo: 'Construction company Binokor, projects and three languages',
  inside: {
    title: 'What is inside',
    items: [
      ['Up to 10 pages', 'About, services, projects, team, documents, jobs, contacts.'],
      ['CMS panel', 'You change texts, prices and photos yourself, without a developer.'],
      ['Three languages', 'Russian, Uzbek and English, each with its own address in search.'],
      ['Search basics', 'Headings, sitemap, markup and speed: what Google and Yandex look at.'],
      ['Leads on Telegram', 'The form sends a name and phone straight to your chat.'],
      ['Booking', 'If you need it, free slots are shown on the site itself, as at [Karolina Beauty Room](/portfolio/karolina).'],
    ],
  },
  works: 'Company websites we made',
  price: {
    title: 'What a company website costs',
    text: 'This includes up to 10 pages, a CMS panel, SEO basics and a mobile layout. We agree on the exact quote before work starts.',
    items: [
      ['How many different pages', 'Ten similar service pages are easier to make than five different ones.'],
      [
        'Whether texts and photos are ready',
        'Ready materials bring the launch closer. If there are none, we will discuss who prepares them.',
      ],
      ['Whether the site has to calculate', 'Booking, reservations, a price calculator: each of these adds work.'],
      ['How much motion you want', 'It can be calm, or it can be like this site.'],
    ],
  },
  faq: [
    {
      q: 'How long will the website take?',
      a: 'The timeline is {corporateTerm}. We launched the [Eco Life](/portfolio/ecolife) resort site with reservations in 72 hours, and [Karolina Beauty Room](/portfolio/karolina) with online booking for two salons in 7 days.',
    },
    {
      q: 'Can you redo our old site instead of making a new one?',
      a: 'Send the link. We will see what can stay and tell you straight which is cheaper: fixing it or making a new one.',
    },
    {
      q: 'Will people find the site in Google and Yandex?',
      a: 'We lay the groundwork from the start: clear addresses, headings, a sitemap, markup and speed. After that your place depends on texts, reviews and competitors. Nobody can promise first place, and [Google says so itself](https://developers.google.com/search/docs/beginner/do-i-need-seo).',
    },
    {
      q: 'Will you help with a domain and hosting?',
      a: 'Yes, we help you choose and connect them. Register the domain to your company from day one: then it stays yours whoever works on the site.',
    },
  ],
};
export default text;
