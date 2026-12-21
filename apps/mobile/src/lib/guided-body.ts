import type { ImageSourcePropType } from 'react-native';

export type GenderId = 'male' | 'female';
export type SideId = 'front' | 'right' | 'back' | 'left';
export type BodyStageMode = 'navigate' | 'draw_pain' | 'draw_swelling';
export type TissueLayerId = 'skin' | 'muscle' | 'bone_joint' | 'deep_internal';
export type BodyZoneId =
  | 'head_neck'
  | 'chest_lungs'
  | 'abdomen_core'
  | 'back_spine'
  | 'pelvis_hip'
  | 'arms_shoulders'
  | 'legs_feet';

export interface TouchPin {
  id: string;
  xPercent: number;
  yPercent: number;
  side: SideId;
}

export interface PainStrokePoint {
  x: number;
  y: number;
}

export interface PainStroke {
  id: string;
  kind: 'pain' | 'swelling';
  side: SideId;
  points: PainStrokePoint[];
}

export interface TurntableStop {
  angle: number;
  source: ImageSourcePropType;
  flipX: boolean;
}

export const MALE_TURNTABLE: TurntableStop[] = [
  { angle: 0, source: require('../../assets/anatomy/male-organs-xray.jpg'), flipX: false },
  { angle: 45, source: require('../../assets/anatomy/male-quarter-front.jpg'), flipX: false },
  { angle: 90, source: require('../../assets/anatomy/male-side-right.jpg'), flipX: false },
  { angle: 135, source: require('../../assets/anatomy/male-quarter-back.jpg'), flipX: false },
  { angle: 180, source: require('../../assets/anatomy/male-back.jpg'), flipX: false },
  { angle: 225, source: require('../../assets/anatomy/male-quarter-back.jpg'), flipX: true },
  { angle: 270, source: require('../../assets/anatomy/male-side-right.jpg'), flipX: true },
  { angle: 315, source: require('../../assets/anatomy/male-quarter-front.jpg'), flipX: true },
];

export const FEMALE_TURNTABLE: TurntableStop[] = [
  { angle: 0, source: require('../../assets/anatomy/female-xray-full.jpg'), flipX: false },
  { angle: 45, source: require('../../assets/anatomy/female-quarter-front.jpg'), flipX: false },
  { angle: 90, source: require('../../assets/anatomy/female-side-right.jpg'), flipX: false },
  { angle: 135, source: require('../../assets/anatomy/female-quarter-back.jpg'), flipX: false },
  { angle: 180, source: require('../../assets/anatomy/female-back.jpg'), flipX: false },
  { angle: 225, source: require('../../assets/anatomy/female-quarter-back.jpg'), flipX: true },
  { angle: 270, source: require('../../assets/anatomy/female-side-right.jpg'), flipX: true },
  { angle: 315, source: require('../../assets/anatomy/female-quarter-front.jpg'), flipX: true },
];

export const SIDE_ANGLES: Record<SideId, number> = {
  front: 0,
  right: 90,
  back: 180,
  left: 270,
};

export function sideFromAngle(angle: number): SideId {
  const norm = ((angle % 360) + 360) % 360;
  if (norm >= 45 && norm < 135) {
    return 'right';
  }
  if (norm >= 135 && norm < 225) {
    return 'back';
  }
  if (norm >= 225 && norm < 315) {
    return 'left';
  }
  return 'front';
}

export function zoneFromPoint(
  xPercent: number,
  yPercent: number,
  side: SideId,
): BodyZoneId {
  if (yPercent < 17) {
    return 'head_neck';
  }
  if (yPercent < 55 && Math.abs(xPercent - 50) > 24) {
    return 'arms_shoulders';
  }
  if (yPercent < 39) {
    return side === 'back' ? 'back_spine' : 'chest_lungs';
  }
  if (yPercent < 56) {
    return side === 'back' ? 'back_spine' : 'abdomen_core';
  }
  if (yPercent < 66) {
    return 'pelvis_hip';
  }
  return 'legs_feet';
}

