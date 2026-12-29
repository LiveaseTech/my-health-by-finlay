'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CreditCard,
  Lock,
  Plus,
  Tag,
  ToggleLeft,
  ToggleRight,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type CurrencyCode = 'USD' | 'AED' | 'GBP' | 'INR' | 'EUR' | 'SAR';

interface SaasPlanConfig {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  annualPrice: number;
  enabled: boolean;
  lockedFree?: boolean;
  summary: string;
}

interface VoucherCode {
  id: string;
  code: string;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  appliesTo: string;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

interface RevenueConfigState {
  paymentsEnabled: boolean;
  subscriptionsEnforced: boolean;
  currency: CurrencyCode;
  plans: SaasPlanConfig[];
  vouchers: VoucherCode[];
}

const STORAGE_KEY = 'finlay_platform_admin_saas_config_v1';

const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  USD: '$',
  AED: 'AED ',
  GBP: '£',
  INR: '₹',
  EUR: '€',
  SAR: 'SAR ',
};

const DEFAULT_CONFIG: RevenueConfigState = {
  paymentsEnabled: false,
  subscriptionsEnforced: false,
  currency: 'USD',
  plans: [
    {
      id: 'patient-free',
      name: 'Patient Essential Core',
      audience: 'Patients & Family Carers',
      monthlyPrice: 0,
      annualPrice: 0,
      enabled: true,
      lockedFree: true,
      summary: 'Records, symptoms, reminders, Care Circle essentials, consent & exports. Always free.',
    },
    {
      id: 'patient-plus',
      name: 'Patient Plus (Optional)',
      audience: 'Patients',
      monthlyPrice: 4.99,
      annualPrice: 49,
      enabled: false,
      summary: 'Extra vault storage, extended travel packs & visual trend analytics. Never blocks essential care.',
    },
    {
      id: 'solo-practitioner',
      name: 'Independent Practitioner SaaS',
      audience: 'Solo Doctors & Therapists',
      monthlyPrice: 29,
      annualPrice: 290,
      enabled: false,
      summary: 'Consented charts, e-prescriptions, appointments & patient follow-up tools.',
    },
    {
      id: 'clinic-starter',
      name: 'Clinic / Hospital Starter',
      audience: 'Clinics & Hospitals (up to 5 seats)',
      monthlyPrice: 99,
      annualPrice: 990,
      enabled: false,
      summary: 'Multi-clinician console, assistant follow-up desk, facility schedule & reporting.',
    },
    {
      id: 'pharmacy-saas',
      name: 'Pharmacy Partner SaaS',
      audience: 'Pharmacies',
      monthlyPrice: 49,
      annualPrice: 490,
      enabled: false,
      summary: 'Assigned e-Rx queue, medicine allergy shield, refill tracking & dispatch status.',
    },
    {
      id: 'mobility-saas',
      name: 'Mobility & Helpful Hands SaaS',
      audience: 'Non-Clinical Transport Fleets',
      monthlyPrice: 39,
      annualPrice: 390,
      enabled: false,
      summary: 'Wheelchair car & escort dispatch queue with zero clinical PHI exposure.',
    },
    {
      id: 'wellness-saas',
      name: 'Wellness Provider SaaS',
      audience: 'Allied & Holistic Providers',
      monthlyPrice: 29,
      annualPrice: 290,
      enabled: false,
      summary: 'Referral-scoped wellness sessions, progress notes & red-flag escalation.',
    },
  ],
  vouchers: [
    {
      id: 'v-launch',
      code: 'LAUNCH100',
      discountType: 'PERCENT',
      discountValue: 100,
      appliesTo: 'All Partner Plans',
      maxUses: 500,
      usedCount: 0,
      expiresAt: '2027-06-30',
      active: true,
    },
    {
      id: 'v-clinic25',
      code: 'CLINIC25',
      discountType: 'PERCENT',
      discountValue: 25,
      appliesTo: 'Clinic / Hospital Starter',
      maxUses: 100,
      usedCount: 0,
      expiresAt: '2027-12-31',
      active: false,
    },
  ],
};

