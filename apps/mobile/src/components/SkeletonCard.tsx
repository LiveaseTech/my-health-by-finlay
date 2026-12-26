import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type ViewStyle } from 'react-native';
import { mobileTheme } from '../theme/theme';

interface SkeletonCardProps {
  lines?: number;
  showAvatar?: boolean;
  style?: ViewStyle;
}

/**
 * Non-blocking skeleton placeholder card (Videos Tips UX fix: skeleton instead of blank spinner).
 */
export function SkeletonCard({
  lines = 2,
  showAvatar = true,
  style,
}: SkeletonCardProps) {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading content"
      style={[styles.card, style]}
    >
      <View style={styles.row}>
        {showAvatar ? (
          <Animated.View style={[styles.avatar, { opacity: pulse }]} />
        ) : null}
        <View style={styles.textCol}>
          {Array.from({ length: lines }).map((_, idx) => (
            <Animated.View
              key={idx}
              style={[
                styles.line,
                idx === 0 ? styles.linePrimary : styles.lineSecondary,
                { opacity: pulse },
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: mobileTheme.colors.pureWhite,
    borderRadius: mobileTheme.radii.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    padding: mobileTheme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
  },
  textCol: {
    flex: 1,
    gap: 8,
  },
  line: {
    height: 12,
    borderRadius: 6,
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
  },
  linePrimary: {
    width: '72%',
  },
  lineSecondary: {
    width: '50%',
  },
});