export const TISSUE_LAYERS: {
  id: TissueLayerId;
  label: string;
  hint: string;
  color: string;
}[] = [
  { id: 'skin', label: 'Skin / Surface', hint: 'Itch, rash, warmth, redness, bite', color: '#EC4899' },
  { id: 'muscle', label: 'Muscle / Soft Tissue', hint: 'Pull, tight cramp, sore stiffness, bruise', color: '#F59E0B' },
  { id: 'bone_joint', label: 'Bone / Joint', hint: 'Deep ache, crackle, stiff bend, weight pain', color: '#0D47A1' },
  { id: 'deep_internal', label: 'Deep / Inside', hint: 'Pressure, acid burn, breathing, inside wave', color: '#00A8E8' },
];

export interface MobileZoneFocusOption {
  id: string;
  label: string;
  hint: string;
}

export interface ZoneInterviewSpec {
  label: string;
  recommendedSpecialty: string;
  focusQuestion: string;
  focusOptions: MobileZoneFocusOption[];
  triggerQuestion: string;
  triggers: string[];
  sensations: { id: string; label: string; color: string }[];
  matchedSymptomId: string;
  selfCareTip: string;
  redFlagNote: string;
}

const ALL_SENSATIONS = {
  sharp: { id: 'sharp', label: 'Sharp / Stab', color: '#F5654A' },
  throb: { id: 'throb', label: 'Dull / Throb', color: '#F59E0B' },
  burn: { id: 'burn', label: 'Burning / Acid', color: '#EA580C' },
  tight: { id: 'tight', label: 'Tight / Cramp', color: '#0D47A1' },
  tingle: { id: 'tingle', label: 'Tingling / Numb', color: '#6366F1' },
  swelling: { id: 'swelling', label: 'Swelling / Lump', color: '#00A8E8' },
  itch: { id: 'itch', label: 'Itch / Rash', color: '#EC4899' },
  breath_dizzy: { id: 'breath_dizzy', label: 'Breath / Dizzy', color: '#10B981' },
} as const;

