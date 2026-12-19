import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SelectInput } from '@/components/ui/select';
import { MONTH_NAMES, addMonths, yearOptions, type MonthYear } from '@/lib/dates';

interface MonthPickerProps {
  value: MonthYear;
  onChange: (value: MonthYear) => void;
}

export function MonthPicker({ value, onChange }: MonthPickerProps) {
  const years = yearOptions(6, 1);
  const monthOptions = MONTH_NAMES.map((name, i) => ({ value: String(i + 1), label: name }));
  const yearOpts = years.map((y) => ({ value: String(y), label: String(y) }));

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Select month">
      <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => onChange(addMonths(value, -1))}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <SelectInput
        aria-label="Month"
        className="w-36"
        value={String(value.month)}
        options={monthOptions}
        onValueChange={(m) => onChange({ ...value, month: Number(m) })}
      />
      <SelectInput
        aria-label="Year"
        className="w-24"
        value={String(value.year)}
        options={yearOpts}
        onValueChange={(y) => onChange({ ...value, year: Number(y) })}
      />
      <Button variant="outline" size="icon" aria-label="Next month" onClick={() => onChange(addMonths(value, 1))}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
