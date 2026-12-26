import type { GuideText } from '../types';

const text: GuideText = {
  type: 'guide',
  title: 'How to write a brief for a website or software',
  lead: 'One page in plain words is enough. Below is a template you can copy and an example of how to fill it in.',
  seo: {
    title: 'Website or software brief: template and example — VANTA LAB',
    description:
      'A simple one-page project brief template: copy it and fill it in. A finished example for a training center and the common mistakes that make a quote grow.',
  },
  parts: [
    {
      id: 'why',
      title: 'Why you need a brief',
      body: [
        'So that you and the developer picture the same thing. The database and the server are the developer’s worry. Your part is simpler: who uses it, what they do and what should come out of it.',
      ],
    },
    {
      id: 'template',
      title: 'Template',
      body: [
        {
          copy: `1. What the company does
(one or two sentences)

2. Why you need a website or a program
(the one goal that matters most: leads, sales, order in the records)

3. Who will use it
(customers, managers, warehouse, director)

4. What each of them does, step by step
(a customer: finds a product, puts it in the cart, pays)

5. What you cannot launch without
(five points at most)

6. What can be added later

7. What it has to connect to
(Payme, Click, Telegram, CRM, warehouse)

8. Languages

9. What you already have
(logo, texts, photos, domain, an old site)

10. Which websites you like and why

11. When you need to launch and why then

12. Budget, at least from and to`,
        },
      ],
    },
    {
      id: 'example',
      title: 'Example: a training center',
      body: [
        {
          list: [
            '**Company.** A training center, 12 English groups, two branches.',
            '**Goal.** To lose no leads and to see who has not paid.',
            '**Who uses it.** Administrator, teachers, director.',
            '**Steps.** The administrator adds a student, picks a group and marks the payment. A teacher marks attendance on the phone. The director sees debts and how full the groups are.',
            '**Needed for launch.** Students, groups, payments, attendance and a debt reminder on Telegram.',
            '**Later.** An account for parents and online payment.',
            '**Already there.** An Excel file with the students.',
            '**Deadline.** Before the school year starts.',
          ],
        },
        'That is enough to get a real quote instead of “well, somewhere between”.',
      ],
    },
    {
      id: 'mistakes',
      title: 'Common mistakes',
      body: [
        {
          list: [
            '**Describing buttons instead of tasks.** “A blue button on the right” does not explain what it is for.',
            '**“Like Amazon, only simpler”.** Name one thing you like there.',
            '**Everything at once.** If everything matters, the developer will decide for you what comes first.',
            '**Keeping quiet about the budget.** Knowing the limits, a developer can offer something inside them instead of guessing.',
          ],
        },
      ],
    },
    {
      id: 'no',
      title: 'If you do not feel like writing a brief',
      body: [
        'Then do not. [Put your project together in the estimate](/#estimate): mark what you need and see the starting price right away. Or describe the task on Telegram in your own words, and we will write the plan and the feature list.',
      ],
    },
  ],
  faq: [
    {
      q: 'Who should write the brief: the client or the developer?',
      a: 'The client starts, because only they know their work. The developer adds the technical details, and then both sides agree on the same text.',
    },
    {
      q: 'Do I need a brief for a landing page?',
      a: 'Five lines are enough: what you sell, to whom, for how much, what the visitor should do and where to send the leads.',
    },
  ],
};
export default text;
