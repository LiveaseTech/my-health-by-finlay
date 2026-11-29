import { Apple, Heart, Moon, Sun } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const WELLNESS_PILLARS = [
  {
    title: 'Preventive Check-Ups',
    description: 'Stay proactive with age- and region-appropriate health screenings.',
    icon: Heart,
    tone: 'bg-brand-light-blue text-brand-deep-blue',
  },
  {
    title: 'Balanced Nutrition',
    description: 'Practical, culturally adaptable guidance for everyday energy.',
    icon: Apple,
    tone: 'bg-[#E6FAEA] text-[#177A28]',
  },
  {
    title: 'Restorative Sleep',
    description: 'Consistent sleep routines to support immunity and recovery.',
    icon: Moon,
    tone: 'bg-[#E0F7FD] text-[#007A99]',
  },
  {
    title: 'Daily Movement',
    description: 'Accessible activity goals designed for all ages and abilities.',
    icon: Sun,
    tone: 'bg-[#FFF6DB] text-[#8F6500]',
  },
];

export default function HealthTipsPage() {
  return (
    <AppShell pageTitle="Health Tips">
      <div className="space-y-6">
        <Card surface="white" padding="lg">
          <Badge tone="green">Health Tips</Badge>
          <h1 className="mt-3 text-2xl font-bold text-brand-deep-blue">
            Everyday Wellness Guidance
          </h1>
          <p className="mt-1.5 text-sm text-brand-body">
            Evidence-informed, accessible tips to support a healthier life for you and
            your family.
          </p>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {WELLNESS_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} surface="white" padding="md">
                <div className="flex items-start gap-4">
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${pillar.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-brand-deep-blue">
                      {pillar.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-brand-body">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
