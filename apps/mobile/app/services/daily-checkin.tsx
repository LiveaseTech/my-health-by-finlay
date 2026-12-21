import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React, { useMemo, useState, type ComponentProps } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { MobileBodyStage } from '../../src/components/MobileBodyStage';
import { MobileGuidedInterview } from '../../src/components/MobileGuidedInterview';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { promptBiometricUnlock } from '../../src/services/biometricAuth';
import {
  zoneFromPoint,
  type BodyZoneId,
  type GenderId,
  type MobileCommunicationReport,
  type PainStroke,
  type TouchPin,
} from '../../src/lib/guided-body';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type DailyTab = 'body' | 'foods' | 'history';
type CheckInWindow = 'wake_up' | 'midday' | 'evening' | 'while_sleeping';

const MOMENT_OPTIONS: Array<{ id: CheckInWindow; label: string; icon: IconName }> = [
  { id: 'wake_up', label: 'Wake-Up', icon: 'weather-sunset-up' },
  { id: 'midday', label: 'Midday', icon: 'white-balance-sunny' },
  { id: 'evening', label: 'Before Sleep', icon: 'weather-sunset-down' },
  { id: 'while_sleeping', label: 'Sleeping', icon: 'moon-waning-crescent' },
];

interface VisualItem {
  id: string;
  label: string;
  icon: IconName;
  color: string;
}

interface MobileDailyEntry {
  id: string;
  dateKey: string;
  windowId: CheckInWindow;
  symptomIds: string[];
  bodyZones: string[];
  summary?: string;
  medicalNeeded: boolean;
  outcome: 'ongoing' | 'improving' | 'cured';
}

interface MobileAllergyEntry {
  id: string;
  name: string;
  kind: 'food' | 'medicine';
  avoiding: boolean;
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

const DATE_PRESETS = [
  { label: 'Today', dateKey: isoDaysAgo(0) },
  { label: 'Yesterday', dateKey: isoDaysAgo(1) },
  { label: '2 Days Ago', dateKey: isoDaysAgo(2) },
  { label: 'Last Week', dateKey: isoDaysAgo(7) },
];

const SYMPTOM_LABELS: Record<string, string> = {
  stomach_pain: 'Stomach Pain',
  chest_tightness: 'Chest Tightness',
  headache: 'Headache',
  fatigue: 'Back / Joint Fatigue',
  new_lump: 'Swelling / Lump',
};

const FOODS: VisualItem[] = [
  { id: 'Home-Cooked', label: 'Home-Cooked', icon: 'food-variant', color: '#10B981' },
  { id: 'Fruits & Veggies', label: 'Fruits & Veggies', icon: 'food-apple', color: '#10B981' },
  { id: 'Spicy / Fried', label: 'Spicy / Fried', icon: 'chili-hot', color: '#F5654A' },
  { id: 'Sugary / Sweets', label: 'Sugary / Sweets', icon: 'cupcake', color: '#EC4899' },
  { id: 'Fast Food', label: 'Fast Food', icon: 'hamburger', color: '#F5654A' },
  { id: 'Late-Night Meal', label: 'Late-Night Meal', icon: 'weather-night', color: '#6366F1' },
  { id: 'Plenty of Water', label: 'Plenty of Water', icon: 'cup-water', color: '#00A8E8' },
  { id: 'Low Water', label: 'Low Water', icon: 'water-off', color: '#DC2626' },
];

const FOOD_ALLERGY_CHIPS = ['Milk / Dairy', 'Wheat / Gluten', 'Nuts', 'Seafood', 'Spicy / Fried', 'Caffeine'];
const MED_ALLERGY_CHIPS = ['Antibiotics', 'Painkillers', 'Aspirin', 'Sulfa Drugs', 'Cough Syrup'];

const TABS: { id: DailyTab; label: string; icon: IconName }[] = [
  { id: 'body', label: '1. Body & Steps', icon: 'human-handsup' },
  { id: 'foods', label: '2. Foods & Allergies', icon: 'food-apple-outline' },
  { id: 'history', label: '3. Duration & Logs', icon: 'calendar-clock' },
];

export default function MobileDailyCheckInScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DailyTab>('body');

