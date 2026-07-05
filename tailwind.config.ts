import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        indigo: {
          50: '#EEF2FF',
          200: '#C7D2FE',
          400: '#818CF8',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
        },
        gray: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          400: '#9CA3AF',
          500: '#6B7280',
          700: '#374151',
          900: '#111827',
        },
        teal: {
          50: '#F0FDFA',
          300: '#5EEAD4',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
        },
        dark: {
          bg: '#0F172A',
          surface: '#1E293B',
          border: '#334155',
          accent: '#818CF8',
          text: '#F1F5F9',
          textSecondary: '#CBD5E1',
          textMuted: '#94A3B8',
          textDisabled: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [
    // The app defaults to the dark palette (unprefixed utilities); this variant
    // opts specific utilities into the light palette when `.light` is set on
    // <html> by the theme toggle, independent of viewport width.
    plugin(({ addVariant }) => {
      addVariant('light', ':is(.light &)');
    }),
  ],
} satisfies Config;
