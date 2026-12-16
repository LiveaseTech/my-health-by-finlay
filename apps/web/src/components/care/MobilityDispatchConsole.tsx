'use client';

import { useEffect, useState } from 'react';
import {
  Ambulance,
  CheckCircle2,
  MapPin,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  advanceMobilityDispatchStatus,
  loadMobilityDispatches,
  type MobilityDispatchOrder,
  type MobilityDispatchStatus,
} from '@/lib/cross-role-workflows';
import { fetchLocalSyncState, hydrateLocalStorageKey } from '@/lib/local-care-sync';

const NEXT_TRIP_STEP: Partial<
  Record<MobilityDispatchStatus, { next: MobilityDispatchStatus; label: string }>
> = {
  SOS_ALERT: { next: 'EN_ROUTE', label: 'Dispatch Ambulance Now' },
  REQUESTED: { next: 'ASSIGNED', label: 'Assign Vehicle / Escort' },
  ASSIGNED: { next: 'EN_ROUTE', label: 'Mark En Route' },
  EN_ROUTE: { next: 'ARRIVED', label: 'Mark Arrived' },
  ARRIVED: { next: 'COMPLETED', label: 'Complete Trip' },
};

export function MobilityDispatchConsole() {
  const [dispatches, setDispatches] = useState<MobilityDispatchOrder[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setDispatches(loadMobilityDispatches());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.mobilityDispatches)) {
        hydrateLocalStorageKey('finlay_mobility_dispatches_v1', synced.mobilityDispatches);
        setDispatches(synced.mobilityDispatches);
      }
    });
  }, []);

  function handleAdvance(order: MobilityDispatchOrder, nextStatus: MobilityDispatchStatus) {
    const next = advanceMobilityDispatchStatus(
      dispatches,
      order.id,
      nextStatus,
      order.serviceType === 'AMBULANCE' ? 'Ambulance Unit A1' : 'Escort Team B2',
    );
    setDispatches(next);
    setNotice(`${order.patientName} dispatch updated to ${nextStatus}.`);
  }

  const sosAlerts = dispatches.filter(
    (d) => d.priority === 'EMERGENCY_SOS' && d.status !== 'COMPLETED',
  );
  const scheduled = dispatches.filter(
    (d) => !(d.priority === 'EMERGENCY_SOS' && d.status !== 'COMPLETED'),
  );

  return (
    <div className="space-y-4">
      {sosAlerts.length > 0 ? (
        <Card surface="white" padding="lg" className="space-y-3 border-2 border-[#DC2626] bg-[#FFF5F5]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#B8321B]">
              <ShieldAlert className="h-5 w-5 animate-pulse" />
              <h2 className="text-base font-bold">
                Live Silent SOS Emergency Alerts ({sosAlerts.length})
              </h2>
            </div>
            <Badge tone="coral">Priority 1</Badge>
          </div>
          {sosAlerts.map((sos) => {
            const action = NEXT_TRIP_STEP[sos.status];
            return (
              <div
                key={sos.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#FFB8AC] bg-white p-3.5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#B8321B]">
                      {sos.patientName} ({sos.patientId})
                    </span>
                    <Badge tone="coral">{sos.status}</Badge>
                  </div>
                  <p className="text-xs text-brand-body">
                    Pickup: {sos.pickupSummary} → {sos.destinationSummary}
                  </p>
                  <p className="text-[11px] font-semibold text-brand-muted">
                    Emergency Contacts: {sos.emergencyContacts}
                  </p>
                </div>
                {action ? (
                  <Button
                    variant="coral"
                    size="sm"
                    onClick={() => handleAdvance(sos, action.next)}
                  >
                    <Ambulance className="h-4 w-4" />
                    <span>{action.label}</span>
                  </Button>
                ) : null}
              </div>
            );
          })}
        </Card>
      ) : null}

      <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#F5654A]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFEBE8] text-[#F5654A]">
              <Ambulance className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-brand-deep-blue">
                Ambulance, Wheelchair Car &amp; Helpful-Hands Queue
              </h2>
              <p className="text-xs text-brand-muted">
                Tap once to assign a vehicle or care escort and share live ETA with family &amp; doctor.
              </p>
            </div>
          </div>
          <Badge tone="coral">{dispatches.length} Total Jobs</Badge>
        </div>

        {notice ? (
          <div className="flex items-center gap-2 rounded-xl bg-[#E6FAEE] px-3.5 py-2.5 text-xs font-bold text-[#047857]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        ) : null}

        <div className="space-y-3">
          {scheduled.map((trip) => {
            const action = NEXT_TRIP_STEP[trip.status];
            return (
              <div
                key={trip.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-border bg-[#FAFCFF] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-brand-deep-blue">
                      {trip.serviceType.replace('_', ' ')} — {trip.patientName}
                    </span>
                    <Badge tone={trip.status === 'COMPLETED' ? 'green' : 'blue'}>
                      {trip.status}
                    </Badge>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-brand-body">
                    <MapPin className="h-3.5 w-3.5 text-[#F5654A]" />
                    <span>
                      {trip.pickupSummary} → {trip.destinationSummary}
                    </span>
                  </p>
                  {trip.assignedDriver ? (
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-[#047857]">
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Assigned: {trip.assignedDriver}</span>
                    </p>
                  ) : null}
                </div>
                {action ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleAdvance(trip, action.next)}
                  >
                    {action.label}
                  </Button>
                ) : (
                  <Badge tone="green">Trip Completed</Badge>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
