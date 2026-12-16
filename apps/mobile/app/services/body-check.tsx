import { useRouter, type Href } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { MobileBodyStage } from '../../src/components/MobileBodyStage';
import { MobileGuidedInterview } from '../../src/components/MobileGuidedInterview';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { getStrings } from '../../src/i18n/translations';
import {
  zoneFromPoint,
  type BodyZoneId,
  type GenderId,
  type MobileCommunicationReport,
  type PainStroke,
  type TouchPin,
} from '../../src/lib/guided-body';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

export default function MobileBodyCheckScreen() {
  const router = useRouter();
  const { locale } = useCareState();
  const strings = getStrings(locale);

  const [gender, setGender] = useState<GenderId>('male');
  const [angle, setAngle] = useState<number>(0);
  const [pins, setPins] = useState<TouchPin[]>([]);
  const [strokes, setStrokes] = useState<PainStroke[]>([]);
  const [savedReport, setSavedReport] = useState<MobileCommunicationReport | null>(null);
  const [reportSent, setReportSent] = useState<boolean>(false);
  const [courseFeedback, setCourseFeedback] = useState<'cured' | 'need-new' | null>(null);

  const totalMarks = pins.length + strokes.length;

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
    setSavedReport(null);
    setReportSent(false);
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title={strings.bodyCheckTitle}
        subtitle="360° • 6.0x Zoom • Draw Pain or Swelling"
        badgeLabel={`${totalMarks} Marked`}
        badgeTone="cyan"
      />

      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="Simple 3-Step Check"
          currentStep={courseFeedback ? 3 : reportSent || savedReport ? 3 : totalMarks > 0 ? 2 : 1}
          steps={[
            { title: 'Point or Draw' },
            { title: '4 Calm Questions' },
            { title: 'Report & Care' },
          ]}
          whatToDoNow={
            reportSent
              ? 'Sent to your doctor. Share recovery feedback below after your course.'
              : totalMarks > 0
                ? 'Answer 1 calm question at a time below for your clear assessment report.'
                : 'Turn 360°, zoom up to 6.0x, and tap or draw where pain or swelling sits.'
          }
        />

        <Card surface="white" style={s.cardGap}>
          <MobileBodyStage
            gender={gender}
            onChangeGender={setGender}
            angle={angle}
            onChangeAngle={setAngle}
            pins={pins}
            strokes={strokes}
            onAddPin={(pin) => {
              setReportSent(false);
              setPins((prev) => [...prev, pin]);
            }}
            onAddStroke={(stroke) => {
              setReportSent(false);
              setStrokes((prev) => [...prev, stroke]);
            }}
            onUndoMark={handleUndoMark}
            onClearMarks={handleClearMarks}
            stageHeight={340}
          />
        </Card>

        <MobileGuidedInterview
          activeZone={activeZone}
          pinCount={pins.length}
          strokeCount={strokes.length}
          onClearMarks={handleClearMarks}
          onSaveDailyRecord={(report) => setSavedReport(report)}
          onSendToDoctor={(report) => {
            setSavedReport(report);
            setReportSent(true);
          }}
        />

        {reportSent ? (
          <Card surface="lightBlue" style={s.cardGap}>
            <Badge label="Follow-Up Active" tone="green" />
            <Text style={s.itemTitle}>Medicine Course Feedback</Text>
            <Button
              label="Fully Cured"
              variant="green"
              onPress={() => setCourseFeedback('cured')}
            />
            <Button
              label="Still Problem — Alert Doctor"
              variant="amber"
              onPress={() => setCourseFeedback('need-new')}
            />
            <Button
              label="Book Appointment"
              variant="cyan"
              onPress={() => router.push('/services/appointments' as Href)}
            />
            {courseFeedback ? (
              <Text style={s.bodyText}>
                {courseFeedback === 'cured'
                  ? 'Saved! Glad you recovered.'
                  : 'Doctor alerted to review your report and adjust care.'}
              </Text>
            ) : null}
          </Card>
        ) : null}

        <Button
          label="Back to Home"
          variant="outline"
          onPress={() => router.replace('/(tabs)/home' as Href)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
