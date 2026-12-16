export type DoctorSpecialtyId =
  | 'all'
  | 'general'
  | 'gastro'
  | 'cardiology'
  | 'ortho'
  | 'neurology'
  | 'ent'
  | 'dermatology'
  | 'pulmonology'
  | 'psychologist'
  | 'pediatrics'
  | 'holistic';

export type AvailabilityStatus = 'available_now' | 'today' | 'tomorrow';

export interface NearbyDoctorListing {
  id: string;
  name: string;
  specialtyId: Exclude<DoctorSpecialtyId, 'all'>;
  specialtyLabel: string;
  clinicName: string;
  cityArea: string;
  distanceKm: number;
  availability: AvailabilityStatus;
  nextSlot: string;
  videoReady: boolean;
  languages: string[];
  isSampleDirectory: true;
}

export const DOCTOR_SPECIALTIES: Array<{
  id: DoctorSpecialtyId;
  label: string;
}> = [
  { id: 'all', label: 'All Doctors' },
  { id: 'general', label: 'Family GP' },
  { id: 'gastro', label: 'Stomach & Gut' },
  { id: 'cardiology', label: 'Heart & Chest' },
  { id: 'ortho', label: 'Bone & Joints' },
  { id: 'neurology', label: 'Neurology & Headache' },
  { id: 'ent', label: 'ENT & Sinus' },
  { id: 'dermatology', label: 'Skin & Allergy' },
  { id: 'pulmonology', label: 'Lungs & Breathing' },
  { id: 'psychologist', label: 'Psychologist' },
  { id: 'pediatrics', label: 'Child Care' },
  { id: 'holistic', label: 'Ayurveda / Holistic' },
];

