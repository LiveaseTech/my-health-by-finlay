import React, { type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { mobileTheme } from '../theme/theme';

interface CardProps {
  surface?: 'white' | 'lightBlue' | 'tint';
  children: ReactNode;
  style?: ViewStyle;
}

const SURFACE_BG = {
  white: mobileTheme.colors.pureWhite,
  lightBlue: mobileTheme.colors.surfaceLightBlue,
  tint: mobileTheme.colors.surfaceCardTint,
};

export function Card({ surface = 'white', children, style }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: SURFACE_BG[surface] },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: mobileTheme.radii.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    padding: 18,
    shadowColor: mobileTheme.colors.deepBlue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
});
