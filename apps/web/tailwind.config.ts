import type { Config } from 'tailwindcss';
import { brandColors, brandRadii, brandShadows } from '@finlay/design-tokens';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          'deep-blue': brandColors.deepBlue,
          'deep-blue-dark': brandColors.deepBlueDark,
          'deep-blue-light': brandColors.deepBlueLight,
          cyan: brandColors.electricCyan,
          'cyan-light': brandColors.electricCyanLight,
          green: brandColors.vibrantGreen,
          'green-dark': brandColors.vibrantGreenDark,
          amber: brandColors.brightAmber,
          'amber-dark': brandColors.brightAmberDark,
          coral: brandColors.coral,
          'coral-dark': brandColors.coralDark,
          teal: brandColors.teal,
          indigo: brandColors.indigo,
          white: brandColors.pureWhite,
          canvas: brandColors.surfaceCanvas,
          'light-blue': brandColors.surfaceLightBlue,
          'card-tint': brandColors.surfaceCardTint,
          border: brandColors.borderLightBlue,
          body: brandColors.textBody,
          muted: brandColors.textMuted,
        },
      },
      fontFamily: {
        sans: ['var(--font-montserrat)', 'Montserrat', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        brand: brandRadii.md,
        'brand-lg': brandRadii.lg,
        'brand-xl': brandRadii.xl,
      },
      boxShadow: {
        'brand-card': brandShadows.card,
        'brand-card-hover': brandShadows.cardHover,
        'brand-nav': brandShadows.nav,
      },
    },
  },
  plugins: [],
};

export default config;
