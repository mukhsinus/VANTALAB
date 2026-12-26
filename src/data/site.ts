/** Контакты и ссылки студии: меняются здесь, обновляются на всём сайте. */
export const SITE = {
  origin: (import.meta.env.VITE_SITE_ORIGIN as string | undefined)?.replace(/\/$/, '') || 'https://vantalab.uz',
  telegram: 'LLC_VANTALAB',
  phone: '+998 90 317 38 08',
  email: 'info@vantalab.uz',
  /**
   * Страницы студии в каталогах и соцсетях: Clutch, GoodFirms, LinkedIn, Instagram, Google Maps, 2ГИС.
   * Появился профиль, добавьте ссылку сюда. Так поисковики и ИИ-помощники понимают, что это одна и та же компания.
   */
  profiles: [] as string[],
  /** Когда в последний раз меняли тексты сайта. У гайдов свои даты в src/data/pages.ts. */
  updated: '2026-12-26',
  /** Блок «Команда» на главной. false убирает его целиком. */
  showTeam: true,
};

export const telegramLink = (text?: string) =>
  `https://t.me/${SITE.telegram}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${SITE.phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const phoneLink = `tel:${SITE.phone.replace(/[^\d+]/g, '')}`;
