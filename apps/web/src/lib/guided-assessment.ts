import type {
  BodyZoneId,
  PainTypeId,
  ProblemLineSnapshot,
  ProblemPriority,
} from './care-loop';

export const PATIENT_COMMUNICATION_NOTICE =
  'My Health organizes each concern clearly for better communication with your Doctor. We never diagnose or give medical conclusions — only your qualified Doctor decides the root cause and treatment.';

export const DOCTOR_SPECIALTY_OPTIONS: string[] = [
  'General Physician',
  'Gastroenterologist',
  'Orthopedic / Spine',
  'Neurologist',
  'Cardiologist',
  'Pulmonologist',
  'ENT Specialist',
  'Dermatologist',
  'Physiotherapist',
  'Psychologist',
  'Vascular Specialist',
];

const PAIN_TYPE_LABELS: Record<PainTypeId, string> = {
  sharp: 'Sharp / Stab',
  throbbing: 'Dull / Throb',
  burning: 'Burning / Acid',
  cramp: 'Tight / Cramp',
  tingling: 'Tingling / Numb',
  swelling: 'Swelling / Lump',
  rash: 'Itch / Rash',
  dizzy: 'Breath / Dizzy',
};

export type TissueLayerId = 'skin' | 'muscle' | 'bone_joint' | 'internal';

export interface TissueLayerOption {
  id: TissueLayerId;
  label: string;
  shortHint: string;
}

export const TISSUE_LAYER_OPTIONS: TissueLayerOption[] = [
  { id: 'skin', label: 'Skin / Surface', shortHint: 'Itch, rash, warm, bruise' },
  { id: 'muscle', label: 'Muscle / Soft Tissue', shortHint: 'Stiff, sore, pulled, cramp' },
  { id: 'bone_joint', label: 'Bone / Joint / Spine', shortHint: 'Deep joint, spine, sharp bend' },
  { id: 'internal', label: 'Deep / Internal', shortHint: 'Inside ache, acid, breath' },
];

export interface ZoneFocusOption {
  id: string;
  label: string;
  shortHint: string;
}

export interface HumanContextOption {
  id: string;
  label: string;
}

export const HUMAN_CONTEXT_OPTIONS: HumanContextOption[] = [
  { id: 'eased_rest', label: 'Rest or warmth eases it' },
  { id: 'eased_stretch', label: 'Gentle walking or stretching eases it' },
  { id: 'after_strain', label: 'Started after work, lifting, or sitting long' },
  { id: 'after_food_med', label: 'Noticed after a meal or medicine' },
  { id: 'disturbs_sleep', label: 'Wakes me up or disturbs sleep' },
  { id: 'nothing_eases', label: 'Nothing eases it yet' },
];

export interface ZoneTriggerOption {
  id: string;
  label: string;
  redFlag?: boolean;
}

export interface ZoneInterviewConfig {
  zoneId: BodyZoneId;
  zoneLabel: string;
  recommendedSpecialty: string;
  focusQuestion: string;
  focusOptions: ZoneFocusOption[];
  triggerQuestion: string;
  triggerOptions: ZoneTriggerOption[];
  relevantPainTypeIds: PainTypeId[];
  matchedSymptomId: string;
}

