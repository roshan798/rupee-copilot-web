import { forwardRef, useEffect, useState, type ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';

interface CurrencyInputProps {
  id?: string;
  name?: string;
  value?: number;
  onChange: (value: number | undefined) => void;
  onBlur?: () => void;
  invalid?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

function parse(text: string): number | undefined {
  if (text === '' || text === '.') return undefined;
  const n = Number(text);
  return Number.isFinite(n) ? n : undefined;
}

/** ₹-prefixed decimal input. Emits a number (or undefined when empty); zod enforces precision. */
export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onChange, invalid, placeholder = '0.00', ...rest }, ref) => {
    const [text, setText] = useState(value === undefined ? '' : String(value));

    // Follow external changes (form reset / server data) without fighting the user's typing.
    useEffect(() => {
      setText((prev) => (parse(prev) === value ? prev : value === undefined ? '' : String(value)));
    }, [value]);

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
      const raw = e.target.value.replace(/,/g, '').trim();
      if (!/^\d*\.?\d*$/.test(raw)) return;
      setText(raw);
      onChange(parse(raw));
    }

    return (
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground" aria-hidden>
          ₹
        </span>
        <Input
          ref={ref}
          inputMode="decimal"
          autoComplete="off"
          className="tabular pl-7"
          value={text}
          onChange={handleChange}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          {...rest}
        />
      </div>
    );
  },
);
CurrencyInput.displayName = 'CurrencyInput';
