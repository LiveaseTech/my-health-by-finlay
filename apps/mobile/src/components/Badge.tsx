import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { mobileTheme } from '../theme/theme';

type BadgeTone = 'blue' | 'cyan' | 'green' | 'amber';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_STYLE: Record<BadgeTone, { bg: string; text: string; border: string }> = {
  blue: {
    bg: mobileTheme.colors.surfaceLightBlue,
    text: mobileTheme.colors.deepBlue,
    border: mobileTheme.colors.borderLightBlue,
  },
  cyan: {
    bg: '#E0F7FD',
    text: '#007A99',
    border: '#99E4F7',
  },
  green: {
    bg: '#E6FAEA',
    text: '#177A28',
    border: '#9FEAB0',
  },
  amber: {
    bg: '#FFF6DB',
    text: '#8F6500',
    border: '#FFE082',
  },
};

export function Badge({ label, tone = 'blue' }: BadgeProps) {
  const colors = TONE_STYLE[tone];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: colors.bg, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.text, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: mobileTheme.radii.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  text: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
  },
});
