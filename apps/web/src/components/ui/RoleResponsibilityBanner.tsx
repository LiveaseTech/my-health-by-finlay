import { CheckCircle2, Lock, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export interface RoleResponsibilityBannerProps {
  roleLabel: string;
  roleBadge: string;
  canView: string;
  canAct: string;
  canSubmitOrConfirm: string;
  blocked: string;
}

export function RoleResponsibilityBanner({
  roleLabel,
  roleBadge,
  canView,
  canAct,
  canSubmitOrConfirm,
  blocked,
}: RoleResponsibilityBannerProps) {
  return (
    <Card
      surface="white"
      padding="md"
      className="border-2 border-[#C9DDF7] bg-gradient-to-r from-[#F4F8FF] via-white to-[#FFF8F6]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#073B8C] text-white">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-brand-deep-blue">
              Isolated Workspace — {roleLabel}
            </p>
            <p className="text-[11px] text-brand-muted">
              You only see the data and actions permitted for this role.
            </p>
          </div>
        </div>
        <Badge tone="blue">{roleBadge}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <div className="rounded-xl border border-[#C9DDF7] bg-[#F2F7FF] p-2.5">
          <p className="flex items-center gap-1 font-bold text-[#073B8C]">
            <CheckCircle2 className="h-3.5 w-3.5" /> View
          </p>
          <p className="mt-1 text-[11px] text-brand-body">{canView}</p>
        </div>

        <div className="rounded-xl border border-[#B6E3FB] bg-[#F0F9FF] p-2.5">
          <p className="flex items-center gap-1 font-bold text-[#0284C7]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Request / Action
          </p>
          <p className="mt-1 text-[11px] text-brand-body">{canAct}</p>
        </div>

        <div className="rounded-xl border border-[#9FEAB8] bg-[#F3FCF6] p-2.5">
          <p className="flex items-center gap-1 font-bold text-[#059669]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Submit / Confirm
          </p>
          <p className="mt-1 text-[11px] text-brand-body">{canSubmitOrConfirm}</p>
        </div>

        <div className="rounded-xl border border-[#FFB8AC] bg-[#FFF5F3] p-2.5">
          <p className="flex items-center gap-1 font-bold text-[#B8321B]">
            <ShieldAlert className="h-3.5 w-3.5" /> Blocked
          </p>
          <p className="mt-1 text-[11px] text-[#7A271A]">{blocked}</p>
        </div>
      </div>
    </Card>
  );
}
