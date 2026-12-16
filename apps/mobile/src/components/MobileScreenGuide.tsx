import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePathname, useRouter, type Href } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getMobileScreenGuide } from '../data/mobileScreenGuides';
import { mobileTheme } from '../theme/theme';
import { Button } from './Button';

const IDLE_PROMPT_DELAY_MS = 45000;

export function MobileScreenGuide() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const guide = useMemo(() => getMobileScreenGuide(pathname), [pathname]);

  const [visible, setVisible] = useState<boolean>(false);
  const [autoDisabled, setAutoDisabled] = useState<boolean>(false);
  const seenRoutesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (visible || autoDisabled || seenRoutesRef.current.has(pathname)) {
      return;
    }

    const timer = setTimeout(() => {
      seenRoutesRef.current.add(pathname);
      setVisible(true);
    }, IDLE_PROMPT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [pathname, visible, autoDisabled]);

  function handleClose() {
    seenRoutesRef.current.add(pathname);
    setVisible(false);
  }

  function handleNavigate(route: string) {
    handleClose();
    router.push(route as Href);
  }

  return (
    <>
      <Pressable
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Need Help? Guide Me"
        style={styles.floatingPill}
      >
        <MaterialCommunityIcons name="compass-outline" size={18} color="#FFFFFF" />
        <Text style={styles.floatingText}>Need Help? Guide Me</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <Pressable style={styles.backdrop} onPress={handleClose}>
          <Pressable
            style={styles.sheet}
            onPress={(event) => event.stopPropagation()}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.headerRow}>
                <View style={styles.iconCircle}>
                  <MaterialCommunityIcons
                    name="compass-outline"
                    size={24}
                    color="#FFFFFF"
                  />
                </View>
                <View style={styles.headerText}>
                  <Text style={styles.kicker}>{guide.screenTitle}</Text>
                  <Text style={styles.title}>{guide.welcomeQuestion}</Text>
                </View>
                <Pressable
                  onPress={handleClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close guide"
                  style={styles.closeButton}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={18}
                    color={mobileTheme.colors.deepBlue}
                  />
                </Pressable>
              </View>

              <View style={styles.optionsGrid}>
                {guide.quickOptions.map((option) => (
                  <Pressable
                    key={option.label}
                    onPress={() => handleNavigate(option.route)}
                    accessibilityRole="button"
                    style={styles.optionTile}
                  >
                    <View
                      style={[
                        styles.optionBadge,
                        { backgroundColor: option.color },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={option.icon}
                        size={22}
                        color="#FFFFFF"
                      />
                    </View>
                    <Text style={styles.optionTitle}>{option.label}</Text>
                    <Text style={styles.optionDesc}>{option.description}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.groupHeading}>On this screen</Text>
              <View style={styles.sectionsList}>
                {guide.sections.map((section) => (
                  <View key={section.name} style={styles.sectionCard}>
                    <View
                      style={[
                        styles.sectionBadge,
                        { backgroundColor: section.color },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={section.icon}
                        size={16}
                        color="#FFFFFF"
                      />
                    </View>
                    <View style={styles.sectionTextWrap}>
                      <Text style={styles.sectionName}>{section.name}</Text>
                      <Text style={styles.sectionLine}>
                        {section.whatItIs} • {section.howItHelps}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.footerActions}>
                <Button
                  label="Continue"
                  variant="primary"
                  onPress={handleClose}
                />
                <Pressable
                  onPress={() => {
                    setAutoDisabled(true);
                    handleClose();
                  }}
                  style={styles.muteLink}
                >
                  <Text style={styles.muteText}>Hide Auto-Popups</Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingPill: {
    position: 'absolute',
    right: 16,
    bottom: 84,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: mobileTheme.colors.deepBlue,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  floatingText: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(12, 34, 42, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: mobileTheme.colors.pureWhite,
    borderRadius: mobileTheme.radii.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.deepBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 11,
    textTransform: 'uppercase',
    color: '#00A8E8',
  },
  title: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: mobileTheme.colors.deepBlue,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  optionTile: {
    width: '48%',
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
    borderRadius: mobileTheme.radii.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.borderLightBlue,
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  optionBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 13,
    textAlign: 'center',
    color: mobileTheme.colors.deepBlue,
  },
  optionDesc: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 11,
    textAlign: 'center',
    color: mobileTheme.colors.textMuted,
  },
  groupHeading: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 11,
    textTransform: 'uppercase',
    color: mobileTheme.colors.textMuted,
    marginBottom: 8,
  },
  sectionsList: {
    gap: 8,
    marginBottom: 16,
  },
  sectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: mobileTheme.colors.surfaceCanvas,
    borderRadius: mobileTheme.radii.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    padding: 10,
  },
  sectionBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTextWrap: {
    flex: 1,
  },
  sectionName: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
  },
  sectionLine: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  footerActions: {
    gap: 10,
  },
  muteLink: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  muteText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textDecorationLine: 'underline',
  },
});
