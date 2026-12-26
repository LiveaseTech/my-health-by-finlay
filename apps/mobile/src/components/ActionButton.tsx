import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';
import { mobileTheme } from '../theme/theme';

interface ActionButtonProps {
  label: string;
  loadingLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

/**
 * Action button with inline loading state and double-submit lock
 * (Videos Tips UX fix: disable on press and show clear progress feedback).
 */
export function ActionButton({
  label,
  loadingLabel = 'Working…',
  loading = false,
  disabled = false,
  onPress,
  style,
}: ActionButtonProps) {
  const locked = loading || disabled;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: locked, busy: loading }}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        locked ? styles.buttonDisabled : null,
        pressed && !locked ? styles.buttonPressed : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={mobileTheme.colors.pureWhite} />
      ) : null}
      <Text style={styles.label}>{loading ? loadingLabel : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: mobileTheme.touch.minTargetSize,
    borderRadius: mobileTheme.radii.md,
    backgroundColor: mobileTheme.colors.deepBlue,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonPressed: {
    backgroundColor: mobileTheme.colors.deepBlueDark,
  },
  label: {
    color: mobileTheme.colors.pureWhite,
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 14,
  },
});
