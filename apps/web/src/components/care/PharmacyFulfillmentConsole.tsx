'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  Pill,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  advancePrescriptionStatus,
  checkPrescriptionAllergyConflicts,
  loadPrescriptions,
  type PrescriptionOrder,
  type PrescriptionStatus,
} from '@/lib/cross-role-workflows';
import {
  loadMedicineAllergies,
  type MedicineAllergyRecord,
} from '@/lib/daily-checkin';
import { fetchLocalSyncState, hydrateLocalStorageKey } from '@/lib/local-care-sync';

const NEXT_STEP_MAP: Partial<
  Record<PrescriptionStatus, { next: PrescriptionStatus; label: string }>
> = {
  PRESCRIBED: { next: 'ALLERGY_VERIFIED', label: 'Verify Allergy & Accept' },
  ALLERGY_VERIFIED: { next: 'PACKING', label: 'Start Packing' },
  PACKING: { next: 'OUT_FOR_DELIVERY', label: 'Dispatch Rider' },
  OUT_FOR_DELIVERY: { next: 'DELIVERED', label: 'Mark Delivered' },
};

export function PharmacyFulfillmentConsole() {
  const [orders, setOrders] = useState<PrescriptionOrder[]>([]);
  const [allergies, setAllergies] = useState<MedicineAllergyRecord[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setOrders(loadPrescriptions());
    setAllergies(loadMedicineAllergies());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.prescriptions)) {
        hydrateLocalStorageKey('finlay_rx_orders_v1', synced.prescriptions);
        setOrders(synced.prescriptions);
      }
      if (Array.isArray(synced.medicineAllergies)) {
        hydrateLocalStorageKey('finlay_medicine_allergies_v1', synced.medicineAllergies);
        setAllergies(synced.medicineAllergies);
      }
    });
  }, []);

  function handleAdvance(order: PrescriptionOrder, nextStatus: PrescriptionStatus) {
    const updated = advancePrescriptionStatus(
      orders,
      order.id,
      nextStatus,
      'Partner Pharmacy',
    );
    setOrders(updated);
    setNotice(`${order.medicineName} (${order.patientId}) moved to ${nextStatus}.`);
  }

  return (
    <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#F59E0B]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF5D6] text-[#D97706]">
            <Pill className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-brand-deep-blue">
              E-Prescriptions, Allergy Shield &amp; Refill Dispatch
            </h2>
            <p className="text-xs text-brand-muted">
              Every Doctor prescription &amp; approved refill arrives here with automatic medicine allergy screening.
            </p>
          </div>
        </div>
        <Badge tone="amber">{orders.length} Orders</Badge>
      </div>

      {notice ? (
        <div className="flex items-center gap-2 rounded-xl bg-[#E6FAEE] px-3.5 py-2.5 text-xs font-bold text-[#047857]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="space-y-3">
        {orders.map((order) => {
          const liveConflict =
            order.allergyConflictWarning ||
            checkPrescriptionAllergyConflicts(order.medicineName, allergies);
          const action = NEXT_STEP_MAP[order.status];

          return (
            <div
              key={order.id}
              className={`space-y-3 rounded-2xl border-2 p-4 ${
                liveConflict
                  ? 'border-[#DC2626] bg-[#FFEBE8]'
                  : 'border-brand-border bg-[#FFFDF7]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-brand-deep-blue">
                      {order.medicineName}
                    </span>
                    <Badge tone={order.status === 'DELIVERED' ? 'green' : 'amber'}>
                      {order.status}
                    </Badge>
                    {order.isRePrescription ? (
                      <Badge tone="indigo">Re-Prescription</Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-brand-body">
                    Patient: {order.patientName} ({order.patientId}) • By {order.doctorName} • {order.courseDays}-day course • Refill due {order.refillDueDate}
                  </p>
                </div>

                {liveConflict ? (
                  <div className="flex items-center gap-1.5 rounded-full bg-[#DC2626] px-3 py-1.5 text-[11px] font-bold text-white">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Allergy Hold — Confirm With Doctor</span>
                  </div>
                ) : action ? (
                  <Button
                    variant={order.status === 'OUT_FOR_DELIVERY' ? 'green' : 'primary'}
                    size="sm"
                    onClick={() => handleAdvance(order, action.next)}
                  >
                    {order.status === 'PACKING' ? (
                      <Truck className="h-3.5 w-3.5" />
                    ) : (
                      <PackageCheck className="h-3.5 w-3.5" />
                    )}
                    <span>{action.label}</span>
                  </Button>
                ) : (
                  <Badge tone="green">Delivered to Patient</Badge>
                )}
              </div>

              {liveConflict ? (
                <div className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#B8321B]">
                  Allergy Conflict Blocked Dispatch: {liveConflict}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#047857]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Allergy Safety Shield Passed — No conflict with recorded medicines.</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
