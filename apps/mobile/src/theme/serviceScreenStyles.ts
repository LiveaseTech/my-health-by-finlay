import { StyleSheet } from 'react-native';
import { mobileTheme } from './theme';

export const serviceScreenStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceCanvas,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 14,
  },
  cardGap: {
    gap: 10,
  },
  sectionHeading: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 16,
    color: mobileTheme.colors.deepBlue,
  },
  itemTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 15,
    color: mobileTheme.colors.deepBlue,
  },
  bodyText: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.textBody,
  },
  mutedText: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.textMuted,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: mobileTheme.radii.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    backgroundColor: mobileTheme.colors.pureWhite,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: mobileTheme.colors.deepBlue,
    borderColor: mobileTheme.colors.deepBlue,
  },
  chipText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
  },
  chipTextActive: {
    color: mobileTheme.colors.pureWhite,
  },
  input: {
    minHeight: 48,
    borderRadius: mobileTheme.radii.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    backgroundColor: mobileTheme.colors.surfaceCardTint,
    paddingHorizontal: 14,
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 14,
    color: mobileTheme.colors.deepBlue,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
});