export const ZONE_INTERVIEW_CONFIG: Record<BodyZoneId, ZoneInterviewConfig> = {
  back_spine: {
    zoneId: 'back_spine',
    zoneLabel: 'Back & Spine',
    recommendedSpecialty: 'Orthopedics / Physiotherapy',
    focusQuestion: 'Where in your back does this discomfort sit?',
    focusOptions: [
      { id: 'muscle_stiff', label: 'Back Muscle / Stiffness', shortHint: 'Tight, pulled, tired back muscles' },
      { id: 'spine_bone', label: 'Spine / Disc / Tailbone', shortHint: 'Deep center spine or stiffness bending' },
      { id: 'nerve_radiating', label: 'Nerve Pull Toward Leg', shortHint: 'Shooting, tingling, or numbness downward' },
      { id: 'kidney_flank', label: 'Side Flank / Ribs Area', shortHint: 'One-sided deep ache near waist/ribs' },
      { id: 'skin_surface', label: 'Outer Skin / Rash Only', shortHint: 'Itch, heat, or surface irritation' },
    ],
    triggerQuestion: 'When does your back hurt most?',
    triggerOptions: [
      { id: 'while_sitting', label: 'While Sitting' },
      { id: 'while_standing', label: 'While Standing' },
      { id: 'when_moving', label: 'When Bending / Moving' },
      { id: 'lying_wakeup', label: 'Lying Down / Waking Up' },
      { id: 'constant_numb', label: 'Constant + Leg Numbness', redFlag: true },
    ],
    relevantPainTypeIds: ['cramp', 'sharp', 'throbbing', 'tingling', 'swelling'],
    matchedSymptomId: 'back_joint_pain',
  },
  abdomen: {
    zoneId: 'abdomen',
    zoneLabel: 'Stomach & Core',
    recommendedSpecialty: 'Gastroenterology / General Physician',
    focusQuestion: 'Where in your stomach or digestion do you feel this most?',
    focusOptions: [
      { id: 'upper_acid', label: 'Upper Stomach / Acid Reflux', shortHint: 'Heartburn, acidity, sourness, upper fullness' },
      { id: 'lower_cramp', label: 'Lower Belly / Cramp or Gas', shortHint: 'Bloating, bowel cramp, or toilet changes' },
      { id: 'side_flank', label: 'Right or Left Belly Side', shortHint: 'Focused tenderness on one side' },
      { id: 'nausea_appetite', label: 'Nausea / Appetite Drop', shortHint: 'Queasy stomach, vomiting, loss of appetite' },
      { id: 'skin_surface', label: 'Outer Belly Skin Only', shortHint: 'Surface itch, rash, or warm skin patch' },
    ],
    triggerQuestion: 'When does stomach discomfort happen?',
    triggerOptions: [
      { id: 'after_meals', label: 'After Eating Meals' },
      { id: 'empty_stomach', label: 'On Empty Stomach / Morning' },
      { id: 'lying_night', label: 'At Night / While Sleeping' },
      { id: 'when_pressing', label: 'Hurts When Pressing Area' },
      { id: 'with_weight_nausea', label: 'With Nausea or Weight Loss', redFlag: true },
    ],
    relevantPainTypeIds: ['burning', 'cramp', 'sharp', 'throbbing', 'swelling'],
    matchedSymptomId: 'stomach_pain',
  },
  chest: {
    zoneId: 'chest',
    zoneLabel: 'Chest & Lungs',
    recommendedSpecialty: 'Cardiology / Pulmonology',
    focusQuestion: 'What kind of chest feeling are you noticing?',
    focusOptions: [
      { id: 'pressure_tight', label: 'Chest Tightness / Heavy Pressure', shortHint: 'Squeezing, heaviness, or fullness' },
      { id: 'breathing_cough', label: 'Breathing / Lungs / Cough', shortHint: 'Short breath, wheeze, or chest cough' },
      { id: 'heartbeat_flutter', label: 'Heartbeat Fast / Racing', shortHint: 'Skipped beats or fluttering pulse' },
      { id: 'burning_behind_chest', label: 'Burning Behind Breastbone', shortHint: 'Warm acid rising after meals or lying down' },
      { id: 'rib_surface', label: 'Outer Rib / Tender Spot to Touch', shortHint: 'Localized soreness only when pressed' },
    ],
    triggerQuestion: 'When do you notice chest discomfort?',
    triggerOptions: [
      { id: 'breathing_deep', label: 'When Taking Deep Breath', redFlag: true },
      { id: 'walking_stairs', label: 'Walking / Exertion', redFlag: true },
      { id: 'after_eating', label: 'After Spicy / Heavy Meal' },
      { id: 'while_coughing', label: 'While Coughing' },
      { id: 'at_rest', label: 'Even While Resting Calmly', redFlag: true },
    ],
    relevantPainTypeIds: ['cramp', 'burning', 'sharp', 'dizzy'],
    matchedSymptomId: 'chest_tightness',
  },
  head: {
    zoneId: 'head',
    zoneLabel: 'Head & Neck',
    recommendedSpecialty: 'Neurology / ENT / General Physician',
    focusQuestion: 'Which part of your head, eyes, sinus, or throat feels affected?',
    focusOptions: [
      { id: 'forehead_sinus', label: 'Forehead / Eyes / Sinus Pressure', shortHint: 'Heavy front head, eye strain, blocked nose' },
      { id: 'one_side_temple', label: 'One Side / Temple Throbbing', shortHint: 'Pulsing headache, light or sound sensitivity' },
      { id: 'dizzy_balance', label: 'Dizziness / Foggy / Spinning', shortHint: 'Balance issues, lightheaded, unfocused' },
      { id: 'ear_jaw_throat', label: 'Ear / Jaw / Throat Area', shortHint: 'Ear ache, jaw click, swallowing soreness' },
      { id: 'back_head_neck', label: 'Back of Head / Neck Stiffness', shortHint: 'Tension rising up from the neck or pillow' },
    ],
    triggerQuestion: 'When does this head or neck issue spike?',
    triggerOptions: [
      { id: 'screen_stress', label: 'Screen Time / Stress / Eyes' },
      { id: 'waking_up', label: 'Right After Waking Up' },
      { id: 'turning_neck', label: 'When Turning Neck' },
      { id: 'light_sound', label: 'With Bright Light / Nausea' },
      { id: 'sudden_dizzy', label: 'Sudden Severe / Dizzy', redFlag: true },
    ],
    relevantPainTypeIds: ['throbbing', 'sharp', 'dizzy', 'tingling', 'rash'],
    matchedSymptomId: 'headache',
  },
  arms: {
    zoneId: 'arms',
    zoneLabel: 'Shoulders & Arms',
    recommendedSpecialty: 'Orthopedics / Physiotherapy',
    focusQuestion: 'Which part of your shoulder, arm, or hand is bothered?',
    focusOptions: [
      { id: 'joint_shoulder_elbow', label: 'Shoulder, Elbow, or Wrist Joint', shortHint: 'Stiff bending, lifting, or rotating joint' },
      { id: 'arm_muscle', label: 'Forearm or Upper Arm Soreness', shortHint: 'Tired, pulled, or cramping arm' },
      { id: 'nerve_fingers', label: 'Tingling / Numb Into Fingers', shortHint: 'Pins and needles or weak grip' },
      { id: 'swelling_bruise', label: 'Visible Swelling, Lump, or Rash', shortHint: 'Raised puffiness, warm skin, or bump' },
    ],
    triggerQuestion: 'When does your arm or shoulder bother you?',
    triggerOptions: [
      { id: 'lifting_moving', label: 'Lifting or Reaching' },
      { id: 'at_desk_typing', label: 'Typing / Desk Work' },
      { id: 'at_night_side', label: 'Sleeping on That Side' },
      { id: 'swelling_visible', label: 'Visible Swelling or Bruise' },
      { id: 'tingling_fingers', label: 'Tingling Into Fingers', redFlag: true },
    ],
    relevantPainTypeIds: ['sharp', 'throbbing', 'tingling', 'swelling', 'rash'],
    matchedSymptomId: 'back_joint_pain',
  },
  legs: {
    zoneId: 'legs',
    zoneLabel: 'Hips & Legs',
    recommendedSpecialty: 'Orthopedics / Vascular Medicine',
    focusQuestion: 'Where in your hip, knee, calf, or foot do you feel this?',
    focusOptions: [
      { id: 'joint_knee_hip', label: 'Hip, Knee, or Ankle Joint', shortHint: 'Weight-bearing pain, stiff bending, stairs' },
      { id: 'calf_cramp', label: 'Thigh or Calf Cramp / Pull', shortHint: 'Tight knot, night cramp, or walking ache' },
      { id: 'swollen_warm_vein', label: 'Swollen, Warm, or Puffy Calf/Foot', shortHint: 'One-sided swelling, heavy legs, visible veins' },
      { id: 'nerve_foot', label: 'Tingling / Burning in Foot or Toes', shortHint: 'Numb sole, pins and needles, heel sting' },
    ],
    triggerQuestion: 'When does your leg, knee, or foot hurt?',
    triggerOptions: [
      { id: 'walking_stairs', label: 'Walking or Stairs' },
      { id: 'standing_long', label: 'Standing Long Hours' },
      { id: 'getting_up', label: 'Getting Up From Chair' },
      { id: 'night_cramps', label: 'Night Cramps in Bed' },
      { id: 'one_calf_swollen', label: 'One Leg Swollen / Warm', redFlag: true },
    ],
    relevantPainTypeIds: ['cramp', 'sharp', 'throbbing', 'swelling', 'tingling'],
    matchedSymptomId: 'back_joint_pain',
  },
  skin_general: {
    zoneId: 'skin_general',
    zoneLabel: 'Skin & General Body',
    recommendedSpecialty: 'Dermatology / Internal Medicine',
    focusQuestion: 'What skin or full-body sign are you noticing?',
    focusOptions: [
      { id: 'rash_hives', label: 'Rash, Redness, or Hives', shortHint: 'Spreading bumps, redness, or warm patch' },
      { id: 'dry_itch_peel', label: 'Dryness, Scaling, or Persistent Itch', shortHint: 'Flaky, itchy, or cracked skin spot' },
      { id: 'swelling_lump', label: 'New Lump, Cyst, or Puffiness', shortHint: 'Raised under-skin swelling or firm bump' },
      { id: 'fever_fatigue', label: 'Feverishness, Chills, or Body Drain', shortHint: 'Weakness, sweating, or low energy all over' },
    ],
    triggerQuestion: 'What started or worsens this skin issue?',
    triggerOptions: [
      { id: 'new_food', label: 'After Specific Food' },
      { id: 'new_medicine', label: 'After Taking Medicine', redFlag: true },
      { id: 'sun_heat', label: 'Heat / Sweat / Outdoors' },
      { id: 'itching_dry', label: 'Dryness / Surface Itch' },
      { id: 'spreading_swelling', label: 'Spreading Fast / Swelling', redFlag: true },
    ],
    relevantPainTypeIds: ['rash', 'swelling', 'burning', 'tingling'],
    matchedSymptomId: 'skin_change',
  },
};

