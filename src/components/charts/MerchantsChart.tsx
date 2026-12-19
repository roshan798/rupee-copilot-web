import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MerchantSpendSummary } from '@/api/types';
import { formatCompactINR, formatINR } from '@/lib/format';
import { AXIS_TICK, TOOLTIP_STYLE } from './chartTheme';

export function MerchantsChart({ data }: { data: readonly MerchantSpendSummary[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={[...data]} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="hsl(var(--border))" />
        <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={(v: number) => formatCompactINR(v)} />
        <YAxis type="category" dataKey="merchant" tick={AXIS_TICK} tickLine={false} axisLine={false} width={96} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'hsl(var(--muted))' }}
          formatter={(v, _n, item) => [
            `${formatINR(Number(v))} · ${(item.payload as MerchantSpendSummary).transactionCount} txns`,
            'Spent',
          ]}
        />
        <Bar dataKey="totalAmount" fill="#4f5bd5" radius={[0, 4, 4, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