export const ZONE_INTERVIEW: Record<BodyZoneId, ZoneInterviewSpec> = {
  back_spine: {
    label: 'Back & Spine',
    recommendedSpecialty: 'Orthopedics / Physiotherapy',
    focusQuestion: 'Where in your back does this discomfort sit?',
    focusOptions: [
      { id: 'muscle_stiff', label: 'Back Muscle / Stiffness', hint: 'Tight or tired back area' },
      { id: 'spine_bone', label: 'Spine / Disc / Tailbone', hint: 'Deep center spine' },
      { id: 'nerve_radiating', label: 'Nerve Pull Toward Leg', hint: 'Tingling downward' },
      { id: 'kidney_flank', label: 'Side Flank / Ribs Area', hint: 'One-sided near waist' },
    ],
    triggerQuestion: 'When does your back hurt most?',
    triggers: ['While Sitting', 'While Standing', 'Moving / Bending', 'Waking Up', 'Constant / Resting'],
    sensations: [ALL_SENSATIONS.tight, ALL_SENSATIONS.sharp, ALL_SENSATIONS.throb, ALL_SENSATIONS.tingle, ALL_SENSATIONS.swelling],
    matchedSymptomId: 'fatigue',
    selfCareTip: 'Support lower back posture gently, alternate short walks, and avoid sudden heavy twisting.',
    redFlagNote: 'Visit a Doctor if pain shoots down either leg, causes numbness, or wakes you nightly.',
  },
  chest_lungs: {
    label: 'Chest & Lungs',
    recommendedSpecialty: 'Cardiology / Pulmonology',
    focusQuestion: 'What kind of chest feeling are you noticing?',
    focusOptions: [
      { id: 'pressure_tight', label: 'Chest Tightness / Pressure', hint: 'Heaviness or squeezing' },
      { id: 'breathing_cough', label: 'Breathing / Lungs / Cough', hint: 'Short breath or cough' },
      { id: 'burning_behind_chest', label: 'Burning Behind Chest', hint: 'Acid rising after food' },
      { id: 'rib_surface', label: 'Outer Rib Tender Spot', hint: 'Hurts only when pressed' },
    ],
    triggerQuestion: 'When do you notice the chest feeling?',
    triggers: ['Deep Breath / Cough', 'Walking / Stairs', 'After Eating', 'At Rest'],
    sensations: [ALL_SENSATIONS.tight, ALL_SENSATIONS.sharp, ALL_SENSATIONS.burn, ALL_SENSATIONS.breath_dizzy],
    matchedSymptomId: 'chest_tightness',
    selfCareTip: 'Sit upright calmly and loosen tight clothing while monitoring your breathing.',
    redFlagNote: 'Chest pain or pressure should be checked by a Doctor promptly.',
  },
  abdomen_core: {
    label: 'Stomach & Core',
    recommendedSpecialty: 'Gastroenterology / General Physician',
    focusQuestion: 'Where in your stomach or digestion do you feel this?',
    focusOptions: [
      { id: 'upper_acid', label: 'Upper Stomach / Acid Reflux', hint: 'Heartburn, sourness, upper fullness' },
      { id: 'lower_cramp', label: 'Lower Belly / Cramp or Gas', hint: 'Bloating, bowel cramp, gas' },
      { id: 'side_flank', label: 'Right or Left Belly Side', hint: 'Focused side discomfort' },
      { id: 'nausea_appetite', label: 'Nausea / Appetite Drop', hint: 'Queasy stomach, loss of appetite' },
      { id: 'skin_surface', label: 'Outer Belly Skin Only', hint: 'Surface rash or warm patch' },
    ],
    triggerQuestion: 'How does it behave with food or movement?',
    triggers: ['After Eating', 'Empty Stomach', 'Pressing Area', 'Moving / Twisting', 'While Sleeping'],
    sensations: [ALL_SENSATIONS.burn, ALL_SENSATIONS.tight, ALL_SENSATIONS.sharp, ALL_SENSATIONS.throb, ALL_SENSATIONS.swelling],
    matchedSymptomId: 'stomach_pain',
    selfCareTip: 'Sip warm water slowly, eat light plain food, and stay upright for 30 minutes after meals.',
    redFlagNote: 'Consult a Doctor if stomach pain repeats daily, swells noticeably, or keeps you awake.',
  },
  head_neck: {
    label: 'Head & Neck',
    recommendedSpecialty: 'Neurology / ENT / General Physician',
    focusQuestion: 'Which part of your head, eyes, sinus, or throat feels affected?',
    focusOptions: [
      { id: 'forehead_sinus', label: 'Forehead / Eyes / Sinus Pressure', hint: 'Eye strain or sinus fullness' },
      { id: 'one_side_temple', label: 'One Side / Temple Throbbing', hint: 'Pulsing headache, light sensitivity' },
      { id: 'dizzy_balance', label: 'Dizziness / Foggy / Spinning', hint: 'Balance or lightheaded feeling' },
      { id: 'ear_jaw_throat', label: 'Ear / Jaw / Throat Area', hint: 'Ear ache, jaw, or swallowing soreness' },
      { id: 'back_head_neck', label: 'Back of Head / Neck Tension', hint: 'Tension rising from neck/pillow' },
    ],
    triggerQuestion: 'When does the head or neck discomfort spike?',
    triggers: ['Turning Neck / Screens', 'Morning Wake-Up', 'Bright Light / Sound', 'All Day Steady'],
    sensations: [ALL_SENSATIONS.throb, ALL_SENSATIONS.tight, ALL_SENSATIONS.sharp, ALL_SENSATIONS.breath_dizzy, ALL_SENSATIONS.tingle],
    matchedSymptomId: 'headache',
    selfCareTip: 'Rest in soft dim light, drink clean water, and relax neck/shoulder tension gently.',
    redFlagNote: 'See a Doctor immediately if headache is sudden/severe or paired with fever or dizziness.',
  },
  arms_shoulders: {
    label: 'Arms & Shoulders',
    recommendedSpecialty: 'Orthopedics / Physiotherapy',
    focusQuestion: 'Which part of your shoulder, arm, or hand is bothered?',
    focusOptions: [
      { id: 'joint_shoulder_elbow', label: 'Shoulder / Elbow / Wrist Joint', hint: 'Lifting or rotating joint' },
      { id: 'arm_muscle', label: 'Upper Arm or Forearm Soreness', hint: 'Tired or pulled arm' },
      { id: 'nerve_fingers', label: 'Tingling Into Fingers', hint: 'Pins, needles, or weak grip' },
      { id: 'swelling_bruise', label: 'Visible Swelling or Rash', hint: 'Puffiness or skin reaction' },
    ],
    triggerQuestion: 'Which action brings on the pain or swelling?',
    triggers: ['Lifting Arm', 'Gripping / Typing', 'Resting at Night', 'Skin Touch Only'],
    sensations: [ALL_SENSATIONS.sharp, ALL_SENSATIONS.tight, ALL_SENSATIONS.tingle, ALL_SENSATIONS.swelling, ALL_SENSATIONS.itch],
    matchedSymptomId: 'new_lump',
    selfCareTip: 'Rest the limb softly and avoid heavy carrying until soreness eases.',
    redFlagNote: 'Consult a Doctor if swelling grows, fingers feel numb, or joint cannot move freely.',
  },
  pelvis_hip: {
    label: 'Hips & Waist',
    recommendedSpecialty: 'Orthopedics / Physiotherapy',
    focusQuestion: 'Where around your hip or waist do you feel this?',
    focusOptions: [
      { id: 'hip_joint', label: 'Hip Socket / Groin Joint', hint: 'Standing or walking stairs' },
      { id: 'pelvis_cramp', label: 'Lower Waist / Pelvic Cramp', hint: 'Internal waist cramp' },
      { id: 'nerve_thigh', label: 'Shooting Pull Down Thigh', hint: 'Nerve ache from hip' },
      { id: 'skin_surface', label: 'Outer Hip Skin / Swelling', hint: 'Surface rash or bump' },
    ],
    triggerQuestion: 'When does your hip or lower waist feel worst?',
    triggers: ['Standing Up / Stairs', 'Walking', 'Sitting Long', 'Rolling in Bed'],
    sensations: [ALL_SENSATIONS.throb, ALL_SENSATIONS.sharp, ALL_SENSATIONS.tight, ALL_SENSATIONS.tingle, ALL_SENSATIONS.swelling],
    matchedSymptomId: 'fatigue',
    selfCareTip: 'Keep both hips level when sitting and stand gently with support.',
    redFlagNote: 'See a Doctor if bearing weight hurts sharply or radiates down the thigh.',
  },
  legs_feet: {
    label: 'Legs & Knees',
    recommendedSpecialty: 'Orthopedics / Vascular Medicine',
    focusQuestion: 'Where in your leg, knee, or foot do you feel this?',
    focusOptions: [
      { id: 'joint_knee_hip', label: 'Knee / Ankle / Foot Joint', hint: 'Bending or weight pain' },
      { id: 'calf_cramp', label: 'Thigh or Calf Cramp', hint: 'Tight knot or night cramp' },
      { id: 'swollen_warm_vein', label: 'Swollen or Warm Calf / Foot', hint: 'Visible puffiness or warmth' },
      { id: 'nerve_foot', label: 'Tingling / Numb Foot or Toes', hint: 'Pins and needles' },
    ],
    triggerQuestion: 'When does leg or joint discomfort show up?',
    triggers: ['Walking / Weight', 'Bending Knee', 'Resting / Night Cramps', 'Touching Swollen Spot'],
    sensations: [ALL_SENSATIONS.throb, ALL_SENSATIONS.tight, ALL_SENSATIONS.swelling, ALL_SENSATIONS.tingle, ALL_SENSATIONS.sharp, ALL_SENSATIONS.itch],
    matchedSymptomId: 'new_lump',
    selfCareTip: 'Rest with the leg supported slightly elevated and hydrate gently.',
    redFlagNote: 'Visit a Doctor promptly if one calf turns warm, red, or visibly swollen.',
  },
};