export interface GuidedAssessmentInput {
  zoneId: BodyZoneId;
  focusId?: string;
  layerId?: TissueLayerId;
  triggerId: string;
  painTypeIds: PainTypeId[];
  severity: 'Mild' | 'Moderate' | 'Strong';
  duration: 'Today' | '2-3 Days' | '1+ Week';
  hasSwellingDrawn?: boolean;
  humanContextIds?: string[];
  patientOwnNote?: string;
  markCount?: number;
}

export interface GuidedAssessmentReport {
  zoneId: BodyZoneId;
  zoneLabel: string;
  layerLabel: string;
  triggerLabel: string;
  sensationLabels: string[];
  severity: 'Mild' | 'Moderate' | 'Strong';
  duration: 'Today' | '2-3 Days' | '1+ Week';
  triageLevel: 'self_care' | 'early_check' | 'visit_doctor_now';
  triageHeadline: string;
  patientNotice: string;
  doctorOptional: boolean;
  summaryLine: string;
  careSteps: string[];
  matchedSymptomId: string;
}

export interface ProblemReportLine extends ProblemLineSnapshot {
  markCount: number;
  matchedSymptomId: string;
  isSensitiveOrHigh: boolean;
  isOngoing: boolean;
}

export interface StructuredCommunicationReport {
  lines: ProblemReportLine[];
  patientNotice: string;
  communicationStatus: 'ready_to_log' | 'ongoing_to_discuss' | 'sensitive_or_high_discomfort';
  communicationHeadline: string;
  doctorOptional: boolean;
  combinedSummary: string;
  matchedSymptomIds: string[];
  highestSeverity: 'Mild' | 'Moderate' | 'Strong';
  longestDuration: 'Today' | '2-3 Days' | '1+ Week';
  discussionPoints: string[];
}

