import { forwardRef } from 'react';
import { Input, type InputProps } from '@/components/ui/input';

/** Native, accessible date input. Value is an ISO LocalDate (yyyy-MM-dd) — exactly what the API expects. */
export const DatePicker = forwardRef<HTMLInputElement, Omit<InputProps, 'type'>>((props, ref) => (
  <Input ref={ref} type="date" {...props} />
));
DatePicker.displayName = 'DatePicker';
