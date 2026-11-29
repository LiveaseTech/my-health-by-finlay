import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type ViewStyle,
} from 'react-native';
import { mobileTheme } from '../theme/theme';

export type MobileButtonVariant =
  | 'primary'
  | 'cyan'
  | 'green'
  | 'amber'
  | 'outline';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: MobileButtonVariant;
  style?: ViewStyle;
}

const BG_MAP: Record<MobileButtonVariant, string> = {
  primary: mobileTheme.colors.deepBlue,
  cyan: mobileTheme.colors.electricCyan,
  green: mobileTheme.colors.vibrantGreen,
  amber: mobileTheme.colors.brightAmber,
  outline: mobileTheme.colors.pureWhite,
};

const TEXT_MAP: Record<MobileButtonVariant, string> = {
  primary: mobileTheme.colors.pureWhite,
  cyan: mobileTheme.colors.pureWhite,
  green: mobileTheme.colors.pureWhite,
  amber: mobileTheme.colors.deepBlue,
  outline: mobileTheme.colors.deepBlue,
};

export function Button({
  label,
  variant = 'primary',
  style,
  ...props
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: BG_MAP[variant],
          borderColor:
            variant === 'outline' ? mobileTheme.colors.deepBlue : 'transparent',
          borderWidth: variant === 'outline' ? 1.5 : 0,
          opacity: pressed ? 0.88 : 1,
        },
        style,
      ]}
      {...props}
    >
      <Text style={[styles.label, { color: TEXT_MAP[variant] }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: mobileTheme.touch.minTargetSize,
    borderRadius: mobileTheme.radii.full,
    paddingHorizontal: 22,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 15,
  },
});
