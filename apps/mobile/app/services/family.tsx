import React, { useState } from 'react';
import { ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCareState } from '../../src/context/CareStateContext';
import { apiPost } from '../../src/services/apiClient';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';
import { mobileTheme } from '../../src/theme/theme';

export default function FamilyHealthScreen() {
  const { countryCode, familyMembers, addFamilyMember } = useCareState();
  const [displayName, setDisplayName] = useState<string>('');
  const [relationship, setRelationship] = useState<string>('Parent / Elderly Dependent');
  const [carerCanApproveRefills, setCarerCanApproveRefills] = useState<boolean>(true);

  function handleAddMember() {
    const trimmed = displayName.trim();
    if (!trimmed) {
      return;
    }
    const cleanRel = relationship.trim() || 'Family Member';
    addFamilyMember({
      displayName: trimmed,
      relationship: cleanRel,
      carerCanApproveRefills,
    });
    void apiPost('/family', {
      displayName: trimmed,
      relationship: cleanRel,
      countryCode,
      carerCanApproveRefills,
    });
    setDisplayName('');
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Family Health & Carers"
        subtitle={`Coordinate care, medicine refill approvals, and emergency contacts (${countryCode}).`}
        badgeLabel="Together"
        badgeTone="amber"
      />

      <ScrollView contentContainerStyle={s.content}>
        <Card surface="white" style={s.cardGap}>
          <Text style={s.sectionHeading}>Add Family Profile or Carer</Text>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Member display name (e.g., Mother / Dependent)"
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={s.input}
          />
          <TextInput
            value={relationship}
            onChangeText={setRelationship}
            placeholder="Relationship (e.g., Parent, Child, Spouse)"
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={s.input}
          />
          <View style={s.rowBetween}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.itemTitle}>Carer Refill Approval</Text>
              <Text style={s.mutedText}>
                Allow authorized carer to approve finishing prescriptions.
              </Text>
            </View>
            <Switch
              value={carerCanApproveRefills}
              onValueChange={setCarerCanApproveRefills}
              trackColor={{
                false: mobileTheme.colors.borderLightBlue,
                true: mobileTheme.colors.vibrantGreen,
              }}
            />
          </View>
          <Button
            label="Add Family Profile"
            variant="primary"
            disabled={!displayName.trim()}
            onPress={handleAddMember}
          />
        </Card>

        <Card surface="lightBlue" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.sectionHeading}>Linked Household Profiles</Text>
            <Badge label={`${familyMembers.length} Added`} tone="cyan" />
          </View>
          {familyMembers.length === 0 ? (
            <Text style={s.mutedText}>
              No family members added yet. Add a profile above to test carer
              refill permissions.
            </Text>
          ) : (
            familyMembers.map((member) => (
              <Card key={member.id} surface="white" style={s.cardGap}>
                <View style={s.rowBetween}>
                  <Text style={s.itemTitle}>{member.displayName}</Text>
                  <Badge
                    label={
                      member.carerCanApproveRefills ? 'Refill Approval On' : 'View Only'
                    }
                    tone={member.carerCanApproveRefills ? 'green' : 'blue'}
                  />
                </View>
                <Text style={s.mutedText}>{member.relationship}</Text>
              </Card>
            ))
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
