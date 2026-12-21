'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Baby,
  Bone,
  Brain,
  CheckCircle2,
  Clock,
  Ear,
  HeartPulse,
  Leaf,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Stethoscope,
  Utensils,
  Video,
  Wind,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  DOCTOR_SPECIALTIES,
  NEARBY_DOCTORS_DIRECTORY,
  filterNearbyDoctors,
  type DoctorSpecialtyId,
} from '@/lib/nearby-doctors';

const SPECIALTY_ICONS: Record<DoctorSpecialtyId, typeof Stethoscope> = {
  all: Activity,
  general: Stethoscope,
  gastro: Utensils,
  cardiology: HeartPulse,
  ortho: Bone,
  neurology: Brain,
  ent: Ear,
  dermatology: Sparkles,
  pulmonology: Wind,
  psychologist: Brain,
  pediatrics: Baby,
  holistic: Leaf,
};

export function NearbyDoctorsFinder() {
  const [query, setQuery] = useState<string>('');
  const [specialty, setSpecialty] = useState<DoctorSpecialtyId>('all');
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [videoOnly, setVideoOnly] = useState<boolean>(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | null>(null);
  const [gpsNotice, setGpsNotice] = useState<string>('');
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const paramSpec = params.get('specialty') as DoctorSpecialtyId | null;
    if (paramSpec && DOCTOR_SPECIALTIES.some((s) => s.id === paramSpec)) {
      setSpecialty(paramSpec);
    }
  }, []);

  const results = useMemo(
    () =>
      filterNearbyDoctors(NEARBY_DOCTORS_DIRECTORY, {
        query,
        specialty,
        availableOnly,
        videoOnly,
        maxDistanceKm,
      }),
    [query, specialty, availableOnly, videoOnly, maxDistanceKm],
  );

  function handleUseLocation() {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsNotice('Showing sample nearby clinics sorted by distance.');
      return;
    }
    setGpsNotice('Checking location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(2);
        const lng = pos.coords.longitude.toFixed(2);
        setGpsNotice(`Location active (${lat}, ${lng}) — sorted nearest first.`);
      },
      () => {
        setGpsNotice('Location permission off — type area/city or browse nearest.');
      },
      { timeout: 5000 },
    );
  }

  function handleRequestVisit(id: string) {
    setRequestedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  return (
    <section id="nearby-doctors" className="scroll-mt-24">
      <Card
        surface="white"
        padding="lg"
        className="space-y-4 border-t-4 border-t-[#00A8E8]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#00A8E8] text-white shadow-sm">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-brand-deep-blue sm:text-xl">
                  Search Nearby Available Doctors
                </h2>
                <Badge tone="cyan">Preview Directory</Badge>
              </div>
              <p className="text-xs text-brand-muted">
                Tap specialty icons, distance, or availability to connect fast.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleUseLocation}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#00A8E8] bg-[#E8F8FE] px-3.5 py-2 text-xs font-bold text-[#0369A1] transition hover:bg-white"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Use My Location</span>
          </button>
        </div>

        {gpsNotice ? (
          <p className="rounded-brand bg-[#E8F8FE] px-3 py-2 text-xs font-semibold text-[#0369A1]">
            {gpsNotice}
          </p>
        ) : null}

        {/* Search bar + Distance + Availability Toggles */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search area, doctor name, or language (Arabic, Hindi, Tamil...)"
              className="w-full rounded-full border-2 border-brand-border bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-brand-deep-blue outline-none focus:border-[#00A8E8]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAvailableOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-xs font-bold transition ${
                availableOnly
                  ? 'border-[#10B981] bg-[#10B981] text-white'
                  : 'border-brand-border bg-white text-brand-deep-blue'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Available Now</span>
            </button>
            <button
              type="button"
              onClick={() => setVideoOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-xs font-bold transition ${
                videoOnly
                  ? 'border-[#6366F1] bg-[#6366F1] text-white'
                  : 'border-brand-border bg-white text-brand-deep-blue'
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              <span>Video Ready</span>
            </button>
            {([5, 15, null] as const).map((dist) => (
              <button
                key={String(dist)}
                type="button"
                onClick={() => setMaxDistanceKm(dist)}
                className={`rounded-full border-2 px-3 py-2 text-xs font-bold transition ${
                  maxDistanceKm === dist
                    ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                    : 'border-brand-border bg-white text-brand-deep-blue'
                }`}
              >
                {dist ? `<= ${dist} km` : 'Any Distance'}
              </button>
            ))}
          </div>
        </div>

        {/* Pictorial Specialty Tiles */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {DOCTOR_SPECIALTIES.map((spec) => {
            const Icon = SPECIALTY_ICONS[spec.id];
            const active = specialty === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSpecialty(spec.id)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 text-center transition ${
                  active
                    ? 'border-[#0D47A1] bg-[#E8F3FF] shadow-sm'
                    : 'border-brand-border bg-white hover:bg-brand-card-tint'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-[#0D47A1] text-white'
                      : 'bg-[#EEF5FF] text-[#0D47A1]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-bold leading-tight text-brand-deep-blue">
                  {spec.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="rounded-brand border border-dashed border-brand-border bg-brand-card-tint p-5 text-center text-xs text-brand-muted">
            No matching nearby doctors for these filters. Tap &quot;Any Distance&quot; or &quot;All Doctors&quot; to widen your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {results.map((doc) => {
              const Icon = SPECIALTY_ICONS[doc.specialtyId];
              const isRequested = requestedIds.includes(doc.id);
              return (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-brand-border bg-brand-card-tint/60 p-4 transition hover:border-[#00A8E8] hover:bg-white"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0D47A1] text-white">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-brand-deep-blue">
                            {doc.name}
                          </p>
                          <p className="text-[11px] font-semibold text-brand-muted">
                            {doc.specialtyLabel}
                          </p>
                        </div>
                      </div>
                      <Badge
                        tone={
                          doc.availability === 'available_now' ? 'green' : 'amber'
                        }
                      >
                        {doc.distanceKm} km
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                          doc.availability === 'available_now'
                            ? 'bg-[#E6FAEE] text-[#0F7A4D]'
                            : 'bg-[#FFF5D6] text-[#9A5B00]'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        <span>{doc.nextSlot}</span>
                      </span>
                      {doc.videoReady ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 font-bold text-[#4338CA]">
                          <Video className="h-3 w-3" />
                          <span>Video</span>
                        </span>
                      ) : null}
                    </div>

                    <p className="text-[11px] text-brand-muted">
                      {doc.clinicName} • {doc.cityArea}
                    </p>
                    <p className="text-[11px] font-semibold text-brand-body">
                      {doc.languages.join(' • ')}
                    </p>
                  </div>

                  {isRequested ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#E6FAEE] px-3 py-2 text-xs font-bold text-[#0F7A4D]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Visit Request Staged</span>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={() => handleRequestVisit(doc.id)}
                    >
                      Request Visit
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </section>
  );
}
