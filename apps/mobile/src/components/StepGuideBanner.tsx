import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { mobileTheme } from '../theme/theme';
import { Card } from './Card';

export interface MobileGuideStep {
  title: string;
}

interface StepGuideBannerProps {
  heading: string;
  currentStep: number;
  steps: MobileGuideStep[];
  whatToDoNow: string;
}

export function StepGuideBanner({
  heading,
  currentStep,
  steps,
  whatToDoNow,
}: StepGuideBannerProps) {
  return (
    <Card surface="lightBlue" style={styles.container}>
      <Text style={styles.heading}>{heading}</Text>

      <View style={styles.stepsRow}>
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          return (
            <View
              key={step.title}
              style={[
                styles.stepBox,
                isCurrent
                  ? styles.stepCurrent
                  : isCompleted
                    ? styles.stepDone
                    : styles.stepPending,
              ]}
            >
              <View
                style={[
                  styles.stepCircle,
                  isCompleted
                    ? styles.circleDone
                    : isCurrent
                      ? styles.circleCurrent
                      : styles.circlePending,
                ]}
              >
                {isCompleted ? (
                  <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
                ) : (
                  <Text
                    style={[
                      styles.circleText,
                      { color: isCurrent ? '#FFFFFF' : mobileTheme.colors.deepBlue },
                    ]}
                  >
                    {stepNumber}
                  </Text>
                )}
              </View>
              <Text style={styles.stepTitle} numberOfLines={2}>
                {step.title}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.tipBox}>
        <Text style={styles.tipText}>What to do now: {whatToDoNow}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  heading: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    textTransform: 'uppercase',
    color: mobileTheme.colors.deepBlue,
  },
  stepsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepBox: {
    flex: 1,
    borderRadius: mobileTheme.radii.md,
    borderWidth: 1,
    padding: 8,
    gap: 6,
    alignItems: 'flex-start',
  },
  stepCurrent: {
    backgroundColor: mobileTheme.colors.pureWhite,
    borderColor: mobileTheme.colors.deepBlue,
  },
  stepDone: {
    backgroundColor: '#E6FAEA',
    borderColor: '#9FEAB0',
  },
  stepPending: {
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderColor: mobileTheme.colors.borderLightBlue,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleCurrent: {
    backgroundColor: mobileTheme.colors.deepBlue,
  },
  circleDone: {
    backgroundColor: '#177A28',
  },
  circlePending: {
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
  },
  circleText: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 11,
  },
  stepTitle: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 11,
    lineHeight: 15,
    color: mobileTheme.colors.deepBlue,
  },
  tipBox: {
    backgroundColor: mobileTheme.colors.pureWhite,
    borderRadius: mobileTheme.radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  tipText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
    lineHeight: 17,
    color: mobileTheme.colors.textBody,
  },
});
