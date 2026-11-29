import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Card } from '../../src/components/Card';
import { mobileTheme } from '../../src/theme/theme';

export default function InsightsScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card surface="white" style={styles.headerCard}>
          <Badge label="Insights" tone="cyan" />
          <Text style={styles.title}>Personal Health Insights</Text>
          <Text style={styles.subtitle}>
            Trends for appointments, preventive check-ups, and wellness goals will
            appear here once connected to an authenticated health profile.
          </Text>
        </Card>

        <Card surface="tint" style={styles.itemCard}>
          <MaterialCommunityIcons
            name="heart-pulse"
            size={24}
            color={mobileTheme.colors.electricCyan}
          />
          <Text style={styles.itemTitle}>Vital &amp; Care Continuity</Text>
          <Text style={styles.itemBody}>
            No synthetic or real patient records are displayed in this foundation build.
          </Text>
        </Card>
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
  itemCard: {
    gap: 6,
  },
  itemTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 15,
    color: mobileTheme.colors.deepBlue,
  },
  itemBody: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.textMuted,
  },
});
