import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

export type MobileLogoVariant = 'mark' | 'horizontal' | 'stacked';

interface BrandLogoProps {
  variant?: MobileLogoVariant;
  scale?: number;
}

const ICON_SOURCE = require('../../assets/icon.png') as number;
const LOGO_SOURCE = require('../../assets/my-health-logo.jpg') as number;

export function BrandLogo({ variant = 'horizontal', scale = 1 }: BrandLogoProps) {
  if (variant === 'mark') {
    return (
      <Image
        source={ICON_SOURCE}
        accessibilityLabel="My Health by Finlay icon"
        style={{
          width: 48 * scale,
          height: 48 * scale,
          borderRadius: 12 * scale,
        }}
        resizeMode="contain"
      />
    );
  }

  if (variant === 'stacked') {
    return (
      <View style={styles.stackedContainer}>
        <Image
          source={LOGO_SOURCE}
          accessibilityLabel="My Health by Finlay"
          style={{
            width: 240 * scale,
            height: 84 * scale,
            borderRadius: 12 * scale,
          }}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={styles.horizontalContainer}>
      <Image
        source={LOGO_SOURCE}
        accessibilityLabel="My Health by Finlay"
        style={{
          width: 170 * scale,
          height: 58 * scale,
          borderRadius: 8 * scale,
        }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stackedContainer: {
    alignItems: 'center',
  },
});