export interface DoctorAnonymizedReference {
  id: string;
  title: string;
  patternNote: string;
  rootCauseFocus: string;
}

function getZoneDiscussionNotes(zoneId: BodyZoneId): string[] {
  if (zoneId === 'back_spine') {
    return [
      'Share whether gentle walking eases stiffness or if discomfort reaches your legs.',
      'Note your sitting posture, bed support, or any heavy lifting right before this started.',
    ];
  }
  if (zoneId === 'abdomen') {
    return [
      'Mention meal timing (empty stomach vs after food) and any food/medicine allergies.',
      'Your Doctor will check digestion, acid, or deeper abdominal causes from your timeline.',
    ];
  }
  if (zoneId === 'chest') {
    return [
      'Because this involves the chest area, sharing it with a qualified Doctor promptly is important.',
      'Share whether deep breaths, stairs, meals, or resting change what you feel.',
    ];
  }
  if (zoneId === 'head') {
    return [
      'Share sleep quality, screen hours, vision strain, sinus pressure, and light/sound sensitivity.',
      'Your Doctor can review neurological, ENT, sinus, or hydration triggers clearly.',
    ];
  }
  return [
    'Keep each separate symptom noted with its exact timing and anything that brings gentle relief.',
    'Share past medical tests and medicines when booking so your Doctor has full context.',
  ];
}

