import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { PHARMACY_ITEMS_PREVIEW } from '../../src/data/servicesCatalog';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';
import { mobileTheme } from '../../src/theme/theme';

export default function PharmacyRefillScreen() {
  const router = useRouter();
  const {
    countryCode,
    assignedFamilyDoctor,
    refillApproved,
    approveRefill,
    resetRefillPreview,
  } = useCareState();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartIds, setCartIds] = useState<string[]>([]);
  const [orderPreviewSubmitted, setOrderPreviewSubmitted] = useState<boolean>(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return PHARMACY_ITEMS_PREVIEW;
    }
    return PHARMACY_ITEMS_PREVIEW.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  function toggleCart(id: string) {
    setOrderPreviewSubmitted(false);
    setCartIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleApproveRefill() {
    approveRefill();
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Pharmacy & Smart Refills"
        subtitle={`Search licensed pharmacies (${countryCode}), approve finishing medications, and alert your doctor automatically.`}
        badgeLabel="Workflow Preview"
        badgeTone="cyan"
      />

      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="How to refill your medicine (3 easy steps)"
          currentStep={refillApproved ? 3 : 2}
          steps={[
            { title: 'Check Medicine' },
            { title: 'Approve Refill' },
            { title: 'Done & Next Step' },
          ]}
          whatToDoNow={
            refillApproved
              ? 'Your refill approval is saved and your doctor notice is ready. You can check your Family Doctor or go back home below.'
              : 'Tap the green "Approve Refill & Notify Doctor" button below to confirm your next supply.'
          }
        />

        {/* Smart Refill Reminder + Simultaneous Doctor Notification */}
        <Card surface="lightBlue" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Badge
              label={refillApproved ? 'Refill Approved & Sent' : 'Refill Approval Needed'}
              tone={refillApproved ? 'green' : 'amber'}
            />
            <MaterialCommunityIcons
              name="pill"
              size={22}
              color={mobileTheme.colors.deepBlue}
            />
          </View>
          <Text style={s.itemTitle}>Smart Medicine Finishing Cycle</Text>
          <Text style={s.bodyText}>
            When a medication nears its end date, the Patient or authorized
            Family Carer approves re-order. The pharmacy prepares delivery and
            the doctor is notified simultaneously.
          </Text>
          {refillApproved ? (
            <>
              <Text style={s.itemTitle}>Done! Here is what happens next</Text>
              <Text style={s.bodyText}>
                • Refill status: Saved for partner pharmacy pickup or delivery (online card payments are turned off during free launch).{'\n'}
                • Doctor notice:{' '}
                {assignedFamilyDoctor
                  ? `Refill alert prepared for ${assignedFamilyDoctor}.`
                  : 'No Family Doctor assigned yet. Tap "Open Family Doctor" below if you want one linked.'}
              </Text>
              <Button
                label="Open Family Doctor"
                variant="primary"
                onPress={() => router.push('/services/family-doctor' as Href)}
              />
              <Button
                label="Back to Home"
                variant="outline"
                onPress={() => router.replace('/(tabs)/home' as Href)}
              />
              <Button
                label="Reset Refill Preview"
                variant="outline"
                onPress={resetRefillPreview}
              />
            </>
          ) : (
            <Button
              label="Approve Refill & Notify Doctor"
              variant="green"
              onPress={handleApproveRefill}
            />
          )}
        </Card>

        {/* Pharmacy & Supplement Search */}
        <Card surface="white" style={s.cardGap}>
          <Text style={s.sectionHeading}>Search Medicines &amp; Supplements</Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search supplements or prescription refills..."
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={s.input}
          />
          {filteredItems.map((item) => {
            const added = cartIds.includes(item.id);
            return (
              <Card key={item.id} surface="tint" style={s.cardGap}>
                <View style={s.rowBetween}>
                  <Badge
                    label={item.requiresRx ? 'Requires Verified Rx' : 'OTC Supplement'}
                    tone={item.requiresRx ? 'amber' : 'green'}
                  />
                  <Text style={s.mutedText}>{item.packSize}</Text>
                </View>
                <Text style={s.itemTitle}>{item.name}</Text>
                <Button
                  label={added ? 'Remove from Order Bag' : 'Add to Order Bag'}
                  variant={added ? 'outline' : 'cyan'}
                  onPress={() => toggleCart(item.id)}
                />
              </Card>
            );
          })}
        </Card>

        {/* Delivery Checkout Preview */}
        <Card surface="white" style={s.cardGap}>
          <Text style={s.sectionHeading}>Delivery Order Summary</Text>
          <Text style={s.bodyText}>Selected items: {cartIds.length}</Text>
          <Text style={s.mutedText}>
            Online card and wallet checkout is turned off during free launch so
            patients are never charged unexpectedly.
          </Text>
          {orderPreviewSubmitted ? (
            <Text style={s.bodyText}>
              Done! Your draft bag ({cartIds.length} item(s)) is saved for review.
            </Text>
          ) : null}
          <Button
            label={
              orderPreviewSubmitted
                ? 'Order Request Drafted (Preview)'
                : 'Preview Pharmacy Delivery Request'
            }
            variant="primary"
            disabled={cartIds.length === 0}
            onPress={() => setOrderPreviewSubmitted(true)}
          />
          <Button
            label="Back to Home"
            variant="outline"
            onPress={() => router.replace('/(tabs)/home' as Href)}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
