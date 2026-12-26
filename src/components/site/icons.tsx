/** Иконки сайта: одна толщина линии, один размер, без библиотеки. */
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const ArrowRight = () => (
  <svg {...base}>
    <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
  </svg>
);
export const ArrowOut = () => (
  <svg {...base}>
    <path d="M7 17 17 7M8.5 7H17v8.5" />
  </svg>
);
export const Telegram = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M21.5 3.6 2.9 10.7c-1 .4-1 1.8.1 2.1l4.6 1.4 1.8 5.6c.3.8 1.3 1 1.9.4l2.6-2.5 4.7 3.5c.7.5 1.7.1 1.9-.8l2.4-15.4c.2-1-.5-1.8-1.4-1.4ZM9.6 14l8.6-6.7c.3-.2.6.2.3.4l-7 6.9-.3 3.2L9.6 14Z"
    />
  </svg>
);
export const WhatsApp = () => (
  <svg {...base}>
    <path d="M3.5 20.5 4.8 16A8.7 8.7 0 1 1 8 19.2l-4.5 1.3Z" />
    <path d="M9 8.8c0 3.3 2.9 6.2 6.2 6.2l1.1-1.6-2.1-1-1 .9c-1-.4-2-1.4-2.5-2.5l.9-1-.9-2.1L9 8.8Z" fill="currentColor" stroke="none" />
  </svg>
);
export const Check = () => (
  <svg {...base} strokeWidth={2.4}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const Moon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.6 14.3A8.8 8.8 0 0 1 9.7 3.4a8.8 8.8 0 1 0 10.9 10.9Z" />
  </svg>
);
export const Plus = () => (
  <svg {...base}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