export function buildProblemReportLine(
  input: GuidedAssessmentInput,
  lineNumber = 1,
): ProblemReportLine {
  const zoneCfg =
    ZONE_INTERVIEW_CONFIG[input.zoneId] ?? ZONE_INTERVIEW_CONFIG.back_spine;
  const focusMeta = input.focusId
    ? zoneCfg.focusOptions.find((f) => f.id === input.focusId)
    : undefined;
  const legacyLayerMeta = input.layerId
    ? TISSUE_LAYER_OPTIONS.find((l) => l.id === input.layerId)
    : undefined;
  const layerLabel =
    focusMeta?.label ??
    legacyLayerMeta?.label ??
    zoneCfg.focusOptions[0]?.label ??
    'Localized Concern';

  const triggerMeta =
    zoneCfg.triggerOptions.find((t) => t.id === input.triggerId) ??
    zoneCfg.triggerOptions[0];
  const sensationLabels = input.painTypeIds.map(
    (id) => PAIN_TYPE_LABELS[id] ?? id,
  );
  if (sensationLabels.length === 0) {
    sensationLabels.push('Localized Discomfort');
  }
  const humanContextLabels = (input.humanContextIds ?? [])
    .map((id) => HUMAN_CONTEXT_OPTIONS.find((opt) => opt.id === id)?.label)
    .filter((label): label is string => Boolean(label));

  const patientOwnNote = input.patientOwnNote?.trim() || undefined;
  const swellingTag = input.hasSwellingDrawn ? ' • Swelling Drawn' : '';
  const contextTag =
    humanContextLabels.length > 0 ? ` • ${humanContextLabels.join('; ')}` : '';
  const noteTag = patientOwnNote ? ` • Note: "${patientOwnNote}"` : '';
  const lineSummary = `#${lineNumber} ${zoneCfg.zoneLabel} (${layerLabel}) • ${triggerMeta.label} • ${sensationLabels.join(', ')} • ${input.severity} • ${input.duration}${swellingTag}${contextTag}${noteTag}`;

  const isSensitiveOrHigh =
    Boolean(triggerMeta?.redFlag) ||
    input.severity === 'Strong' ||
    input.zoneId === 'chest';
  const isOngoing =
    input.duration === '1+ Week' ||
    (input.duration === '2-3 Days' && Boolean(input.hasSwellingDrawn));

  let priorityLevel: ProblemPriority = 'Mild';
  if (isSensitiveOrHigh) {
    priorityLevel = 'High';
  } else if (
    input.severity === 'Moderate' ||
    input.duration === '2-3 Days' ||
    input.duration === '1+ Week'
  ) {
    priorityLevel = 'Medium';
  }

  return {
    id: `line-${Date.now()}-${lineNumber}`,
    lineNumber,
    zoneId: zoneCfg.zoneId,
    zoneLabel: zoneCfg.zoneLabel,
    layerLabel,
    triggerLabel: triggerMeta.label,
    sensationLabels,
    severity: input.severity,
    duration: input.duration,
    humanContextLabels,
    patientOwnNote,
    priorityLevel,
    recommendedSpecialty: zoneCfg.recommendedSpecialty,
    hasSwellingDrawn: Boolean(input.hasSwellingDrawn),
    markCount: input.markCount ?? 1,
    matchedSymptomId: zoneCfg.matchedSymptomId,
    lineSummary,
    isSensitiveOrHigh,
    isOngoing,
  };
}