export const MOBILE_COMMUNICATION_NOTICE =
  'My Health organizes each concern clearly for better communication with your Doctor. We never diagnose or give conclusions — only your Doctor decides root cause and treatment.';

export const MOBILE_HUMAN_CONTEXT_CHIPS: { id: string; label: string }[] = [
  { id: 'eased_rest', label: 'Rest or warmth eases it' },
  { id: 'eased_stretch', label: 'Gentle walking eases it' },
  { id: 'after_strain', label: 'Started after lifting or sitting' },
  { id: 'after_food_med', label: 'After meal or medicine' },
  { id: 'disturbs_sleep', label: 'Disturbs sleep' },
];

export type MobilePriority = 'High' | 'Medium' | 'Mild';

export interface MobileProblemLine {
  id: string;
  lineNumber: number;
  zoneId: BodyZoneId;
  zoneLabel: string;
  tissueLabel: string;
  triggerLabel: string;
  sensationLabels: string[];
  humanContextLabels: string[];
  patientOwnNote?: string;
  priorityLevel: MobilePriority;
  recommendedSpecialty: string;
  severity: 'mild' | 'moderate' | 'strong';
  duration: 'Today' | '2-3 Days' | '1+ Week';
  doctorRecommended: boolean;
  matchedSymptomId: string;
  lineSummary: string;
  discussionNote: string;
}

