import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, type Href } from 'expo-router';
import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { BrandLogo } from '../../src/components/BrandLogo';
import { Card } from '../../src/components/Card';
import { useCareState } from '../../src/context/CareStateContext';
import { MOBILE_DASHBOARD_FEATURES } from '../../src/data/globalConfig';
import { getStrings } from '../../src/i18n/translations';
import {
  MOBILE_QUICK_PILLARS,
  TILE_ROUTE_MAP,
} from '../../src/data/servicesCatalog';
import { mobileTheme } from '../../src/theme/theme';

const ROLE_ROUTE_MAP: Record<string, { label: string; route: string }> = {
  FAMILY_CARER: { label: 'Open Caregiver Multi-Patient Hub', route: '/roles/caregiver' },
  CLINICIAN: { label: 'Open Doctor & Assistant Console', route: '/roles/clinician' },
  CLINICAL_ASSISTANT: { label: 'Open Assistant Follow-Up Console', route: '/roles/clinician' },
  PHARMACY_VENDOR: { label: 'Open Pharmacy Fulfillment Queue', route: '/roles/pharmacy' },
  MOBILITY_VENDOR: { label: 'Open Mobility & SOS Dispatch', route: '/roles/mobility' },
  WELLNESS_PROVIDER: { label: 'Open Wellness Clinic Console', route: '/roles/wellness' },
};

