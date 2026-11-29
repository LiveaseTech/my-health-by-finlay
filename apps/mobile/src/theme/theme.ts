import { brandColors, brandIdentity, brandRadii } from '@finlay/design-tokens';

export const mobileTheme = {
  colors: brandColors,
  radii: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 28,
    full: 9999,
  },
  designRadii: brandRadii,
  fonts: {
    regular: 'Montserrat_400Regular',
    semibold: 'Montserrat_600SemiBold',
    bold: 'Montserrat_700Bold',
  },
  spacing: {
    xs: 6,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
  touch: {
    minTargetSize: 48,
  },
  identity: brandIdentity,
} as const;
