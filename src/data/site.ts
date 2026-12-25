/** Контакты и ссылки студии: меняются здесь, обновляются на всём сайте. */
export const SITE = {
  origin: (import.meta.env.VITE_SITE_ORIGIN as string | undefined)?.replace(/\/$/, '') || 'https://vantalab.uz',
  telegram: 'LLC_VANTALAB',
  phone: '+998 90 317 38 08',
  email: 'info@vantalab.uz',
  /** Блок «Команда» на главной. false убирает его целиком. */
  showTeam: true,
};

export const telegramLink = (text?: string) =>
  `https://t.me/${SITE.telegram}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${SITE.phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const phoneLink = `tel:${SITE.phone.replace(/[^\d+]/g, '')}`;