export default function MobileHomeScreen() {
  const router = useRouter();
  const { locale, countryCode, assignedFamilyDoctor, refillApproved, activeRole } = useCareState();
  const strings = getStrings(locale);
  const roleShortcut = ROLE_ROUTE_MAP[activeRole];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Mobile Header */}
      <View style={styles.header}>
        <BrandLogo variant="horizontal" scale={0.9} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() => router.push('/services/reminders' as Href)}
          style={styles.bellButton}
        >
          <MaterialCommunityIcons
            name="bell-outline"
            size={22}
            color={mobileTheme.colors.deepBlue}
          />
          <View style={styles.bellDot} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Banner */}
        <Card surface="white" style={styles.heroCard}>
          <View style={styles.heroBadges}>
            <Badge label="Your Health. Our Priority." tone="blue" />
            <Badge label={`Region: ${countryCode} • Free Launch`} tone="green" />
          </View>
          <Text style={styles.heroTitle}>Welcome Back!</Text>
          <Text style={styles.heroSubtitle}>
            Your global health hub for records, appointments, family care,
            pharmacy refills, mobility support, and local welfare schemes.
          </Text>
          {roleShortcut ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(roleShortcut.route as Href)}
              style={{
                marginTop: 6,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#0D47A1',
                borderRadius: 16,
                paddingHorizontal: 14,
                paddingVertical: 12,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <MaterialCommunityIcons name="briefcase-account" size={22} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>
                  {roleShortcut.label}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color="#FFFFFF" />
            </Pressable>
          ) : null}
          {assignedFamilyDoctor ? (
            <View style={styles.familyDocChip}>
              <MaterialCommunityIcons
                name="stethoscope"
                size={15}
                color={mobileTheme.colors.deepBlue}
              />
              <Text style={styles.familyDocChipText}>
                Family Doctor: {assignedFamilyDoctor}
              </Text>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/services/daily-checkin' as Href)}
            style={{
              marginTop: 6,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#10B981',
              borderRadius: 16,
              paddingHorizontal: 14,
              paddingVertical: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <MaterialCommunityIcons name="heart-pulse" size={24} color="#FFFFFF" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
                  #1 {strings.dailyCheckTitle}
                </Text>
                <Text style={{ color: '#E6FAEE', fontSize: 11, fontWeight: '600' }}>
                  Symptoms (Medical or Not) • Food &amp; Medicine Allergies
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#FFFFFF" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/services/body-check' as Href)}
            style={{
              marginTop: 6,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#061329',
              borderRadius: 16,
              borderWidth: 2,
              borderColor: '#38BDF8',
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <Image
                source={require('../../assets/anatomy/body-holo.jpg')}
                style={{ width: 46, height: 46, borderRadius: 10 }}
                resizeMode="cover"
              />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
                  {strings.bodyCheckTitle} (Zoom &amp; 360°)
                </Text>
                <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: '600' }}>
                  {strings.tapPainSpot}
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#38BDF8" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/services/family-doctor' as Href)}
            style={{
              marginTop: 6,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#E8F8FE',
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: '#00A8E8',
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <MaterialCommunityIcons name="map-marker-radius" size={22} color="#0D47A1" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#0D47A1', fontWeight: '700', fontSize: 13 }}>
                  Find Nearby Available Doctors
                </Text>
                <Text style={{ color: '#0369A1', fontSize: 11, fontWeight: '600' }}>
                  Search clinic, specialty, distance &amp; video slot
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#0D47A1" />
          </Pressable>
        </Card>

        {/* 6 Colourful Feature Cards */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Health Dashboard</Text>
          <Text style={styles.sectionCount}>6 Services</Text>
        </View>

        <View style={styles.grid}>
          {MOBILE_DASHBOARD_FEATURES.map((feature) => (
            <Pressable
              key={feature.id}
              accessibilityRole="button"
              onPress={() =>
                router.push((TILE_ROUTE_MAP[feature.id] ?? '/services/records') as Href)
              }
              style={({ pressed }) => [
                styles.tileWrapper,
                { opacity: pressed ? 0.92 : 1 },
              ]}
            >
              <LinearGradient
                colors={feature.gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.tileGradient}
              >
                <View style={styles.tileTop}>
                  <View style={styles.iconBubble}>
                    <MaterialCommunityIcons
                      name={feature.iconName}
                      size={24}
                      color="#FFFFFF"
                    />
                  </View>
                  <View style={styles.tileBadge}>
                    <Text style={styles.tileBadgeText}>{feature.badgeText}</Text>
                  </View>
                </View>

                <View style={styles.tileBottom}>
                  <Text style={styles.tileTitle}>{feature.title}</Text>
                  <Text style={styles.tileSubtitle}>{feature.subtitle}</Text>
                </View>
              </LinearGradient>
            </Pressable>
          ))}
        </View>

        {/* Pharmacy, Family Doctor, Mobility & Government Welfare Schemes */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Care, Mobility &amp; Welfare</Text>
          <Text style={styles.sectionCount}>
            {refillApproved ? 'Refill Sent' : '1 Alert'}
          </Text>
        </View>

        <View style={styles.pillarsList}>
          {MOBILE_QUICK_PILLARS.map((pillar) => (
            <Pressable
              key={pillar.id}
              accessibilityRole="button"
              onPress={() => router.push(pillar.route as Href)}
              style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}
            >
              <Card surface="white" style={styles.pillarCard}>
                <View style={styles.pillarRow}>
                  <View
                    style={[
                      styles.pillarIconBox,
                      { backgroundColor: `${pillar.accentColor}1A` },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={pillar.iconName}
                      size={24}
                      color={pillar.accentColor}
                    />
                  </View>
                  <View style={styles.pillarText}>
                    <View style={styles.pillarTopLine}>
                      <Text style={styles.pillarTitle}>{pillar.title}</Text>
                      <Badge label={pillar.badgeText} tone="cyan" />
                    </View>
                    <Text style={styles.pillarSubtitle}>{pillar.subtitle}</Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color={mobileTheme.colors.textMuted}
                  />
                </View>
              </Card>
            </Pressable>
          ))}
        </View>

        {/* Privacy & Free Launch Strip */}
        <Card surface="lightBlue" style={styles.privacyCard}>
          <View style={styles.privacyRow}>
            <MaterialCommunityIcons
              name="shield-check"
              size={22}
              color={mobileTheme.colors.vibrantGreenDark}
            />
            <View style={styles.privacyTextGroup}>
              <Text style={styles.privacyTitle}>
                Privacy-First &amp; Free at Launch
              </Text>
              <Text style={styles.privacyBody}>
                Tokens are stored in hardware-backed secure storage. No payment
                collection is active at launch.
              </Text>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: mobileTheme.colors.pureWhite,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.borderLightBlue,
  },
  bellButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: mobileTheme.colors.surfaceCardTint,
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.brightAmber,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 16,
  },
  heroCard: {
    gap: 8,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 22,
    color: mobileTheme.colors.deepBlue,
    marginTop: 4,
  },
  heroSubtitle: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: mobileTheme.colors.textBody,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 18,
    color: mobileTheme.colors.deepBlue,
  },
  sectionCount: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  tileWrapper: {
    width: '48%',
    minHeight: 164,
    borderRadius: mobileTheme.radii.lg,
    overflow: 'hidden',
    shadowColor: mobileTheme.colors.deepBlue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  tileGradient: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  iconBubble: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: mobileTheme.radii.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tileBadgeText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 10,
    color: '#FFFFFF',
  },
  tileBottom: {
    marginTop: 14,
    gap: 4,
  },
  tileTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  tileSubtitle: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    color: 'rgba(255, 255, 255, 0.92)',
  },
  privacyCard: {
    marginTop: 4,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  privacyTextGroup: {
    flex: 1,
    gap: 3,
  },
  privacyTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 13,
    color: mobileTheme.colors.deepBlue,
  },
  privacyBody: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: mobileTheme.colors.textBody,
  },
  familyDocChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radii.full,
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
    alignSelf: 'flex-start',
  },
  familyDocChipText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
  },
  pillarsList: {
    gap: 10,
  },
  pillarCard: {
    padding: 14,
  },
  pillarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pillarIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarText: {
    flex: 1,
    gap: 4,
  },
  pillarTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  pillarTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 14,
    color: mobileTheme.colors.deepBlue,
  },
  pillarSubtitle: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: mobileTheme.colors.textMuted,
  },
});