export function groupProblemLinesByPriority<T extends ProblemLineSnapshot>(
  lines: T[],
): {
  high: T[];
  medium: T[];
  mild: T[];
  specialties: string[];
} {
  return {
    high: lines.filter((l) => l.priorityLevel === 'High'),
    medium: lines.filter((l) => l.priorityLevel === 'Medium'),
    mild: lines.filter((l) => l.priorityLevel === 'Mild'),
    specialties: Array.from(new Set(lines.map((l) => l.recommendedSpecialty))),
  };
}

export function buildStructuredCommunicationReport(
  rawLines: ProblemReportLine[],
): StructuredCommunicationReport {
  const lines = rawLines.map((line, index) => {
    const lineNumber = index + 1;
    const swellingTag = line.hasSwellingDrawn ? ' • Swelling Drawn' : '';
    const contextTag =
      line.humanContextLabels.length > 0
        ? ` • ${line.humanContextLabels.join('; ')}`
        : '';
    const noteTag = line.patientOwnNote ? ` • Note: "${line.patientOwnNote}"` : '';
    return {
      ...line,
      lineNumber,
      lineSummary: `#${lineNumber} ${line.zoneLabel} (${line.layerLabel}) • ${line.triggerLabel} • ${line.sensationLabels.join(', ')} • ${line.severity} • ${line.duration}${swellingTag}${contextTag}${noteTag}`,
    };
  });

  const hasSensitiveOrHigh = lines.some((l) => l.isSensitiveOrHigh);
  const hasOngoing = lines.some((l) => l.isOngoing);

  let communicationStatus: StructuredCommunicationReport['communicationStatus'] =
    'ready_to_log';
  let communicationHeadline =
    'Clear Line-by-Line Symptom Summary Ready (Doctor Optional)';

  if (hasSensitiveOrHigh) {
    communicationStatus = 'sensitive_or_high_discomfort';
    communicationHeadline =
      'High-Priority or Sensitive Concern Noted — Consider Prompt Doctor Consultation';
  } else if (hasOngoing) {
    communicationStatus = 'ongoing_to_discuss';
    communicationHeadline =
      'Ongoing Symptom Pattern — Worth Discussing With the Right Specialist';
  }

  const highestSeverity: 'Mild' | 'Moderate' | 'Strong' = lines.some(
    (l) => l.severity === 'Strong',
  )
    ? 'Strong'
    : lines.some((l) => l.severity === 'Moderate')
      ? 'Moderate'
      : 'Mild';

  const longestDuration: 'Today' | '2-3 Days' | '1+ Week' = lines.some(
    (l) => l.duration === '1+ Week',
  )
    ? '1+ Week'
    : lines.some((l) => l.duration === '2-3 Days')
      ? '2-3 Days'
      : 'Today';

  const matchedSymptomIds = Array.from(
    new Set(lines.map((l) => l.matchedSymptomId)),
  );
  const discussionPoints = Array.from(
    new Set(lines.flatMap((l) => getZoneDiscussionNotes(l.zoneId))),
  ).slice(0, 4);

  return {
    lines,
    patientNotice: PATIENT_COMMUNICATION_NOTICE,
    communicationStatus,
    communicationHeadline,
    doctorOptional: !hasSensitiveOrHigh,
    combinedSummary: lines.map((l) => l.lineSummary).join(' | '),
    matchedSymptomIds,
    highestSeverity,
    longestDuration,
    discussionPoints,
  };
}

