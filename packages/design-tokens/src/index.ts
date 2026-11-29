/**
 * My Health by Finlay — Central Design Tokens
 * Source of truth: My Health Brand Identity Board.png
 */

export const brandColors = {
  deepBlue: '#073B8C',
  deepBlueDark: '#052A66',
  deepBlueLight: '#1352B8',
  electricCyan: '#00B8E6',
  electricCyanLight: '#33C9EE',
  vibrantGreen: '#39D353',
  vibrantGreenDark: '#26B33E',
  brightAmber: '#FFB800',
  brightAmberDark: '#E5A500',
  pureWhite: '#FFFFFF',
  // Light Blue Surfaces (never black as main background)
  surfaceCanvas: '#F2F8FF',
  surfaceLightBlue: '#E6F4FE',
  surfaceCardTint: '#F7FBFF',
  borderLightBlue: '#CBE6FB',
  textPrimary: '#073B8C',
  textBody: '#1E3A5F',
  textMuted: '#4A6B8C',
} as const;

export const brandTypography = {
  fontFamily: {
    sans: ['Montserrat', 'system-ui', '-apple-system', 'sans-serif'],
  },
  weights: {
    regular: 400,
    semibold: 600,
    bold: 700,
  },
} as const;

export const brandRadii = {
  sm: '0.5rem',
  md: '0.875rem',
  lg: '1.25rem',
  xl: '1.75rem',
  full: '9999px',
} as const;

export const brandShadows = {
  card: '0 8px 24px -4px rgba(7, 59, 140, 0.10)',
  cardHover: '0 14px 32px -6px rgba(7, 59, 140, 0.18)',
  nav: '0 -4px 20px rgba(7, 59, 140, 0.08)',
} as const;

export const brandIdentity = {
  name: 'My Health by Finlay',
  shortName: 'My Health',
  subtitle: 'by Finlay',
  tagline: 'Your Health. Our Priority.',
  values: ['Trust', 'Care', 'Global Access', 'Together', 'Wellness'] as const,
} as const;

export type BrandTokens = {
  colors: typeof brandColors;
  typography: typeof brandTypography;
  radii: typeof brandRadii;
  shadows: typeof brandShadows;
  identity: typeof brandIdentity;
};

export const designTokens: BrandTokens = {
  colors: brandColors,
  typography: brandTypography,
  radii: brandRadii,
  shadows: brandShadows,
  identity: brandIdentity,
};
