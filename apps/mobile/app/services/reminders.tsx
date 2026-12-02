import { useRouter, type Href } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCareState } from '../../src/context/CareStateContext';
import { requestNotificationPermission } from '../../src/services/notifications';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

export default function RemindersScreen() {
  const router = useRouter();
  const { countryCode, refillApproved, schemeAlertsEnabled } = useCareState();
  const [permissionLabel, setPermissionLabel] = useState<string>('Check or Enable');

  async function handleRequestPermission() {
    const granted = await requestNotificationPermission();
    setPermissionLabel(granted ? 'Push Alerts Enabled' : 'Permission Declined');
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Health Reminders & Alerts"
        subtitle="Stay notified for medicine refills, appointments, and verified government welfare schemes."
        badgeLabel="Daily Care"
        badgeTone="blue"
      />

      <ScrollView contentContainerStyle={s.content}>
        <Card surface="lightBlue" style={s.cardGap}>
          <Text style={s.sectionHeading}>Device Push Permissions</Text>
          <Text style={s.bodyText}>Status: {permissionLabel}</Text>
          <Button
            label="Enable Push Notifications"
            variant="cyan"
            onPress={() => void handleRequestPermission()}
          />
        </Card>

        <Card surface="white" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.itemTitle}>Smart Prescription Refill Cycle</Text>
            <Badge
              label={refillApproved ? 'Sent to Pharmacy' : 'Approval Ready'}
              tone={refillApproved ? 'green' : 'amber'}
            />
          </View>
          <Text style={s.bodyText}>
            When medicines finish, patients or carers approve refills in one
            tap and the doctor receives a simultaneous alert.
          </Text>
          <Button
            label="Open Pharmacy & Refill Screen"
            variant="outline"
            onPress={() => router.push('/services/pharmacy' as Href)}
          />
        </Card>

        <Card surface="white" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.itemTitle}>Local Gov Welfare Alerts ({countryCode})</Text>
            <Badge
              label={schemeAlertsEnabled ? 'Subscribed' : 'Paused'}
              tone={schemeAlertsEnabled ? 'green' : 'blue'}
            />
          </View>
          <Text style={s.bodyText}>
            Alerts trigger only after automated online scheme discoveries pass
            official-source verification.
          </Text>
          <Button
            label="View Local Welfare Schemes"
            variant="primary"
            onPress={() => router.push('/services/schemes' as Href)}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