export interface MobileCommunicationReport {
  lines: MobileProblemLine[];
  patientNotice: string;
  doctorRecommended: boolean;
  combinedSummary: string;
  matchedSymptomIds: string[];
}

export function buildMobileProblemLine(
  params: {
    zoneId: BodyZoneId;
    focusId?: string;
    tissueLayer?: TissueLayerId;
    trigger: string;
    sensationIds: string[];
    humanContextIds: string[];
    patientOwnNote?: string;
    severity: 'mild' | 'moderate' | 'strong';
    duration: 'Today' | '2-3 Days' | '1+ Week';
    pinCount: number;
    strokeCount: number;
  },
  lineNumber = 1,
): MobileProblemLine {
  const zoneSpec = ZONE_INTERVIEW[params.zoneId];
  const focusLabel = params.focusId
    ? zoneSpec.focusOptions.find((f) => f.id === params.focusId)?.label
    : undefined;
  const legacyLabel = params.tissueLayer
    ? TISSUE_LAYERS.find((t) => t.id === params.tissueLayer)?.label
    : undefined;
  const tissueLabel =
    focusLabel ?? legacyLabel ?? zoneSpec.focusOptions[0]?.label ?? 'Localized Concern';
  const sensationLabels = zoneSpec.sensations
    .filter((s) => params.sensationIds.includes(s.id))
    .map((s) => s.label);
  const humanContextLabels = MOBILE_HUMAN_CONTEXT_CHIPS.filter((c) =>
    params.humanContextIds.includes(c.id),
  ).map((c) => c.label);
  const doctorRecommended =
    params.severity === 'strong' ||
    params.zoneId === 'chest_lungs' ||
    params.duration === '1+ Week';
  const priorityLevel: MobilePriority =
    params.severity === 'strong' || params.zoneId === 'chest_lungs'
      ? 'High'
      : params.severity === 'moderate' || params.duration !== 'Today'
        ? 'Medium'
        : 'Mild';
  const markText = [
    params.pinCount > 0 ? `${params.pinCount} spot` : null,
    params.strokeCount > 0 ? `${params.strokeCount} drawn` : null,
  ]
    .filter(Boolean)
    .join(' + ');
  const triggerText = params.trigger || zoneSpec.triggers[0];
  const patientOwnNote = params.patientOwnNote?.trim() || undefined;
  const contextText =
    humanContextLabels.length > 0 ? ` • ${humanContextLabels.join('; ')}` : '';
  const noteText = patientOwnNote ? ` • Note: "${patientOwnNote}"` : '';

  return {
    id: `mpl-${Date.now()}-${lineNumber}`,
    lineNumber,
    zoneId: params.zoneId,
    zoneLabel: zoneSpec.label,
    tissueLabel,
    triggerLabel: triggerText,
    sensationLabels,
    humanContextLabels,
    patientOwnNote,
    priorityLevel,
    recommendedSpecialty: zoneSpec.recommendedSpecialty,
    severity: params.severity,
    duration: params.duration,
    doctorRecommended,
    matchedSymptomId: zoneSpec.matchedSymptomId,
    lineSummary: `#${lineNumber} ${zoneSpec.label}${markText ? ` (${markText})` : ''} • ${tissueLabel} • Worst: ${triggerText} • ${sensationLabels.join(', ') || 'General ache'} • ${params.severity.toUpperCase()} (${params.duration})${contextText}${noteText}`,
    discussionNote: doctorRecommended ? zoneSpec.redFlagNote : zoneSpec.selfCareTip,
  };
}

