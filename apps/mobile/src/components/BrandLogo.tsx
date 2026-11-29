import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { mobileTheme } from '../theme/theme';

export type MobileLogoVariant = 'mark' | 'horizontal' | 'stacked';

interface BrandLogoProps {
  variant?: MobileLogoVariant;
  scale?: number;
}

function InfinityRibbonMark({ width = 60, height = 42 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 120 84" fill="none">
      <Defs>
        <LinearGradient id="mLeft" x1="8" y1="68" x2="68" y2="14" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#073B8C" />
          <Stop offset="60%" stopColor="#0088CC" />
          <Stop offset="100%" stopColor="#00B8E6" />
        </LinearGradient>
        <LinearGradient id="mRight" x1="48" y1="22" x2="112" y2="56" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#00B8E6" />
          <Stop offset="55%" stopColor="#1EC78A" />
          <Stop offset="100%" stopColor="#39D353" />
        </LinearGradient>
        <LinearGradient id="mCross" x1="22" y1="74" x2="96" y2="28" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#00B8E6" />
          <Stop offset="50%" stopColor="#073B8C" />
          <Stop offset="100%" stopColor="#39D353" />
        </LinearGradient>
      </Defs>
      <Path
        d="M22 66C11 66 6 54 11 40C16 25 27 14 38 14C48 14 57 26 65 40C72 52 80 62 90 62C101 62 110 50 110 38C110 29 104 24 97 24C89 24 83 32 76 42"
        stroke="url(#mRight)"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M78 40C69 54 58 68 42 68C32 68 25 66 20 62"
        stroke="url(#mCross)"
        strokeWidth={14}
        strokeLinecap="round"
      />
      <Path
        d="M16 56C10 47 11 33 19 22C26 13 35 12 43 17C51 22 57 32 64 43"
        stroke="url(#mLeft)"
        strokeWidth={14}
        strokeLinecap="round"
      />
      <Circle cx={88} cy={14} r={9.5} fill="#FFB800" />
    </Svg>
  );
}

export function BrandLogo({ variant = 'horizontal', scale = 1 }: BrandLogoProps) {
  if (variant === 'mark') {
    return <InfinityRibbonMark width={56 * scale} height={40 * scale} />;
  }

  if (variant === 'stacked') {
    return (
      <View style={styles.stackedContainer}>
        <InfinityRibbonMark width={76 * scale} height={54 * scale} />
        <Text style={[styles.title, { fontSize: 22 * scale }]}>My Health</Text>
        <Text style={[styles.subtitle, { fontSize: 16 * scale }]}>by Finlay</Text>
      </View>
    );
  }

  return (
    <View style={styles.horizontalContainer}>
      <InfinityRibbonMark width={50 * scale} height={36 * scale} />
      <View style={styles.wordmark}>
        <Text style={[styles.title, { fontSize: 19 * scale }]}>My Health</Text>
        <Text style={[styles.subtitle, { fontSize: 13 * scale }]}>by Finlay</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stackedContainer: {
    alignItems: 'center',
  },
  wordmark: {
    justifyContent: 'center',
  },
  title: {
    color: mobileTheme.colors.deepBlue,
    fontFamily: mobileTheme.fonts.bold,
    lineHeight: 23,
  },
  subtitle: {
    color: mobileTheme.colors.electricCyan,
    fontFamily: mobileTheme.fonts.bold,
    fontStyle: 'italic',
    lineHeight: 16,
  },
});
