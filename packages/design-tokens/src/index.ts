/**
 * My Health by Finlay — Central Design Tokens
 * Source of truth: My Health by Finlay Logo Design Concept.docx & My Health.jpg
 */

export const brandColors = {
  // Multi-color energetic healthcare palette aligned with My Health by Finlay brand guide
  deepBlue: '#073B8C',
  deepBlueDark: '#093170',
  deepBlueLight: '#1976D2',
  electricCyan: '#00B8E6',
  electricCyanLight: '#38BDF8',
  vibrantGreen: '#39D353',
  vibrantGreenDark: '#059669',
  brightAmber: '#FFB800',
  brightAmberDark: '#D97706',
  teal: '#049493',
  coral: '#F5654A',
  coralDark: '#DC4C32',
  indigo: '#6366F1',
  charcoal: '#1F2E32',
  pureWhite: '#FFFFFF',
  // Crisp White & Sky-tinted Surfaces
  surfaceCanvas: '#F4F8FF',
  surfaceLightBlue: '#E8F3FF',
  surfaceCardTint: '#FAFCFF',
  borderLightBlue: '#C9DDF7',
  textPrimary: '#1F2E32',
  textBody: '#1F2E32',
  textMuted: '#4F6368',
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
  card: '0 8px 24px -4px rgba(31, 46, 50, 0.08)',
  cardHover: '0 14px 32px -6px rgba(4, 148, 147, 0.16)',
  nav: '0 -4px 20px rgba(31, 46, 50, 0.06)',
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
