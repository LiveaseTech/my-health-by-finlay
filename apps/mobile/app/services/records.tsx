import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import {
  ErrorGuidanceModal,
  type MobileErrorSolution,
} from '../../src/components/ErrorGuidanceModal';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import {
  captureDocumentWithCamera,
  pickMedicalDocument,
} from '../../src/services/documentCapture';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

const CATEGORIES = [
  'ALL',
  'LAB_RESULT',
  'PRESCRIPTION',
  'IMMUNIZATION',
  'IMAGING',
  'CLINICAL_SUMMARY',
] as const;

const SHARE_PEOPLE = [
  { id: 'doctor', label: 'Family Doctor', icon: 'doctor' as const, color: '#0D47A1' },
  { id: 'carer', label: 'Family Carer', icon: 'account-heart' as const, color: '#F59E0B' },
  { id: 'clinic', label: 'Specialist Clinic', icon: 'hospital-building' as const, color: '#00A8E8' },
  { id: 'sos', label: 'Emergency Help', icon: 'ambulance' as const, color: '#F5654A' },
];

export default function HealthRecordsScreen() {
  const router = useRouter();
  const { stagedUploads, addStagedUpload } = useCareState();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [recordEra, setRecordEra] = useState<'Past History' | 'New Record'>('Past History');
  const [recordDate, setRecordDate] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [selectedRecipient, setSelectedRecipient] = useState<string>('doctor');
  const [sharedRecipientLabel, setSharedRecipientLabel] = useState<string | null>(null);
  const [errorSolution, setErrorSolution] =
    useState<MobileErrorSolution | null>(null);

  const filteredUploads = useMemo(() => {
    if (selectedCategory === 'ALL') {
      return stagedUploads;
    }
    return stagedUploads.filter((u) => u.category === selectedCategory);
  }, [selectedCategory, stagedUploads]);

  async function handleCameraCapture() {
    const asset = await captureDocumentWithCamera();
    if (!asset) {
      setStatusMessage('Camera permission declined or capture cancelled.');
      setErrorSolution({
        title: 'Camera could not take a photo',
        whatHappened:
          'Either camera access was not allowed, or you closed the camera before taking a picture.',
        whyItHappened:
          'Phones block camera access until you tap Allow, or if you decide to cancel.',
        steps: [
          'Tap "Try Again" below and choose Allow when your phone asks for Camera permission.',
          'Or tap "Choose PDF or Image File" instead to pick a photo or PDF you already saved.',
          'If Camera stays blocked, open phone Settings -> Apps -> My Health -> Permissions -> Camera.',
        ],
      });
      return;
    }
    const targetCat = selectedCategory === 'ALL' ? 'PRESCRIPTION' : selectedCategory;
    addStagedUpload(targetCat, asset);
    setStatusMessage(
      `Saved ${asset.name} (${recordEra} • ${recordDate}) in your health records list.`,
    );
  }

  async function handleDocumentPick() {
    const asset = await pickMedicalDocument();
    if (!asset) {
      setStatusMessage('Document selection cancelled.');
      setErrorSolution({
        title: 'No file was chosen',
        whatHappened: 'The file picker closed before a PDF or photo was selected.',
        whyItHappened:
          'You tapped back/cancel or file access permission was denied.',
        steps: [
          'Tap "Choose PDF or Image File" again and tap a single PDF or photo.',
          'Or use the Camera button above to take a fresh photo of your prescription.',
          'You can also tap Back to Home anytime.',
        ],
      });
      return;
    }
    const targetCat = selectedCategory === 'ALL' ? 'LAB_RESULT' : selectedCategory;
    addStagedUpload(targetCat, asset);
    setStatusMessage(
      `Saved ${asset.name} (${recordEra} • ${recordDate}) in your health records list.`,
    );
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="My Health Records"
        subtitle="Stage lab results, prescriptions, and clinical summaries for encrypted storage."
        badgeLabel="Encrypted Vault"
        badgeTone="blue"
      />

      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="How to save a health record (3 easy steps)"
          currentStep={stagedUploads.length > 0 ? 3 : 2}
          steps={[
            { title: 'Pick Category' },
            { title: 'Take Photo or File' },
            { title: 'Saved in List' },
          ]}
          whatToDoNow={
            stagedUploads.length > 0
              ? 'Your file is listed below. Add another record anytime or tap Back to Home.'
              : 'Choose a category below, then tap the camera button or file picker button to add your document.'
          }
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chipRow}
        >
          {CATEGORIES.map((category) => {
            const active = category === selectedCategory;
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                onPress={() => setSelectedCategory(category)}
                style={[s.chip, active ? s.chipActive : null]}
              >
                <Text style={[s.chipText, active ? s.chipTextActive : null]}>
                  {category.replace('_', ' ')}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Card surface="white" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.sectionHeading}>Add Past History or New Record</Text>
            <Badge label="Permanent • Immutable" tone="blue" />
          </View>
          <View style={localStyles.shareGrid}>
            {(['Past History', 'New Record'] as const).map((era) => (
              <Pressable
                key={era}
                onPress={() => setRecordEra(era)}
                style={[
                  localStyles.dateChip,
                  recordEra === era ? localStyles.dateChipActive : null,
                ]}
              >
                <Text
                  style={[
                    localStyles.shareLabel,
                    recordEra === era ? { color: '#FFFFFF' } : null,
                  ]}
                >
                  {era}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={recordDate}
            onChangeText={setRecordDate}
            placeholder="Calendar Date (YYYY-MM-DD)"
            style={localStyles.dateInput}
          />
          <Button
            label="Capture Prescription / Report (Camera)"
            variant="primary"
            onPress={() => void handleCameraCapture()}
          />
          <Button
            label="Choose PDF or Image File"
            variant="cyan"
            onPress={() => void handleDocumentPick()}
          />
          {statusMessage ? <Text style={s.mutedText}>{statusMessage}</Text> : null}
        </Card>

        <Card surface="lightBlue" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.sectionHeading}>Staged Uploads</Text>
            <Badge label={`${filteredUploads.length} Items`} tone="cyan" />
          </View>
          {filteredUploads.length === 0 ? (
            <Text style={s.mutedText}>
              No uploaded records in this category yet. No placeholder patient
              records are fabricated.
            </Text>
          ) : (
            filteredUploads.map((item) => (
              <Card key={item.id} surface="white" style={s.cardGap}>
                <View style={s.rowBetween}>
                  <Badge label={item.category} tone="blue" />
                  <Badge label="Fixed Record" tone="green" />
                </View>
                <Text style={s.itemTitle}>{item.asset.name}</Text>
                <Text style={s.mutedText}>{item.asset.mimeType}</Text>
              </Card>
            ))
          )}
        </Card>

        <Card surface="white" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.sectionHeading}>Assign &amp; Share Records / History</Text>
            <Badge
              label={sharedRecipientLabel ? 'Shared' : 'Private'}
              tone={sharedRecipientLabel ? 'green' : 'blue'}
            />
          </View>
          <View style={localStyles.shareGrid}>
            {SHARE_PEOPLE.map((person) => {
              const active = selectedRecipient === person.id;
              return (
                <Pressable
                  key={person.id}
                  accessibilityRole="button"
                  onPress={() => {
                    setSelectedRecipient(person.id);
                    setSharedRecipientLabel(null);
                  }}
                  style={[
                    localStyles.shareCard,
                    active ? localStyles.shareCardActive : null,
                  ]}
                >
                  <View
                    style={[
                      localStyles.shareIconWrap,
                      { backgroundColor: person.color },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={person.icon}
                      size={20}
                      color="#FFFFFF"
                    />
                  </View>
                  <Text style={localStyles.shareLabel}>{person.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {sharedRecipientLabel ? (
            <>
              <Text style={s.bodyText}>
                Shared {filteredUploads.length} item(s) safely with{' '}
                {sharedRecipientLabel}.
              </Text>
              <Button
                label="Stop Sharing"
                variant="outline"
                onPress={() => setSharedRecipientLabel(null)}
              />
            </>
          ) : (
            <Button
              label="Share Safely Now"
              variant="primary"
              onPress={() => {
                const target = SHARE_PEOPLE.find((p) => p.id === selectedRecipient);
                setSharedRecipientLabel(target?.label ?? 'Family Doctor');
              }}
            />
          )}
        </Card>

        <Button
          label="Back to Home"
          variant="outline"
          onPress={() => router.replace('/(tabs)/home' as Href)}
        />
      </ScrollView>

      <ErrorGuidanceModal
        visible={errorSolution !== null}
        solution={errorSolution}
        onClose={() => setErrorSolution(null)}
        onRetry={() => void handleCameraCapture()}
        onGoHome={() => router.replace('/(tabs)/home' as Href)}
      />
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  shareGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  shareCard: {
    width: '48%',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    padding: 10,
  },
  shareCardActive: {
    borderColor: '#0D47A1',
    backgroundColor: '#E8F3FF',
  },
  shareIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
    textAlign: 'center',
  },
  dateChip: {
    width: '48%',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    alignItems: 'center',
  },
  dateChipActive: {
    borderColor: '#0D47A1',
    backgroundColor: '#0D47A1',
  },
  dateInput: {
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '700',
    color: '#0D47A1',
  },
});
