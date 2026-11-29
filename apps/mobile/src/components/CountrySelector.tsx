import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GLOBAL_COUNTRIES, type CountryOption } from '../data/globalConfig';
import { mobileTheme } from '../theme/theme';

interface CountrySelectorProps {
  selectedCode: string;
  onSelect: (country: CountryOption) => void;
}

export function CountrySelector({ selectedCode, onSelect }: CountrySelectorProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Country / Region</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {GLOBAL_COUNTRIES.map((country) => {
          const active = country.code === selectedCode;
          return (
            <Pressable
              key={country.code}
              accessibilityRole="button"
              onPress={() => onSelect(country)}
              style={[
                styles.chip,
                active ? styles.chipActive : styles.chipInactive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  active ? styles.chipTextActive : styles.chipTextInactive,
                ]}
              >
                {country.name} ({country.code})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  label: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 13,
    color: mobileTheme.colors.deepBlue,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: mobileTheme.radii.full,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  chipActive: {
    backgroundColor: mobileTheme.colors.deepBlue,
    borderColor: mobileTheme.colors.deepBlue,
  },
  chipInactive: {
    backgroundColor: mobileTheme.colors.pureWhite,
    borderColor: mobileTheme.colors.borderLightBlue,
  },
  chipText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 13,
  },
  chipTextActive: {
    color: mobileTheme.colors.pureWhite,
  },
  chipTextInactive: {
    color: mobileTheme.colors.deepBlue,
  },
});
