import { type InputHTMLAttributes, useId } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Field({ label, error, ...input }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm text-muted">{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 h-12 w-full rounded-lg border border-field bg-surface px-3 aria-invalid:border-error"
        {...input}
      />
      {error && <p id={`${id}-error`} role="alert" className="text-sm text-error">{error}</p>}
    </div>
  );
}