export const NEARBY_DOCTORS_DIRECTORY: NearbyDoctorListing[] = [
  {
    id: 'doc-nearby-1',
    name: 'Dr. Priya Nair',
    specialtyId: 'general',
    specialtyLabel: 'Family GP & Primary Care',
    clinicName: 'Finlay Care Clinic Central',
    cityArea: 'Central Health District',
    distanceKm: 1.4,
    availability: 'available_now',
    nextSlot: 'Available in 15 mins',
    videoReady: true,
    languages: ['English', 'Hindi', 'Malayalam'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-2',
    name: 'Dr. Omar Al-Mansoor',
    specialtyId: 'gastro',
    specialtyLabel: 'Gastroenterology & Gut',
    clinicName: 'Metro Digestive Centre',
    cityArea: 'Al Noor Medical Plaza',
    distanceKm: 2.8,
    availability: 'available_now',
    nextSlot: 'Available Now (Video / Walk-in)',
    videoReady: true,
    languages: ['English', 'Arabic'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-3',
    name: 'Dr. Lukas Weber',
    specialtyId: 'cardiology',
    specialtyLabel: 'Cardiology & Chest Assessment',
    clinicName: 'Heart & Lung Pavilion',
    cityArea: 'Westpark Medical Hub',
    distanceKm: 4.1,
    availability: 'today',
    nextSlot: 'Today 3:30 PM',
    videoReady: true,
    languages: ['English', 'German'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-4',
    name: 'Dr. Elena Morales',
    specialtyId: 'ortho',
    specialtyLabel: 'Orthopedics & Spine',
    clinicName: 'Active Spine & Joint Clinic',
    cityArea: 'Marina South',
    distanceKm: 5.6,
    availability: 'available_now',
    nextSlot: 'Available in 25 mins',
    videoReady: false,
    languages: ['English', 'Spanish'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-5',
    name: 'Dr. Meera Subramanian',
    specialtyId: 'psychologist',
    specialtyLabel: 'Clinical Psychologist',
    clinicName: 'Calm Mind Counseling Hub',
    cityArea: 'Greenview Terrace',
    distanceKm: 3.2,
    availability: 'today',
    nextSlot: 'Today 5:00 PM (Video)',
    videoReady: true,
    languages: ['English', 'Tamil', 'Hindi'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-6',
    name: 'Dr. Hannah Brooks',
    specialtyId: 'pediatrics',
    specialtyLabel: 'Child & Family Health',
    clinicName: 'Sunrise Family Health Clinic',
    cityArea: 'Northgate Community',
    distanceKm: 7.4,
    availability: 'tomorrow',
    nextSlot: 'Tomorrow 9:30 AM',
    videoReady: true,
    languages: ['English'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-7',
    name: 'Vaidya Arvind Menon',
    specialtyId: 'holistic',
    specialtyLabel: 'Ayurveda & Preventive Nutrition',
    clinicName: 'Prana Holistic Care Centre',
    cityArea: 'Heritage Wellness Lane',
    distanceKm: 4.9,
    availability: 'available_now',
    nextSlot: 'Available Today 2:00 PM',
    videoReady: true,
    languages: ['English', 'Malayalam', 'Hindi'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-8',
    name: 'Dr. Kavitha Rao',
    specialtyId: 'neurology',
    specialtyLabel: 'Neurology & Migraine Care',
    clinicName: 'Apex Brain & Nerve Clinic',
    cityArea: 'Medical Hub Tower B',
    distanceKm: 2.3,
    availability: 'available_now',
    nextSlot: 'Available in 20 mins (Video)',
    videoReady: true,
    languages: ['English', 'Hindi', 'Tamil'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-9',
    name: 'Dr. Tariq Hassan',
    specialtyId: 'ent',
    specialtyLabel: 'ENT, Ear, Nose & Sinus',
    clinicName: 'ClearBreath ENT Associates',
    cityArea: 'Midtown Health Square',
    distanceKm: 3.7,
    availability: 'today',
    nextSlot: 'Today 4:15 PM',
    videoReady: true,
    languages: ['English', 'Arabic'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-10',
    name: 'Dr. Sofia Lind',
    specialtyId: 'dermatology',
    specialtyLabel: 'Dermatology & Skin Allergy',
    clinicName: 'Radiant Skin & Allergy Care',
    cityArea: 'Harbor View Walk',
    distanceKm: 4.4,
    availability: 'available_now',
    nextSlot: 'Available Today 1:45 PM',
    videoReady: true,
    languages: ['English', 'German', 'Spanish'],
    isSampleDirectory: true,
  },
  {
    id: 'doc-nearby-11',
    name: 'Dr. Arjun Verma',
    specialtyId: 'pulmonology',
    specialtyLabel: 'Pulmonology & Respiratory Care',
    clinicName: 'Airway & Lung Institute',
    cityArea: 'Westpark Medical Hub',
    distanceKm: 3.9,
    availability: 'today',
    nextSlot: 'Today 6:00 PM (Video / Clinic)',
    videoReady: true,
    languages: ['English', 'Hindi'],
    isSampleDirectory: true,
  },
];

export function mapRecommendedSpecialtyToId(label: string): DoctorSpecialtyId {
  const lower = label.toLowerCase();
  if (lower.includes('gastro')) return 'gastro';
  if (lower.includes('neuro')) return 'neurology';
  if (lower.includes('ent')) return 'ent';
  if (lower.includes('cardio')) return 'cardiology';
  if (lower.includes('pulmo') || lower.includes('lung')) return 'pulmonology';
  if (lower.includes('ortho') || lower.includes('spine') || lower.includes('physio')) return 'ortho';
  if (lower.includes('derma') || lower.includes('skin')) return 'dermatology';
  if (lower.includes('psych')) return 'psychologist';
  return 'general';
}

export interface DoctorFilterInput {
  query: string;
  specialty: DoctorSpecialtyId;
  availableOnly: boolean;
  videoOnly: boolean;
  maxDistanceKm: number | null;
}

export function filterNearbyDoctors(
  list: NearbyDoctorListing[],
  filters: DoctorFilterInput,
): NearbyDoctorListing[] {
  const q = filters.query.trim().toLowerCase();
  return list
    .filter((doc) => {
      if (filters.specialty !== 'all' && doc.specialtyId !== filters.specialty) {
        return false;
      }
      if (filters.availableOnly && doc.availability !== 'available_now') {
        return false;
      }
      if (filters.videoOnly && !doc.videoReady) {
        return false;
      }
      if (
        filters.maxDistanceKm !== null &&
        doc.distanceKm > filters.maxDistanceKm
      ) {
        return false;
      }
      if (q.length > 0) {
        const hay = `${doc.name} ${doc.specialtyLabel} ${doc.clinicName} ${doc.cityArea} ${doc.languages.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
