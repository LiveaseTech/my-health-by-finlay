import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Card } from '../../src/components/Card';
import { mobileTheme } from '../../src/theme/theme';

const TIPS = [
  {
    title: 'Preventive Check-Ups',
    body: 'Schedule age- and region-appropriate annual screenings.',
    icon: 'stethoscope' as const,
    color: mobileTheme.colors.deepBlue,
  },
  {
    title: 'Daily Hydration & Nutrition',
    body: 'Balanced meals and steady hydration support everyday energy.',
    icon: 'food-apple' as const,
    color: mobileTheme.colors.vibrantGreenDark,
  },
  {
    title: 'Restorative Sleep',
    body: 'Consistent sleep routines help immunity and recovery.',
    icon: 'weather-night' as const,
    color: mobileTheme.colors.electricCyan,
  },
];

export default function HealthTipsScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card surface="white" style={styles.headerCard}>
          <Badge label="Health Tips" tone="green" />
          <Text style={styles.title}>Everyday Wellness Guidance</Text>
          <Text style={styles.subtitle}>
            Practical, accessible guidance for a healthier life for you and your family.
          </Text>
        </Card>

        {TIPS.map((tip) => (
          <Card key={tip.title} surface="white" style={styles.tipCard}>
            <View style={styles.tipRow}>
              <MaterialCommunityIcons name={tip.icon} size={24} color={tip.color} />
              <View style={styles.tipText}>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipBody}>{tip.body}</Text>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceCanvas,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  headerCard: {
    gap: 8,
  },
  title: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 22,
    color: mobileTheme.colors.deepBlue,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: mobileTheme.colors.textBody,
  },
  tipCard: {
    padding: 16,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  tipText: {
    flex: 1,
    gap: 4,
  },
  tipTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 15,
    color: mobileTheme.colors.deepBlue,
  },
  tipBody: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.textBody,
  },
});
