import { Check } from 'lucide-react';
import { Card } from './Card';

export interface GuideStepItem {
  title: string;
  helperText?: string;
}

interface StepGuideProps {
  heading: string;
  currentStep: number;
  steps: GuideStepItem[];
  nextActionTip: string;
}

const STEP_ACCENTS = [
  'bg-[#0D47A1] text-white',
  'bg-[#00A8E8] text-white',
  'bg-[#10B981] text-white',
];

export function StepGuide({
  heading,
  currentStep,
  steps,
  nextActionTip,
}: StepGuideProps) {
  return (
    <Card
      surface="white"
      padding="md"
      aria-label={heading}
      className="border-t-4 border-t-[#00A8E8] bg-gradient-to-r from-[#F4F8FF] via-white to-[#F0FDF9]"
    >
      <p className="text-xs font-bold uppercase tracking-wide text-brand-deep-blue">
        {heading}
      </p>

      <ol className="mt-3 grid grid-cols-1 gap-2.5 lg:grid-cols-3">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const circleClass = isCompleted
            ? 'bg-[#10B981] text-white'
            : isCurrent
              ? STEP_ACCENTS[index % STEP_ACCENTS.length]
              : 'bg-[#E8F3FF] text-[#0D47A1]';

          return (
            <li
              key={step.title}
              className={`min-w-0 rounded-brand border px-3 py-2.5 text-xs ${
                isCurrent
                  ? 'border-[#0D47A1] bg-white shadow-sm'
                  : isCompleted
                    ? 'border-[#9FEAB8] bg-[#E6FAEE]'
                    : 'border-brand-border bg-white/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${circleClass}`}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : stepNumber}
                </span>
                <span className="min-w-0 break-words text-sm font-bold text-brand-deep-blue">
                  {step.title}
                </span>
              </div>
              {step.helperText ? (
                <p className="mt-1 pl-9 text-[11px] leading-snug text-brand-muted">
                  {step.helperText}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      <p className="mt-3 rounded-brand border border-[#C9DDF7] bg-white px-3 py-2 text-xs font-semibold text-brand-deep-blue">
        Next: {nextActionTip}
      </p>
    </Card>
  );
}
