import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { useCareState } from '../../src/context/CareStateContext';
import { MOBILE_COMMUNICATION_NOTICE } from '../../src/lib/guided-body';
import { mobileTheme } from '../../src/theme/theme';

export default function InsightsScreen() {
  const router = useRouter();
  const {
    countryCode,
    assignedFamilyDoctor,
    refillApproved,
    stagedUploads,
    schemeAlertsEnabled,
    familyMembers,
  } = useCareState();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card surface="white" style={styles.headerCard}>
          <Badge label="Live Care Overview" tone="cyan" />
          <Text style={styles.title}>Personal Health Insights</Text>
          <Text style={styles.subtitle}>
            Tracks your daily check-in continuity, medical uploads, family care links, and doctor bookings in one calm place.
          </Text>
        </Card>

        <View style={styles.kpiRow}>
          <Card surface="white" style={styles.kpiCard}>
            <MaterialCommunityIcons name="file-document-multiple-outline" size={22} color="#0D47A1" />
            <Text style={styles.kpiNumber}>{stagedUploads.length}</Text>
            <Text style={styles.kpiLabel}>Vault Records</Text>
          </Card>
          <Card surface="white" style={styles.kpiCard}>
            <MaterialCommunityIcons name="bell-ring-outline" size={22} color="#00A8E8" />
            <Text style={styles.kpiNumber}>{schemeAlertsEnabled ? 'Active' : 'Off'}</Text>
            <Text style={styles.kpiLabel}>Care Alerts</Text>
          </Card>
        </View>

        <View style={styles.kpiRow}>
          <Card surface="white" style={styles.kpiCard}>
            <MaterialCommunityIcons name="account-group-outline" size={22} color="#10B981" />
            <Text style={styles.kpiNumber}>{familyMembers.length}</Text>
            <Text style={styles.kpiLabel}>Family Links</Text>
          </Card>
          <Card surface="white" style={styles.kpiCard}>
            <MaterialCommunityIcons name="pill" size={22} color="#F59E0B" />
            <Text style={styles.kpiNumber}>{refillApproved ? 'Sent' : 'Ready'}</Text>
            <Text style={styles.kpiLabel}>Refill Status</Text>
          </Card>
        </View>

        <Card surface="tint" style={styles.itemCard}>
          <Badge label={`Region: ${countryCode} • $0 Free Launch`} tone="green" />
          <Text style={styles.itemTitle}>Assigned Doctor &amp; Safety</Text>
          <Text style={styles.itemBody}>
            {assignedFamilyDoctor
              ? `Primary Family Doctor: ${assignedFamilyDoctor}`
              : 'No Family Doctor assigned yet — pick one in Find Nearby Doctors.'}
          </Text>
          <Text style={styles.noticeText}>{MOBILE_COMMUNICATION_NOTICE}</Text>
        </Card>

        <Button
          label="Open Daily Check-In & 3D Body"
          variant="green"
          onPress={() => router.push('/services/daily-checkin' as Href)}
        />
        <Button
          label="Find Nearby Specialists"
          variant="cyan"
          onPress={() => router.push('/services/family-doctor' as Href)}
        />
        <Button
          label="Upload & Share Medical Records"
          variant="outline"
          onPress={() => router.push('/services/records' as Href)}
        />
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
    gap: 12,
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
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    gap: 4,
  },
  kpiNumber: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 20,
    color: mobileTheme.colors.deepBlue,
  },
  kpiLabel: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  itemCard: {
    gap: 8,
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
    color: mobileTheme.colors.textBody,
  },
  noticeText: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: mobileTheme.colors.textMuted,
  },
});
