import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { mobileTheme } from '../theme/theme';
import { Button } from './Button';

export interface MobileErrorSolution {
  title: string;
  whatHappened: string;
  whyItHappened: string;
  steps: string[];
}

interface ErrorGuidanceModalProps {
  visible: boolean;
  solution: MobileErrorSolution | null;
  onClose: () => void;
  onRetry?: () => void;
  retryLabel?: string;
  onGoHome?: () => void;
}

export function ErrorGuidanceModal({
  visible,
  solution,
  onClose,
  onRetry,
  retryLabel = 'Try Again',
  onGoHome,
}: ErrorGuidanceModalProps) {
  if (!visible || !solution) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={styles.sheet}
          onPress={(event) => event.stopPropagation()}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.headerRow}>
              <View style={styles.iconCircle}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={22}
                  color="#8F6500"
                />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.kicker}>Easy Fix Guide</Text>
                <Text style={styles.title}>{solution.title}</Text>
              </View>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close help popup"
                style={styles.closeButton}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={18}
                  color={mobileTheme.colors.deepBlue}
                />
              </Pressable>
            </View>

            <View style={styles.sectionBox}>
              <Text style={styles.sectionTitle}>What happened</Text>
              <Text style={styles.sectionBody}>{solution.whatHappened}</Text>
            </View>

            <View style={styles.sectionBox}>
              <Text style={styles.sectionTitle}>Why this happened</Text>
              <Text style={styles.sectionBody}>{solution.whyItHappened}</Text>
            </View>

            <View style={styles.stepsBox}>
              <Text style={styles.stepsHeading}>
                What to do next (follow these steps)
              </Text>
              {solution.steps.map((step, index) => (
                <Text key={step} style={styles.stepItem}>
                  {index + 1}. {step}
                </Text>
              ))}
            </View>

            <View style={styles.actions}>
              {onRetry ? (
                <Button
                  label={retryLabel}
                  variant="primary"
                  onPress={() => {
                    onClose();
                    onRetry();
                  }}
                />
              ) : null}
              {onGoHome ? (
                <Button
                  label="Back to Home"
                  variant="cyan"
                  onPress={() => {
                    onClose();
                    onGoHome();
                  }}
                />
              ) : null}
              <Button label="Got it, Close" variant="outline" onPress={onClose} />
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(12, 34, 42, 0.55)',
    justifyContent: 'center',
    padding: 18,
  },
  sheet: {
    maxHeight: '86%',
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
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFF6DB',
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
    color: '#8F6500',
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
  sectionBox: {
    backgroundColor: mobileTheme.colors.surfaceCanvas,
    borderRadius: mobileTheme.radii.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    padding: 12,
    marginBottom: 10,
    gap: 4,
  },
  sectionTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
  },
  sectionBody: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.textBody,
  },
  stepsBox: {
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
    borderRadius: mobileTheme.radii.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderLightBlue,
    padding: 12,
    marginBottom: 14,
    gap: 6,
  },
  stepsHeading: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
  },
  stepItem: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.deepBlue,
  },
  actions: {
    gap: 8,
  },
});