export function groupMobileLinesByPriority(lines: MobileProblemLine[]) {
  return {
    high: lines.filter((l) => l.priorityLevel === 'High'),
    medium: lines.filter((l) => l.priorityLevel === 'Medium'),
    mild: lines.filter((l) => l.priorityLevel === 'Mild'),
    specialties: Array.from(new Set(lines.map((l) => l.recommendedSpecialty))),
  };
}

export function buildMobileCommunicationReport(
  rawLines: MobileProblemLine[],
): MobileCommunicationReport {
  const lines = rawLines.map((l, idx) => ({
    ...l,
    lineNumber: idx + 1,
    lineSummary: l.lineSummary.replace(/^#\d+\s+/, `#${idx + 1} `),
  }));
  return {
    lines,
    patientNotice: MOBILE_COMMUNICATION_NOTICE,
    doctorRecommended: lines.some((l) => l.doctorRecommended),
    combinedSummary: lines.map((l) => l.lineSummary).join(' | '),
    matchedSymptomIds: Array.from(new Set(lines.map((l) => l.matchedSymptomId))),
  };
}

export interface MobileAssessmentReport {
  zoneLabel: string;
  tissueLabel: string;
  triggerLabel: string;
  sensationLabels: string[];
  severity: 'mild' | 'moderate' | 'strong';
  duration: 'Today' | '2-3 Days' | '1+ Week';
  doctorRecommended: boolean;
  summary: string;
  guidance: string;
}

export function buildMobileAssessmentReport(params: {
  zoneId: BodyZoneId;
  tissueLayer: TissueLayerId;
  trigger: string;
  sensationIds: string[];
  severity: 'mild' | 'moderate' | 'strong';
  duration: 'Today' | '2-3 Days' | '1+ Week';
  pinCount: number;
  strokeCount: number;
}): MobileAssessmentReport {
  const line = buildMobileProblemLine({ ...params, humanContextIds: [] }, 1);
  return {
    zoneLabel: line.zoneLabel,
    tissueLabel: line.tissueLabel,
    triggerLabel: line.triggerLabel,
    sensationLabels: line.sensationLabels,
    severity: line.severity,
    duration: line.duration,
    doctorRecommended: line.doctorRecommended,
    summary: line.lineSummary.replace(/^#1\s+/, ''),
    guidance: line.discussionNote,
  };
}
