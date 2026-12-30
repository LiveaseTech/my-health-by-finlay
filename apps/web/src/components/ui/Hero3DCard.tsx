'use client';

import { useState, type MouseEvent } from 'react';
import { Globe2, HeartPulse, ShieldCheck, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function Hero3DCard() {
  const [tilt, setTilt] = useState({ rx: 4, ry: -6 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-12, Math.min(12, -py * 16)),
      ry: Math.max(-14, Math.min(14, px * 18)),
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 4, ry: -6 });
  };

  return (
    <div
      className="hero-3d-stage w-full max-w-sm lg:w-[340px]"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div
        className="hero-3d-card glass-card relative rounded-3xl p-5"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div
          className="flex items-center justify-between gap-2 pb-4"
          style={{ transform: 'translateZ(26px)' }}
        >
          <BrandLogo variant="mark" className="h-9 w-9 rounded-xl shadow-sm" />
          <Badge tone="green">Health Passport</Badge>
        </div>

        <div className="space-y-2.5" style={{ transform: 'translateZ(34px)' }}>
          <p className="text-xs font-bold uppercase tracking-wider text-[#073B8C]">
            Patient-Controlled Core
          </p>
          <p className="text-lg font-bold leading-snug text-brand-deep-blue">
            Move cursor to tilt your interactive 3D card
          </p>
        </div>

        <div
          className="mt-4 grid grid-cols-2 gap-2.5"
          style={{ transform: 'translateZ(22px)' }}
        >
          <div className="flex items-center gap-2 rounded-2xl bg-[#E8F3FF]/90 p-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#073B8C] text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-bold text-[#073B8C]">Private Vault</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-[#E6FAEE]/90 p-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-white">
              <Globe2 className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-bold text-[#047857]">Global Ready</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-[#FFEBE8]/90 p-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5654A] text-white">
              <HeartPulse className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-bold text-[#B8321B]">Daily Care</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-[#FFF5D6]/90 p-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-bold text-[#92400E]">Free Forever</span>
          </div>
        </div>
      </div>
    </div>
  );
}