  const [gender, setGender] = useState<GenderId>('male');
  const [angle, setAngle] = useState<number>(0);
  const [pins, setPins] = useState<TouchPin[]>([]);
  const [strokes, setStrokes] = useState<PainStroke[]>([]);

  const [dateKey, setDateKey] = useState<string>(isoDaysAgo(0));
  const [selectedWindow, setSelectedWindow] = useState<CheckInWindow>('wake_up');
  const [feelingGood, setFeelingGood] = useState<boolean>(false);
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);

  const [activePatientIdx, setActivePatientIdx] = useState<number>(0);
  const [extraContacts, setExtraContacts] = useState<string[]>([]);
  const [newContactInput, setNewContactInput] = useState<string>('');
  const [responder, setResponder] = useState<'Patient' | 'Caregiver'>('Patient');
  const [caregiverConfirmedBy, setCaregiverConfirmedBy] = useState<'OTP' | 'Fingerprint' | 'Face ID' | null>(null);
  const [caregiverAuthNotice, setCaregiverAuthNotice] = useState<string | null>(null);
  const [manualSosDemoAt, setManualSosDemoAt] = useState<string | null>(null);
  const [voluntaryPaused, setVoluntaryPaused] = useState<boolean>(false);
  const [familyAcked, setFamilyAcked] = useState<boolean>(false);

  const [entries, setEntries] = useState<MobileDailyEntry[]>([]);
  const [allergies, setAllergies] = useState<MobileAllergyEntry[]>([]);
  const [foodTrigger, setFoodTrigger] = useState<string>(FOOD_ALLERGY_CHIPS[0]);
  const [foodAvoiding, setFoodAvoiding] = useState<boolean>(true);
  const [medTrigger, setMedTrigger] = useState<string>(MED_ALLERGY_CHIPS[0]);
  const [medAvoiding, setMedAvoiding] = useState<boolean>(true);

  const activeZone = useMemo<BodyZoneId | null>(() => {
    const latestStroke = strokes[strokes.length - 1];
    if (latestStroke && latestStroke.points.length > 0) {
      const pt = latestStroke.points[0];
      return zoneFromPoint(pt.x, pt.y, latestStroke.side);
    }
    const latestPin = pins[pins.length - 1];
    if (latestPin) {
      return zoneFromPoint(latestPin.xPercent, latestPin.yPercent, latestPin.side);
    }
    return null;
  }, [pins, strokes]);

  function handleUndoMark() {
    if (strokes.length > 0) {
      setStrokes((prev) => prev.slice(0, -1));
      return;
    }
    setPins((prev) => prev.slice(0, -1));
  }

  function handleClearMarks() {
    setPins([]);
    setStrokes([]);
  }

  function saveInterviewEntry(report: MobileCommunicationReport, sendDoctor: boolean) {
    if (responder === 'Caregiver' && !caregiverConfirmedBy) {
      return;
    }
    const next: MobileDailyEntry = {
      id: `md-${Date.now()}`,
      dateKey: dateKey || isoDaysAgo(0),
      windowId: selectedWindow,
      symptomIds: report.matchedSymptomIds,
      bodyZones: Array.from(new Set(report.lines.map((l) => l.zoneLabel))),
      summary: report.combinedSummary,
      medicalNeeded: sendDoctor || report.doctorRecommended,
      outcome: 'ongoing',
    };
    setFeelingGood(false);
    setEntries((prev) => [next, ...prev]);
  }

  function saveGoodDayEntry() {
    if (responder === 'Caregiver' && !caregiverConfirmedBy) {
      return;
    }
    setFeelingGood(true);
    setPins([]);
    setStrokes([]);
    setEntries((prev) => [
      {
        id: `md-good-${Date.now()}`,
        dateKey: dateKey || isoDaysAgo(0),
        windowId: selectedWindow,
        symptomIds: [],
        bodyZones: [],
        summary: 'No Pain — Feeling Good Today',
        medicalNeeded: false,
        outcome: 'cured',
      },
      ...prev,
    ]);
  }

  function toggleFood(item: string) {
    setSelectedFoods((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  }

  const demoPatients = [
    { name: 'Aarav Menon', id: 'FIN-PT-1042', contacts: 'Lakshmi (Spouse), Raghavan (Parent), Dr. Priya' },
    { name: 'Meera Menon', id: 'FIN-PT-2089', contacts: 'Aarav (Child), Kavya (Sibling), Dr. Priya' },
  ];
  const currentPatient = demoPatients[activePatientIdx];

  const persistenceCards = useMemo(() => {
    const map = new Map<string, MobileDailyEntry[]>();
    for (const item of entries) {
      for (const sid of item.symptomIds) {
        const list = map.get(sid) ?? [];
        list.push(item);
        map.set(sid, list);
      }
    }
    return Array.from(map.entries()).map(([sid, list]) => {
      const sorted = [...list].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
      const firstDate = sorted[0].dateKey;
      const latest = sorted[sorted.length - 1];
      const startMs = Date.parse(`${firstDate}T00:00:00Z`);
      const endMs = Date.parse(`${isoDaysAgo(0)}T00:00:00Z`);
      const days =
        Number.isFinite(startMs) && Number.isFinite(endMs)
          ? Math.max(1, Math.floor((endMs - startMs) / 86400000) + 1)
          : 1;
      return {
        symptomId: sid,
        label: SYMPTOM_LABELS[sid] ?? sid,
        firstDate,
        days,
        cured: latest.outcome === 'cured',
      };
    });
  }, [entries]);

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Daily Health & 3D Check-In"
        subtitle="360° • Draw Pain / Swelling • 1 Question at a Time"
        badgeLabel={`${entries.length} Saved`}
        badgeTone="green"
      />

      <ScrollView contentContainerStyle={s.content}>
        {/* Registered Patient Identity, Caregiver Consent & Manual Emergency Demo */}
        <Card surface="lightBlue" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.sectionHeading}>
              {currentPatient.name} ({currentPatient.id})
            </Text>
            <Pressable
              onPress={() => {
                setActivePatientIdx((i) => (i + 1) % demoPatients.length);
                setCaregiverConfirmedBy(null);
              }}
              style={localStyles.pill}
            >
              <Text style={localStyles.tileText}>Switch Patient</Text>
            </Pressable>
          </View>
          <View style={localStyles.grid}>
            {(['Patient', 'Caregiver'] as const).map((r) => (
              <Pressable
                key={r}
                onPress={() => setResponder(r)}
                style={[
                  localStyles.pill,
                  responder === r ? localStyles.tileActiveBlue : null,
                ]}
              >
                <Text
                  style={[
                    localStyles.tileText,
                    responder === r ? localStyles.tileTextActive : null,
                  ]}
                >
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>
          {responder === 'Caregiver' ? (
            <>
              <Text style={s.mutedText}>
                {caregiverConfirmedBy
                  ? `Confirmed via ${caregiverConfirmedBy}`
                  : 'Confirm patient consent via OTP, Fingerprint, or Face ID before logging:'}
              </Text>
              <View style={localStyles.grid}>
                {(['OTP', 'Fingerprint', 'Face ID'] as const).map((m) => (
                  <Pressable
                    key={m}
                    onPress={async () => {
                      if (m === 'OTP') {
                        setCaregiverConfirmedBy('OTP');
                        setCaregiverAuthNotice('Patient confirmed caregiver entry via SMS OTP.');
                        return;
                      }
                      const res = await promptBiometricUnlock(
                        `Confirm patient consent via ${m} for ${currentPatient.name}`,
                      );
                      setCaregiverAuthNotice(res.message);
                      if (res.ok) {
                        setCaregiverConfirmedBy(m);
                      }
                    }}
                    style={[
                      localStyles.pill,
                      caregiverConfirmedBy === m ? localStyles.tileActiveGreen : null,
                    ]}
                  >
                    <Text
                      style={[
                        localStyles.tileText,
                        caregiverConfirmedBy === m ? localStyles.tileTextActive : null,
                      ]}
                    >
                      Confirm {m}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {caregiverAuthNotice ? (
                <Text style={s.mutedText}>{caregiverAuthNotice}</Text>
              ) : null}
            </>
          ) : null}
          <Button
            label={
              manualSosDemoAt
                ? `Manual SOS Demo Active (${manualSosDemoAt}) — Session Only`
                : 'Trigger Manual SOS Demo (Session Only)'
            }
            variant="amber"
            onPress={() => setManualSosDemoAt(new Date().toLocaleTimeString())}
          />
          <View style={localStyles.sosStateRow}>
            <View style={[localStyles.sosStatePill, manualSosDemoAt ? localStyles.sosPillOk : null]}>
              <Text style={localStyles.sosStateText}>1. Initiated</Text>
            </View>
            <View style={[localStyles.sosStatePill, manualSosDemoAt ? localStyles.sosPillDemo : null]}>
              <Text style={localStyles.sosStateText}>2. Demo Only (Not Saved)</Text>
            </View>
            <View style={[localStyles.sosStatePill, localStyles.sosPillWarn]}>
              <Text style={localStyles.sosStateText}>3. Not Sent</Text>
            </View>
            <View style={localStyles.sosStatePill}>
              <Text style={localStyles.sosStateText}>4. Unverified</Text>
            </View>
            <View style={[localStyles.sosStatePill, localStyles.sosPillCall]}>
              <Text style={localStyles.sosStateText}>5. Call EMS</Text>
            </View>
          </View>
          {manualSosDemoAt ? (
            <Text style={s.mutedText}>
              Manual SOS demonstration triggered ({manualSosDemoAt}) in memory only — not persisted locally. Not sent externally in this local preview.
            </Text>
          ) : (
            <Text style={s.mutedText}>
              Not sent externally in this local preview. Manual SOS requests only run after you actively tap and confirm.
            </Text>
          )}
          <View style={localStyles.sosDisclaimerBox}>
            <Text style={localStyles.sosDisclaimerText}>
              This app does not dispatch an ambulance. Contact local emergency services directly.
            </Text>
          </View>
          <Text style={s.mutedText}>
            Emergency Contacts: {currentPatient.contacts}
            {extraContacts.length > 0 ? `, ${extraContacts.join(', ')}` : ''}
          </Text>
          <View style={localStyles.grid}>
            <TextInput
              value={newContactInput}
              onChangeText={setNewContactInput}
              placeholder="Add relative / phone..."
              style={[localStyles.dateInput, { flex: 1 }]}
            />
            <Pressable
              onPress={() => {
                const clean = newContactInput.trim();
                if (!clean) {
                  return;
                }
                setExtraContacts((prev) => [...prev, clean]);
                setNewContactInput('');
              }}
              style={[localStyles.pill, localStyles.tileActiveBlue]}
            >
              <Text style={[localStyles.tileText, localStyles.tileTextActive]}>+ Contact</Text>
            </Pressable>
          </View>
          <View style={s.rowBetween}>
            <Pressable
              onPress={() => setFamilyAcked(true)}
              style={[localStyles.pill, familyAcked ? localStyles.tileActiveGreen : null]}
            >
              <Text style={[localStyles.tileText, familyAcked ? localStyles.tileTextActive : null]}>
                {familyAcked ? 'Checked In Well' : "Caring Family Check: I'm Okay"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setVoluntaryPaused((v) => !v)}
              style={localStyles.pill}
            >
              <Text style={localStyles.tileText}>
                {voluntaryPaused ? 'Resume Daily Logs' : 'Pause Logs'}
              </Text>
            </Pressable>
          </View>
        </Card>

        {/* Clean 3-Tab Switcher so screen never feels overcrowded */}
        <View style={localStyles.tabBar}>
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[localStyles.tabChip, active ? localStyles.tabChipActive : null]}
              >
                <MaterialCommunityIcons
                  name={tab.icon}
                  size={15}
                  color={active ? '#FFFFFF' : '#0D47A1'}
                />
                <Text
                  style={[localStyles.tabText, active ? localStyles.tileTextActive : null]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {activeTab === 'body' ? (
          <>
            <View style={localStyles.grid}>
              {MOMENT_OPTIONS.map((m) => {
                const active = selectedWindow === m.id;
                const logged = entries.some(
                  (e) => e.dateKey === dateKey && e.windowId === m.id,
                );
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => setSelectedWindow(m.id)}
                    style={[
                      localStyles.pill,
                      active
                        ? localStyles.tileActiveBlue
                        : logged
                          ? localStyles.tileActiveGreen
                          : null,
                    ]}
                  >
                    <Text
                      style={[
                        localStyles.tileText,
                        active || logged ? localStyles.tileTextActive : null,
                      ]}
                    >
                      {m.label}{logged ? ' ✓' : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Card surface="white" style={s.cardGap}>
              <MobileBodyStage
                gender={gender}
                onChangeGender={setGender}
                angle={angle}
                onChangeAngle={setAngle}
                pins={pins}
                strokes={strokes}
                onAddPin={(pin) => {
                  setFeelingGood(false);
                  setPins((prev) => [...prev, pin]);
                }}
                onAddStroke={(stroke) => {
                  setFeelingGood(false);
                  setStrokes((prev) => [...prev, stroke]);
                }}
                onUndoMark={handleUndoMark}
                onClearMarks={handleClearMarks}
                stageHeight={300}
              />

              <Pressable
                onPress={saveGoodDayEntry}
                style={[
                  localStyles.fullTile,
                  feelingGood ? localStyles.tileActiveGreen : null,
                ]}
              >
                <View style={[localStyles.iconBadge, { backgroundColor: '#10B981' }]}>
                  <MaterialCommunityIcons name="check-decagram" size={18} color="#FFFFFF" />
                </View>
                <Text
                  style={[
                    localStyles.tileText,
                    feelingGood ? localStyles.tileTextActive : null,
                  ]}
                >
                  No Pain — Feeling Good Today
                </Text>
              </Pressable>
            </Card>

            <MobileGuidedInterview
              activeZone={activeZone}
              pinCount={pins.length}
              strokeCount={strokes.length}
              onClearMarks={handleClearMarks}
              onSaveDailyRecord={(report) => saveInterviewEntry(report, false)}
              onSendToDoctor={(report) => saveInterviewEntry(report, true)}
            />
          </>
        ) : null}

        {activeTab === 'foods' ? (
          <>
            <Card surface="white" style={s.cardGap}>
              <Text style={s.sectionHeading}>Daily Food &amp; Hydration</Text>
              <View style={localStyles.grid}>
                {FOODS.map((food) => {
                  const active = selectedFoods.includes(food.id);
                  return (
                    <Pressable
                      key={food.id}
                      onPress={() => toggleFood(food.id)}
                      style={[
                        localStyles.iconTile,
                        active ? localStyles.tileActiveBlue : null,
                      ]}
                    >
                      <View style={[localStyles.iconBadge, { backgroundColor: food.color }]}>
                        <MaterialCommunityIcons name={food.icon} size={18} color="#FFFFFF" />
                      </View>
                      <Text
                        style={[
                          localStyles.tileText,
                          active ? localStyles.tileTextActive : null,
                        ]}
                      >
                        {food.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>

            <Card surface="white" style={s.cardGap}>
              <Text style={s.sectionHeading}>Food &amp; Medicine Allergies</Text>
              <Text style={s.mutedText}>Specific Food Trigger</Text>
              <View style={localStyles.grid}>
                {FOOD_ALLERGY_CHIPS.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setFoodTrigger(item)}
                    style={[
                      localStyles.pill,
                      foodTrigger === item ? localStyles.tileActiveBlue : null,
                    ]}
                  >
                    <Text
                      style={[
                        localStyles.tileText,
                        foodTrigger === item ? localStyles.tileTextActive : null,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={localStyles.grid}>
                <Pressable
                  onPress={() => setFoodAvoiding(true)}
                  style={[
                    localStyles.pill,
                    foodAvoiding ? localStyles.tileActiveGreen : null,
                  ]}
                >
                  <Text
                    style={[
                      localStyles.tileText,
                      foodAvoiding ? localStyles.tileTextActive : null,
                    ]}
                  >
                    Avoiding Food
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setFoodAvoiding(false)}
                  style={[
                    localStyles.pill,
                    !foodAvoiding ? localStyles.tileActiveCoral : null,
                  ]}
                >
                  <Text
                    style={[
                      localStyles.tileText,
                      !foodAvoiding ? localStyles.tileTextActive : null,
                    ]}
                  >
                    Still Continuing
                  </Text>
                </Pressable>
              </View>
              <Button
                label="Save Food Allergy Insight"
                variant="outline"
                onPress={() =>
                  setAllergies((prev) => [
                    {
                      id: `fa-${Date.now()}`,
                      name: foodTrigger,
                      kind: 'food',
                      avoiding: foodAvoiding,
                    },
                    ...prev,
                  ])
                }
              />

              <Text style={s.mutedText}>Medicine Causing Allergy / Side-Effects</Text>
              <View style={localStyles.grid}>
                {MED_ALLERGY_CHIPS.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setMedTrigger(item)}
                    style={[
                      localStyles.pill,
                      medTrigger === item ? localStyles.tileActiveCoral : null,
                    ]}
                  >
                    <Text
                      style={[
                        localStyles.tileText,
                        medTrigger === item ? localStyles.tileTextActive : null,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={localStyles.grid}>
                <Pressable
                  onPress={() => setMedAvoiding(true)}
                  style={[
                    localStyles.pill,
                    medAvoiding ? localStyles.tileActiveCoral : null,
                  ]}
                >
                  <Text
                    style={[
                      localStyles.tileText,
                      medAvoiding ? localStyles.tileTextActive : null,
                    ]}
                  >
                    Avoid Forever
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setMedAvoiding(false)}
                  style={[
                    localStyles.pill,
                    !medAvoiding ? localStyles.tileActiveBlue : null,
                  ]}
                >
                  <Text
                    style={[
                      localStyles.tileText,
                      !medAvoiding ? localStyles.tileTextActive : null,
                    ]}
                  >
                    Still Taking
                  </Text>
                </Pressable>
              </View>
              <Button
                label="Save Medicine Alert"
                variant="amber"
                onPress={() =>
                  setAllergies((prev) => [
                    {
                      id: `ma-${Date.now()}`,
                      name: medTrigger,
                      kind: 'medicine',
                      avoiding: medAvoiding,
                    },
                    ...prev,
                  ])
                }
              />

              {allergies.map((a) => (
                <Badge
                  key={a.id}
                  label={`${a.kind.toUpperCase()}: ${a.name} (${a.avoiding ? 'Avoiding' : 'Continuing'})`}
                  tone={a.avoiding ? 'green' : 'amber'}
                />
              ))}
            </Card>
          </>
        ) : null}

        {activeTab === 'history' ? (
          <>
            <Card surface="white" style={s.cardGap}>
              <Text style={s.sectionHeading}>Calendar Date (Past &amp; Today)</Text>
              <View style={localStyles.grid}>
                {DATE_PRESETS.map((preset) => (
                  <Pressable
                    key={preset.label}
                    onPress={() => setDateKey(preset.dateKey)}
                    style={[
                      localStyles.pill,
                      dateKey === preset.dateKey ? localStyles.tileActiveBlue : null,
                    ]}
                  >
                    <Text
                      style={[
                        localStyles.tileText,
                        dateKey === preset.dateKey ? localStyles.tileTextActive : null,
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                value={dateKey}
                onChangeText={setDateKey}
                placeholder="YYYY-MM-DD"
                style={localStyles.dateInput}
              />
            </Card>

            <Card surface="lightBlue" style={s.cardGap}>
              <Text style={s.sectionHeading}>Symptom Persistence &amp; Cure Tracker</Text>
              {persistenceCards.length === 0 ? (
                <Text style={s.bodyText}>
                  No symptom logs saved yet. Complete Step 1–4 in Tab 1 to start tracking duration.
                </Text>
              ) : (
                persistenceCards.map((card) => (
                  <View key={card.symptomId} style={localStyles.persistCard}>
                    <View style={s.rowBetween}>
                      <Text style={s.itemTitle}>{card.label}</Text>
                      <Badge
                        label={card.cured ? 'Cured' : `${card.days} Day(s)`}
                        tone={card.cured ? 'green' : 'amber'}
                      />
                    </View>
                    <Text style={s.mutedText}>First logged: {card.firstDate}</Text>
                    <Badge label="7-Day Edit Limit • Locks Permanently" tone="amber" />
                    {!card.cured ? (
                      <Button
                        label="Mark Cured Today"
                        variant="green"
                        onPress={() =>
                          setEntries((prev) => [
                            {
                              id: `mc-${Date.now()}`,
                              dateKey: isoDaysAgo(0),
                              windowId: selectedWindow,
                              symptomIds: [card.symptomId],
                              bodyZones: [],
                              medicalNeeded: false,
                              outcome: 'cured',
                            },
                            ...prev,
                          ])
                        }
                      />
                    ) : null}
                  </View>
                ))
              )}
            </Card>

            {entries.length > 0 ? (
              <Card surface="white" style={s.cardGap}>
                <Text style={s.sectionHeading}>Saved Assessments ({entries.length})</Text>
                {entries.slice(0, 6).map((entry) => (
                  <View key={entry.id} style={localStyles.persistCard}>
                    <View style={s.rowBetween}>
                      <Text style={s.itemTitle}>{entry.dateKey}</Text>
                      <Badge
                        label={entry.outcome.toUpperCase()}
                        tone={entry.outcome === 'cured' ? 'green' : 'amber'}
                      />
                    </View>
                    {entry.summary ? <Text style={s.bodyText}>{entry.summary}</Text> : null}
                  </View>
                ))}
              </Card>
            ) : null}
          </>
        ) : null}

        <Button
          label="Find Nearby Available Doctors"
          variant="cyan"
          onPress={() => router.push('/services/family-doctor' as Href)}
        />
        <Button
          label="Back to Home"
          variant="outline"
          onPress={() => router.replace('/(tabs)/home' as Href)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tabChip: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  tabChipActive: {
    backgroundColor: '#0D47A1',
    borderColor: '#0D47A1',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateInput: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '700',
    color: '#0D47A1',
  },
  pill: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  fullTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#9FEAB8',
    backgroundColor: '#E6FAEE',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  iconTile: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileActiveBlue: {
    backgroundColor: '#0D47A1',
    borderColor: '#0D47A1',
  },
  tileActiveCoral: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  tileActiveGreen: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  tileText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
  tileTextActive: {
    color: '#FFFFFF',
  },
  persistCard: {
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DDF7',
    padding: 10,
    gap: 6,
  },
  sosStateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sosStatePill: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  sosPillOk: {
    backgroundColor: '#ECFDF3',
    borderColor: '#86EFAC',
  },
  sosPillDemo: {
    backgroundColor: '#E0F7FE',
    borderColor: '#7DD3FC',
  },
  sosPillWarn: {
    backgroundColor: '#FFF8E6',
    borderColor: '#FCD34D',
  },
  sosPillCall: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  sosStateText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#073B8C',
  },
  sosDisclaimerBox: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#F87171',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  sosDisclaimerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#991B1B',
  },
});
