import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { mobileTheme } from '../theme/theme';
import { Badge } from './Badge';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  badgeLabel?: string;
  badgeTone?: 'blue' | 'cyan' | 'green' | 'amber';
}

export function ScreenHeader({
  title,
  subtitle,
  badgeLabel,
  badgeTone = 'blue',
}: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            { opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={22}
            color={mobileTheme.colors.deepBlue}
          />
        </Pressable>
        {badgeLabel ? <Badge label={badgeLabel} tone={badgeTone} /> : null}
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: mobileTheme.colors.pureWhite,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.borderLightBlue,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    backgroundColor: mobileTheme.colors.surfaceCardTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 21,
    color: mobileTheme.colors.deepBlue,
  },
  subtitle: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.textBody,
  },
});
