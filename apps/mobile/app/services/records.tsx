import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCareState } from '../../src/context/CareStateContext';
import { apiPost } from '../../src/services/apiClient';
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

export default function HealthRecordsScreen() {
  const { stagedUploads, addStagedUpload } = useCareState();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [statusMessage, setStatusMessage] = useState<string>('');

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
      return;
    }
    const targetCat = selectedCategory === 'ALL' ? 'PRESCRIPTION' : selectedCategory;
    addStagedUpload(targetCat, asset);
    void apiPost('/records/upload-intent', {
      category: targetCat,
      title: asset.name,
      fileName: asset.name,
    });
    setStatusMessage(`Staged ${asset.name} for encrypted vault upload.`);
  }

  async function handleDocumentPick() {
    const asset = await pickMedicalDocument();
    if (!asset) {
      setStatusMessage('Document selection cancelled.');
      return;
    }
    const targetCat = selectedCategory === 'ALL' ? 'LAB_RESULT' : selectedCategory;
    addStagedUpload(targetCat, asset);
    void apiPost('/records/upload-intent', {
      category: targetCat,
      title: asset.name,
      fileName: asset.name,
    });
    setStatusMessage(`Staged ${asset.name} for encrypted vault upload.`);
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
          <Text style={s.sectionHeading}>Add Document to Vault</Text>
          <Text style={s.bodyText}>
            Selected files stay staged locally until connected to your encrypted
            cloud storage endpoint in Phase 2/3.
          </Text>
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
                  <Text style={s.mutedText}>{item.stagedAt}</Text>
                </View>
                <Text style={s.itemTitle}>{item.asset.name}</Text>
                <Text style={s.mutedText}>{item.asset.mimeType}</Text>
              </Card>
            ))
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
