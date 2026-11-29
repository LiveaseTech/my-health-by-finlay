import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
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
import { MOBILE_DASHBOARD_FEATURES } from '../../src/data/globalConfig';
import { mobileTheme } from '../../src/theme/theme';

export default function MobileHomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Mobile Header */}
      <View style={styles.header}>
        <BrandLogo variant="horizontal" scale={0.9} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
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
            <Badge label="Free Global Access" tone="green" />
          </View>
          <Text style={styles.heroTitle}>Welcome Back!</Text>
          <Text style={styles.heroSubtitle}>
            Your global health hub for records, appointments, family care, and
            daily wellness.
          </Text>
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
});
