import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
}

export function TextInput({
  label,
  helperText,
  id,
  className = '',
  ...props
}: TextInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-brand-deep-blue"
      >
        {label}
      </label>
      <input
        id={id}
        className={`w-full rounded-brand border border-brand-border bg-white px-4 py-2.5 text-sm text-brand-body placeholder:text-brand-muted/70 focus:border-brand-cyan focus:outline-none ${className}`}
        {...props}
      />
      {helperText ? (
        <span className="text-xs text-brand-muted">{helperText}</span>
      ) : null}
    </div>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  helperText?: string;
}

export function SelectField({
  label,
  options,
  helperText,
  id,
  className = '',
  ...props
}: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-brand-deep-blue"
      >
        {label}
      </label>
      <select
        id={id}
        className={`w-full rounded-brand border border-brand-border bg-white px-4 py-2.5 text-sm font-medium text-brand-deep-blue focus:border-brand-cyan focus:outline-none ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {helperText ? (
        <span className="text-xs text-brand-muted">{helperText}</span>
      ) : null}
    </div>
  );
}