export function getDoctorAnonymizedReferences(
  lines: ProblemLineSnapshot[],
): DoctorAnonymizedReference[] {
  const zones = new Set(lines.map((l) => l.zoneId));
  const refs: DoctorAnonymizedReference[] = [];

  if (zones.has('back_spine') && zones.has('abdomen')) {
    refs.push({
      id: 'ref-back-gi',
      title: 'De-Identified Multi-Site Pattern: Back & Abdominal Presentation',
      patternNote:
        'Anonymized cohort records show concurrent mid-back and abdominal reports sometimes trace back to one shared upper-GI, biliary, or posture-related root cause rather than two unrelated issues.',
      rootCauseFocus:
        'Evaluate shared GI/renal vs independent musculoskeletal triggers alongside meal timing and prior meds.',
    });
  }

  if (zones.has('head') && (zones.has('back_spine') || zones.has('arms'))) {
    refs.push({
      id: 'ref-head-cervical',
      title: 'De-Identified Pattern: Head/Neck With Upper-Back or Arm Symptoms',
      patternNote:
        'Anonymized case histories frequently link combined neck, shoulder, or headache lines to a single cervical nerve/posture strain root cause.',
      rootCauseFocus:
        'Assess cervical range, desk posture, and radiation to fingers before treating separately.',
    });
  }

  if (zones.has('chest') && zones.has('abdomen')) {
    refs.push({
      id: 'ref-chest-upper-gi',
      title: 'De-Identified Pattern: Chest & Upper Stomach Discomfort',
      patternNote:
        'Anonymized triage cohorts track overlapping chest and epigastric discomfort closely to rule out cardiopulmonary causes first, then reflux or muscular strain.',
      rootCauseFocus:
        'Prioritize cardiopulmonary evaluation before considering esophageal reflux or chest wall causes.',
    });
  }

  if (refs.length === 0) {
    refs.push({
      id: 'ref-root-cause-general',
      title: 'De-Identified Root-Cause Cross-Check (All Records Linked)',
      patternNote:
        'Reviewing separated symptom lines alongside the patient’s full daily timeline and past medications reduces symptomatic over-prescribing.',
      rootCauseFocus:
        'Correlate all separate lines against the patient’s longitudinal symptom days, allergies, and prior courses.',
    });
  }

  return refs;
}

export function buildGuidedAssessmentReport(
  input: GuidedAssessmentInput,
): GuidedAssessmentReport {
  const singleLine = buildProblemReportLine(input, 1);
  const structured = buildStructuredCommunicationReport([singleLine]);

  let triageLevel: GuidedAssessmentReport['triageLevel'] = 'self_care';
  if (structured.communicationStatus === 'sensitive_or_high_discomfort') {
    triageLevel = 'visit_doctor_now';
  } else if (structured.communicationStatus === 'ongoing_to_discuss') {
    triageLevel = 'early_check';
  }

  return {
    zoneId: singleLine.zoneId,
    zoneLabel: singleLine.zoneLabel,
    layerLabel: singleLine.layerLabel,
    triggerLabel: singleLine.triggerLabel,
    sensationLabels: singleLine.sensationLabels,
    severity: singleLine.severity,
    duration: singleLine.duration,
    triageLevel,
    triageHeadline: structured.communicationHeadline,
    patientNotice: PATIENT_COMMUNICATION_NOTICE,
    doctorOptional: structured.doctorOptional,
    summaryLine: singleLine.lineSummary.replace(/^#1\s+/, ''),
    careSteps: structured.discussionPoints,
    matchedSymptomId: singleLine.matchedSymptomId,
  };
}
