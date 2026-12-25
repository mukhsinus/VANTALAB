import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

export default {
  darkMode: ['class'],
  // Прежние компоненты и ui-kit не сканируем: иначе их классы попадают в общий CSS без пользы.
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    '!./src/components/ui/**',
    '!./src/components/vanta/**',
    '!./src/components/home/**',
    '!./src/components/{SeoHead,LanguageSwitch,FadeIn,NavLink}.tsx',
    '!./src/pages/{About,CaseDetail,Contacts}.tsx',
    '!./src/lib/{i18n,service-icons}.tsx',
    '!./src/data/caseDetails.ts',
  ],
  theme: {
    screens: {
      xs: '400px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      fontFamily: {
        sans: ['Golos', 'Golos Fallback', 'system-ui', 'sans-serif'],
        display: ['Flex', 'Flex Fallback', 'Arial Black', 'sans-serif'],
      },
      colors: {
        fg: 'rgb(var(--fg) / <alpha-value>)',
        fg2: 'rgb(var(--fg2) / <alpha-value>)',
        fg3: 'rgb(var(--fg3) / <alpha-value>)',
        bg: 'rgb(var(--bg) / <alpha-value>)',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [animate],
} satisfies Config;
