import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'How to choose a developer in Uzbekistan',
  lead: 'Seven checks that take one evening. They work for any studio, ours included.',
  seo: {
    title: 'How to choose a web or software developer in Uzbekistan — VANTA LAB',
    description:
      'Seven checks of a studio or freelancer in one evening, a comparison of freelancer, studio and large company, questions to ask first and what the contract needs.',
  },
  parts: [
    {
      id: 'where',
      title: 'Where to look',
      body: [
        'Start with people you know whose website or system has been running for at least a year: ask who built it and whether they still answer. Then look at directories such as Clutch, GoodFirms, TechBehemoths and Workspace. They show projects, prices and reviews.',
        'You can also ask ChatGPT or another assistant. It will put a list together but will not check it, so the checks below are still yours to make.',
      ],
    },
    {
      id: 'checks',
      title: 'Seven checks',
      body: [
        {
          steps: [
            '**Open the live sites in the portfolio.** Addresses, not pictures. Go there on your phone, put a product in the cart, switch the language.',
            '**Ask who will write the code.** It is a good sign if you can talk to that person before signing.',
            '**Ask for a quote split into parts.** “Website, $2,000” explains nothing. “Catalog, cart, payment, admin panel” does.',
            '**Ask what is not worth building.** A good developer crosses things out, a bad one agrees to everything.',
            '**Check the speed.** Put the address of a portfolio site into [PageSpeed Insights](https://pagespeed.web.dev/).',
            '**Find out what stays with you.** The domain, logins, code and customer data should all be in your name.',
            '**Write in the evening.** The first reply shows how they will talk to you after you have paid.',
          ],
        },
      ],
    },
    {
      id: 'who',
      title: 'Freelancer, studio or large company',
      body: [
        {
          table: [
            ['', 'Freelancer', 'Small studio', 'Large company'],
            ['Who you talk to', 'The person doing it', 'The people writing the code', 'A manager'],
            ['Price', 'Lower', 'Medium', 'Higher'],
            ['If someone falls ill', 'The work waits', 'A partner picks it up', 'The department picks it up'],
            ['Good for', 'One clear task', 'A website, store, CRM or MVP', 'A project of many months and departments'],
            ['What to watch for', 'May disappear', 'Cannot run a twenty-person project', 'You will be a small client'],
          ],
        },
      ],
    },
    {
      id: 'questions',
      title: 'What to ask in the first conversation',
      body: [
        {
          copy: `1. Which of your projects is most like mine? Please send a link.
2. Who will write the code, and who will I talk to?
3. What goes into the first version, and what does not?
4. What does each part cost, and when do I pay?
5. What do you need from me, and by what date?
6. In whose name will the domain and the server be?
7. What happens if something breaks in six months?
8. What costs remain after launch?`,
        },
      ],
    },
    {
      id: 'contract',
      title: 'What should be in writing',
      body: [
        {
          list: [
            'What exactly you will get: a list of pages and features.',
            'The deadline, and what counts as finished.',
            'The price and the payment schedule. Paying in stages is safer than paying all at once.',
            'Who owns the code, the design and the domain.',
            'What support costs and how fast you get an answer.',
          ],
        },
        { note: 'This is advice from developers, not legal advice. It is worth showing the contract to a lawyer.' },
      ],
    },
    {
      id: 'vanta-lab',
      title: 'How VANTA LAB does on these checks',
      body: [
        'See for yourself. You can open [every one of our projects](/portfolio). Two people write the code, and they are the ones you talk to. Starting prices [are on the site](/services), and the exact quote is agreed before work starts. We reply within an hour.',
        'We wrote honestly about when we are not a fit [on the studio page](/about).',
      ],
    },
  ],
  faq: [
    {
      q: 'Who should I choose for software development in Tashkent?',
      a: 'Someone whose live projects are like yours, who writes the code themselves and gives a quote split into parts. For a website, store, CRM or MVP a small studio such as VANTA LAB fits well. For a project that needs dozens of people, look for a large company.',
    },
    {
      q: 'How many offers should I collect?',
      a: 'Three is enough. Send everyone the same [one-page brief](/guides/project-brief), otherwise you will not be able to compare the answers.',
    },
  ],
};
export default text;
