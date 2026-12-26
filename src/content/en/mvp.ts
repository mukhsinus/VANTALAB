import type { OfferText } from '../types';

const text: OfferText = {
  type: 'offer',
  title: 'An MVP for your startup in 1–3 weeks',
  lead: 'A first working version you can give to customers and show to an investor. One main feature, finished properly.',
  seo: {
    title: 'MVP development for startups in Uzbekistan from {webapp} — VANTA LAB',
    description:
      'We build MVPs in 1–3 weeks: a web service with sign-up, the main feature and an admin panel. Price from {webapp}. The Kodbekhzod contest portal took 2 weeks.',
  },
  before: {
    title: 'Sound familiar?',
    items: [
      'The idea has lived in slides for half a year',
      'The investor says “show me”, not “tell me”',
      'The feature list has grown to three pages',
      'Someone else has already launched it',
    ],
    after: 'People are already using it',
    text: 'The first people sign up, click, make mistakes and say what is missing. From there you decide by what they do, not by guesses.',
  },
  demo: 'Food delivery Dasturxon, customer accounts and payment',
  inside: {
    title: 'What goes into the first version',
    items: [
      ['One main feature', 'The one people come for. Everything else waits its turn on the list.'],
      ['Sign-up and login', 'Every user has their own account and their own data.'],
      ['Admin panel', 'You see who came and what they did, and you can fix anything.'],
      ['Payments, if you need them', 'Payme, Click or Uzum, to test the main thing: whether people will pay.'],
      ['Design without “it is just a draft”', 'The first version is small, but it looks like a finished product.'],
      ['Code you can build on', 'React, Node.js and an ordinary database. Version two does not start from scratch.'],
    ],
  },
  works: 'Services we launched',
  price: {
    title: 'What an MVP costs',
    text: 'The shorter the list, the sooner the launch. Together we cross out everything the first version can live without, and name the exact price before work starts.',
    items: [
      ['How many roles', 'Only a buyer, or also a seller, a courier and a moderator.'],
      ['Whether you need payments', 'They take time not only in code, but also in the contract with the payment service.'],
      ['Whether there is a design', 'Ready mockups speed things up. If there are none, we draw them.'],
      ['What goes beyond ordinary screens', 'Maps, video, 3D, notifications: each of these adds work.'],
    ],
  },
  faq: [
    {
      q: 'What is an MVP?',
      a: 'A minimum viable product: a first version where only the main thing works. It lets you test the idea on real people before you invest a lot.',
    },
    {
      q: 'Can you really do it in 1–3 weeks?',
      a: 'If the first version has one main feature, yes. Two of us built the [Kodbekhzod](/portfolio/bekhzod) portal, with participant accounts, uploads and jury scoring, in 2 weeks. A bigger service, [PitStop](/portfolio/pitstop), took 2 months.',
    },
    {
      q: 'I only have an idea and no brief. Is that enough?',
      a: 'Yes. Tell us who will use it and what they will do first. We will write the plan and the feature list together. If you would rather start on your own, take the [brief template](/guides/project-brief).',
    },
    {
      q: 'What happens after the first version?',
      a: 'We look at what people use and add the next feature. We stay in touch and keep developing the product.',
    },
  ],
};
export default text;