export function SaasRevenueAdminPanel() {
  const [config, setConfig] = useState<RevenueConfigState>(DEFAULT_CONFIG);
  const [notice, setNotice] = useState<string | null>(null);

  // New voucher form state
  const [voucherCode, setVoucherCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENT' | 'FIXED'>('PERCENT');
  const [discountValue, setDiscountValue] = useState('20');
  const [appliesTo, setAppliesTo] = useState('All Partner Plans');
  const [maxUses, setMaxUses] = useState('100');
  const [expiresAt, setExpiresAt] = useState('2027-12-31');

  // Illustrative forecast sliders
  const [simClinics, setSimClinics] = useState(10);
  const [simDoctors, setSimDoctors] = useState(25);
  const [simPharmacies, setSimPharmacies] = useState(15);
  const [simMobility, setSimMobility] = useState(8);
  const [simDiscountPct, setSimDiscountPct] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RevenueConfigState;
        if (parsed && Array.isArray(parsed.plans) && Array.isArray(parsed.vouchers)) {
          setConfig(parsed);
        }
      }
    } catch {
      // keep defaults
    }
  }, []);

  const persist = (next: RevenueConfigState, msg: string) => {
    setConfig(next);
    setNotice(msg);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage optional
    }
  };

  const symbol = CURRENCY_SYMBOL[config.currency];

  const updatePlan = (planId: string, patch: Partial<SaasPlanConfig>) => {
    const nextPlans = config.plans.map((p) => {
      if (p.id !== planId) return p;
      if (p.lockedFree) return { ...p, monthlyPrice: 0, annualPrice: 0, enabled: true };
      return { ...p, ...patch };
    });
    persist({ ...config, plans: nextPlans }, 'Plan configuration updated (demo local config).');
  };

  const handleAddVoucher = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = voucherCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const numericValue = Number(discountValue);
    if (!cleanCode || Number.isNaN(numericValue) || numericValue <= 0) {
      setNotice('Enter a valid voucher code and positive discount value.');
      return;
    }
    if (discountType === 'PERCENT' && numericValue > 100) {
      setNotice('Percentage discount cannot exceed 100%.');
      return;
    }
    const created: VoucherCode = {
      id: `v-${Date.now()}`,
      code: cleanCode,
      discountType,
      discountValue: numericValue,
      appliesTo,
      maxUses: Math.max(1, Number(maxUses) || 1),
      usedCount: 0,
      expiresAt,
      active: true,
    };
    persist(
      { ...config, vouchers: [created, ...config.vouchers] },
      `Issued voucher ${cleanCode} (demo local config).`,
    );
    setVoucherCode('');
  };

  const toggleVoucher = (id: string) => {
    const nextVouchers = config.vouchers.map((v) =>
      v.id === id ? { ...v, active: !v.active } : v,
    );
    persist({ ...config, vouchers: nextVouchers }, 'Voucher status updated.');
  };

  const deleteVoucher = (id: string) => {
    const nextVouchers = config.vouchers.filter((v) => v.id !== id);
    persist({ ...config, vouchers: nextVouchers }, 'Voucher removed.');
  };

  const illustrativeMrr = useMemo(() => {
    const clinicPrice = config.plans.find((p) => p.id === 'clinic-starter')?.monthlyPrice ?? 0;
    const doctorPrice = config.plans.find((p) => p.id === 'solo-practitioner')?.monthlyPrice ?? 0;
    const pharmacyPrice = config.plans.find((p) => p.id === 'pharmacy-saas')?.monthlyPrice ?? 0;
    const mobilityPrice = config.plans.find((p) => p.id === 'mobility-saas')?.monthlyPrice ?? 0;
    const gross =
      simClinics * clinicPrice +
      simDoctors * doctorPrice +
      simPharmacies * pharmacyPrice +
      simMobility * mobilityPrice;
    return gross * (1 - simDiscountPct / 100);
  }, [config.plans, simClinics, simDoctors, simPharmacies, simMobility, simDiscountPct]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Honest Banner */}
      <Card surface="light-blue" padding="md" className="border-2 border-[#C9DDF7]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-[#073B8C]" />
            <div>
              <h2 className="text-sm font-bold text-brand-deep-blue">
                SaaS Revenue, Subscription Plans, Vouchers &amp; Discounts
              </h2>
              <p className="text-xs text-brand-body">
                Platform Admin configuration console. Changes save locally in this preview — live payment collection remains gated until gateway &amp; server ledger approval.
              </p>
            </div>
          </div>
          <Badge tone={config.paymentsEnabled ? 'amber' : 'green'}>
            {config.paymentsEnabled ? 'Payments Config: ON (Preview)' : 'Payments: OFF ($0 Charged)'}
          </Badge>
        </div>
        {notice ? (
          <p className="mt-2 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#047857]">
            {notice}
          </p>
        ) : null}
      </Card>

      {/* Global Billing Toggles */}
      <Card surface="white" padding="md" className="space-y-4 border-t-4 border-t-[#073B8C]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-brand-deep-blue">
            Global Payment &amp; Subscription Controls
          </h3>
          <label className="flex items-center gap-2 text-xs font-semibold text-brand-deep-blue">
            <span>Display Currency</span>
            <select
              value={config.currency}
              onChange={(e) =>
                persist(
                  { ...config, currency: e.target.value as CurrencyCode },
                  `Display currency set to ${e.target.value}.`,
                )
              }
              className="rounded-xl border border-brand-border bg-white px-2.5 py-1.5 text-xs font-bold"
            >
              {(['USD', 'AED', 'GBP', 'INR', 'EUR', 'SAR'] as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <button
            type="button"
            onClick={() =>
              persist(
                { ...config, paymentsEnabled: !config.paymentsEnabled },
                `Payment collection toggle set to ${!config.paymentsEnabled ? 'ON (preview)' : 'OFF'}.`,
              )
            }
            className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition ${
              config.paymentsEnabled
                ? 'border-[#F59E0B] bg-[#FFFBEB]'
                : 'border-brand-border bg-[#F8FBFF]'
            }`}
          >
            <div>
              <p className="text-xs font-bold text-brand-deep-blue">Payment Collection</p>
              <p className="text-[11px] text-brand-muted">
                {config.paymentsEnabled ? 'Enabled (Config Preview)' : 'Disabled — $0 live'}
              </p>
            </div>
            {config.paymentsEnabled ? (
              <ToggleRight className="h-7 w-7 text-[#D97706]" />
            ) : (
              <ToggleLeft className="h-7 w-7 text-brand-muted" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              persist(
                { ...config, subscriptionsEnforced: !config.subscriptionsEnforced },
                `Subscription enforcement set to ${!config.subscriptionsEnforced ? 'ON (preview)' : 'OFF'}.`,
              )
            }
            className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition ${
              config.subscriptionsEnforced
                ? 'border-[#0284C7] bg-[#F0F9FF]'
                : 'border-brand-border bg-[#F8FBFF]'
            }`}
          >
            <div>
              <p className="text-xs font-bold text-brand-deep-blue">Enforce Subscriptions</p>
              <p className="text-[11px] text-brand-muted">
                {config.subscriptionsEnforced ? 'Enabled (Partner Plans)' : 'Free Launch Mode'}
              </p>
            </div>
            {config.subscriptionsEnforced ? (
              <ToggleRight className="h-7 w-7 text-[#0284C7]" />
            ) : (
              <ToggleLeft className="h-7 w-7 text-brand-muted" />
            )}
          </button>

          <div className="flex items-center justify-between rounded-2xl border-2 border-[#9FEAB8] bg-[#F3FCF6] p-4">
            <div>
              <p className="text-xs font-bold text-[#047857]">Essential Patient Core</p>
              <p className="text-[11px] text-[#065F46]">Permanently Free — Locked</p>
            </div>
            <Lock className="h-5 w-5 text-[#059669]" />
          </div>
        </div>
      </Card>

      {/* Editable SaaS Plans */}
      <Card surface="white" padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-brand-deep-blue">
            Subscription Plans (Enable / Disable &amp; Edit Pricing)
          </h3>
          <Badge tone="blue">{config.plans.filter((p) => p.enabled).length} Enabled</Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {config.plans.map((plan) => (
            <div
              key={plan.id}
              className={`space-y-3 rounded-2xl border-2 p-4 transition ${
                plan.lockedFree
                  ? 'border-[#9FEAB8] bg-[#F3FCF6]'
                  : plan.enabled
                    ? 'border-[#0D47A1] bg-[#F4F8FF]'
                    : 'border-brand-border bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-brand-deep-blue">{plan.name}</p>
                  <p className="text-[11px] text-brand-muted">{plan.audience}</p>
                </div>
                {plan.lockedFree ? (
                  <Badge tone="green">Always Free</Badge>
                ) : (
                  <button
                    type="button"
                    onClick={() => updatePlan(plan.id, { enabled: !plan.enabled })}
                    className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-3 py-1 text-xs font-bold text-brand-deep-blue"
                  >
                    {plan.enabled ? (
                      <>
                        <ToggleRight className="h-4 w-4 text-[#10B981]" /> Enabled
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="h-4 w-4 text-brand-muted" /> Disabled
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="text-xs text-brand-body">{plan.summary}</p>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-[11px] font-semibold text-brand-deep-blue">
                  Monthly ({symbol})
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={plan.lockedFree}
                    value={plan.monthlyPrice}
                    onChange={(e) =>
                      updatePlan(plan.id, { monthlyPrice: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full rounded-xl border border-brand-border bg-white px-2.5 py-1.5 text-xs font-bold disabled:bg-[#E6FAEE]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-brand-deep-blue">
                  Annual ({symbol})
                  <input
                    type="number"
                    min="0"
                    step="1"
                    disabled={plan.lockedFree}
                    value={plan.annualPrice}
                    onChange={(e) =>
                      updatePlan(plan.id, { annualPrice: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full rounded-xl border border-brand-border bg-white px-2.5 py-1.5 text-xs font-bold disabled:bg-[#E6FAEE]"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Vouchers & Discounts */}
      <Card surface="white" padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-brand-deep-blue">
            <Tag className="h-5 w-5 text-[#F59E0B]" />
            <h3 className="text-base font-bold">Vouchers, Promo Codes &amp; Discounts</h3>
          </div>
          <Badge tone="amber">{config.vouchers.filter((v) => v.active).length} Active</Badge>
        </div>

        <form onSubmit={handleAddVoucher} className="grid grid-cols-1 gap-2.5 rounded-2xl border border-brand-border bg-[#F8FBFF] p-3.5 sm:grid-cols-3 lg:grid-cols-7">
          <input
            type="text"
            placeholder="Code (e.g. SAVE30)"
            value={voucherCode}
            onChange={(e) => setVoucherCode(e.target.value)}
            className="rounded-xl border border-brand-border bg-white px-2.5 py-2 text-xs font-bold uppercase"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'PERCENT' | 'FIXED')}
            className="rounded-xl border border-brand-border bg-white px-2.5 py-2 text-xs font-semibold"
          >
            <option value="PERCENT">% Off</option>
            <option value="FIXED">Fixed ({symbol})</option>
          </select>
          <input
            type="number"
            min="1"
            placeholder="Value"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            className="rounded-xl border border-brand-border bg-white px-2.5 py-2 text-xs font-bold"
          />
          <input
            type="number"
            min="1"
            placeholder="Max Uses"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            className="rounded-xl border border-brand-border bg-white px-2.5 py-2 text-xs font-bold"
          />
          <select
            value={appliesTo}
            onChange={(e) => setAppliesTo(e.target.value)}
            className="rounded-xl border border-brand-border bg-white px-2.5 py-2 text-xs font-semibold"
          >
            <option>All Partner Plans</option>
            <option>Clinic / Hospital Starter</option>
            <option>Independent Practitioner SaaS</option>
            <option>Pharmacy Partner SaaS</option>
            <option>Mobility &amp; Helpful Hands SaaS</option>
          </select>
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="rounded-xl border border-brand-border bg-white px-2.5 py-2 text-xs font-semibold"
          />
          <Button type="submit" variant="amber" size="sm">
            <Plus className="h-4 w-4" />
            Issue Voucher
          </Button>
        </form>

        <div className="space-y-2">
          {config.vouchers.map((v) => (
            <div
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#FFF5D6] px-2.5 py-1 font-mono font-bold text-[#92400E]">
                  {v.code}
                </span>
                <span className="font-bold text-brand-deep-blue">
                  {v.discountType === 'PERCENT' ? `${v.discountValue}% off` : `${symbol}${v.discountValue} off`}
                </span>
                <span className="text-brand-muted">· {v.appliesTo} · Exp {v.expiresAt} · {v.usedCount}/{v.maxUses} used</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant={v.active ? 'green' : 'outline'} size="sm" onClick={() => toggleVoucher(v.id)}>
                  {v.active ? 'Active' : 'Paused'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => deleteVoucher(v.id)} aria-label={`Delete ${v.code}`}>
                  <Trash2 className="h-4 w-4 text-[#B8321B]" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Illustrative MRR / ARR Calculator */}
      <Card surface="white" padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-brand-deep-blue">
            <TrendingUp className="h-5 w-5 text-[#10B981]" />
            <h3 className="text-base font-bold">Illustrative SaaS Revenue Estimator</h3>
          </div>
          <Badge tone="cyan">Planning Only — Not Actual Income</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
          <label className="font-semibold text-brand-deep-blue">
            Clinics ({simClinics})
            <input type="range" min="0" max="200" value={simClinics} onChange={(e) => setSimClinics(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="font-semibold text-brand-deep-blue">
            Solo Doctors ({simDoctors})
            <input type="range" min="0" max="500" value={simDoctors} onChange={(e) => setSimDoctors(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="font-semibold text-brand-deep-blue">
            Pharmacies ({simPharmacies})
            <input type="range" min="0" max="200" value={simPharmacies} onChange={(e) => setSimPharmacies(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="font-semibold text-brand-deep-blue">
            Mobility ({simMobility})
            <input type="range" min="0" max="100" value={simMobility} onChange={(e) => setSimMobility(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="font-semibold text-brand-deep-blue">
            Avg Discount ({simDiscountPct}%)
            <input type="range" min="0" max="100" value={simDiscountPct} onChange={(e) => setSimDiscountPct(Number(e.target.value))} className="mt-1 w-full" />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#C9DDF7] bg-[#F2F7FF] p-4">
            <p className="text-xs font-semibold text-brand-muted">Estimated Monthly Recurring Revenue (MRR)</p>
            <p className="mt-1 text-2xl font-bold text-[#073B8C]">
              {symbol}{illustrativeMrr.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="rounded-2xl border border-[#9FEAB8] bg-[#F3FCF6] p-4">
            <p className="text-xs font-semibold text-brand-muted">Estimated Annual Run Rate (ARR)</p>
            <p className="mt-1 text-2xl font-bold text-[#047857]">
              {symbol}{(illustrativeMrr * 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
