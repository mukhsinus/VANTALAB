import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'Payme, Click and Uzum: taking payments on your site',
  lead: 'For a site to accept Uzcard and Humo cards you need a registered business, a contract with a payment service and a connection to the site. We compare the terms and go through the steps.',
  seo: {
    title: 'Payme, Click and Uzum on a website: fees and steps — VANTA LAB',
    description:
      'Payme, Click and Uzum Bank fees for a website, the documents you need, how the connection works and what the e-commerce law changed on 12 December 2026.',
  },
  parts: [
    {
      id: 'compare',
      title: 'Comparison',
      body: [
        {
          table: [
            ['Service', 'Fee', 'What matters'],
            [
              'Payme',
              '2% for an online store, 1.5% without a link to your database, 1% for payment on the spot by QR',
              'To activate a cash desk you need an ePOS terminal from your bank',
            ],
            [
              'Click',
              'From 1.5 to 2.5% depending on the line of business',
              'A self-employed person can take money by QR code without a contract',
            ],
            [
              'Uzum Bank',
              'Sources differ: 0% for Uzum cards and 0.4% for others, or 2%',
              'Depends on the type of acquiring, ask the bank for the rate',
            ],
          ],
        },
        {
          note: 'Rates change and depend on what you sell. We checked them on 26 December 2026; ask the service itself before you sign.',
        },
      ],
    },
    {
      id: 'documents',
      title: 'What you will need',
      body: [
        {
          list: [
            '**A registered business.** A cash desk on a website requires a sole proprietor (IE), a private enterprise or an LLC, and a contract.',
            '**Documents.** The director’s passport and the registration certificate, plus the VAT certificate if you pay VAT. Uzum Bank also asks for bank details, a logo and the order appointing the director, except for sole proprietors.',
            '**An ePOS terminal.** Your bank issues it, and Payme needs it for the cash desk.',
            '**MXIK (IKPU) codes.** These are 17-digit product codes. You look them up at [tasnif.soliq.uz](https://tasnif.soliq.uz), and for goods you bought you use the supplier’s code.',
          ],
        },
      ],
    },
    {
      id: 'steps',
      title: 'How to connect',
      body: [
        {
          steps: [
            'Choose a service and send a request on its site.',
            'Sign the contract. With Payme you can do it online, with or without an electronic signature.',
            'Get the credentials. With Click, for example, these are merchant_id, service_id and secret_key.',
            'The developer connects the site and tests three cases: the payment went through, the payment failed, the money was refunded.',
            'Buy something from yourself with a real card, and only then open payments to everyone.',
          ],
        },
      ],
    },
    {
      id: 'inside',
      title: 'What happens when someone taps “Pay”',
      body: [
        'The buyer goes to the app or the page of the payment service. Then the service calls your site by itself: first it asks whether there is such an order and whether the amount is right, then it reports that the money has been taken. Click calls these requests Prepare and Complete, and each is signed with a secret key.',
        'The buyer enters the card number at the payment service, not on your site, so you never have to store it.',
      ],
    },
    {
      id: 'law',
      title: 'Returns: what the law changed',
      body: [
        'Amendments to the e-commerce law (ZRU-1173) have been in force since 12 December 2026. A seller must explain in advance how the buyer can return goods and get the money back, and it is the seller, not the marketplace, who is responsible for the purchase first.',
        'Make a separate page for this and put a link to it next to the payment button.',
        { note: 'We are developers, not lawyers. Show your return terms to a lawyer.' },
      ],
    },
    {
      id: 'choose',
      title: 'What to choose',
      body: [
        {
          list: [
            '**A store with daily orders:** Payme and Click together. People pay where their card is already linked.',
            '**One product or service:** a payment link or a QR code is enough to begin with.',
            '**Sales in Telegram:** Click and Payme can be connected to a [bot](/services/telegram-bot) too. But digital goods, such as a course or a subscription, can only be sold inside Telegram for Telegram Stars: that is Telegram’s own rule.',
            '**Several contracts are too much:** there are intermediaries that connect several services under one contract, for example Multicard.',
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Can I take payments without a registered business?',
      a: 'Not on a website: Payme opens a cash desk linked to a site only for sole proprietors, private enterprises, LLCs and other organisations. For self-employed people there is payment by QR code: Click connects them without a contract. Ask the service about the terms for your line of business.',
    },
    {
      q: 'What does connecting payments cost at VANTA LAB?',
      a: 'Online payment is included in an [online store](/services/online-store) from {shop}. If you already have a site, send the link: we will name the price after a short brief.',
    },
  ],
  sources: [
    ['Payme Business: rates', 'https://business.payme.uz/uz/solutions'],
    ['Payme: who can open a cash desk', 'https://business.help.paycom.uz/'],
    ['Payme: a contract without an electronic signature', 'https://business.help.paycom.uz/biznes/sozdanie-biznesa-bez-etsp/'],
    ['Payme: developer documentation', 'https://developer.help.paycom.uz/'],
    ['Click Business: rates', 'https://business.click.uz/ru'],
    ['Click: developer documentation', 'https://docs.click.uz/en/?p=5'],
    ['Click: payments for the self-employed', 'https://business.click.uz/en/employed'],
    ['Telegram: digital goods are paid for in Stars', 'https://core.telegram.org/bots/payments-stars'],
    ['Uzum Bank for business', 'https://merchants.uzumbank.uz/ru/'],
    ['Uzum: what acquiring is', 'https://uzum.uz/media/chto-takoye-ekvayring/'],
    [
      'UzDaily: new e-commerce rules from 12 December',
      'https://www.uzdaily.uz/ru/uzbekistan-meniaet-pravila-elektronnoi-torgovli-s-12-dekabria/',
    ],
    ['Spot: amendments to the e-commerce law', 'https://www.spot.uz/ru/2026/09/11/e-commerce-amendments/'],
    [
      'Buxgalter.uz: which product code is right',
      'https://buxgalter.uz/ru/publish/doc/text172694_kakoy_ikpu_na_tovar_schitat_vernym',
    ],
  ],
};
export default text;
