'use client';

import { Languages } from 'lucide-react';
import { LOCALES, useI18n, type LocaleId } from '@/lib/i18n';

export function LanguageSelect() {
  const { locale, setLocale, t } = useI18n();

  return (
    <label className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-2.5 py-1.5 text-xs font-semibold text-brand-deep-blue">
      <Languages className="h-4 w-4 text-brand-cyan" />
      <span className="sr-only">{t('language')}</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as LocaleId)}
        aria-label={t('language')}
        className="cursor-pointer bg-transparent text-xs font-bold outline-none"
      >
        {LOCALES.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
