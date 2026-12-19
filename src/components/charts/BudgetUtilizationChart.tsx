import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BudgetStatusResponse } from '@/api/types';
import { formatINR, formatPercent } from '@/lib/format';
import { AXIS_TICK, STATUS_COLOR, TOOLTIP_STYLE } from './chartTheme';

export function BudgetUtilizationChart({ data }: { data: readonly BudgetStatusResponse[] }) {
  const rows = data.map((b) => ({ ...b, name: b.categoryName ?? 'Overall', pct: Number(b.percentageUsed.toFixed(1)) }));
  const max = Math.max(100, ...rows.map((r) => r.pct));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="hsl(var(--border))" />
        <XAxis type="number" domain={[0, Math.ceil(max / 10) * 10]} tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${v}%`} />
        <YAxis type="category" dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} width={96} />
        <ReferenceLine x={80} stroke={STATUS_COLOR.WARNING} strokeDasharray="4 4" />
        <ReferenceLine x={100} stroke={STATUS_COLOR.EXCEEDED} strokeDasharray="4 4" />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'hsl(var(--muted))' }}
          formatter={(v, _n, item) => {
            const b = item.payload as BudgetStatusResponse;
            return [`${formatPercent(Number(v))} · ${formatINR(b.spentAmount)} of ${formatINR(b.limitAmount)}`, 'Used'];
          }}
        />
        <Bar dataKey="pct" radius={[0, 4, 4, 0]} maxBarSize={20}>
          {rows.map((r) => (
            <Cell key={r.budgetId} fill={STATUS_COLOR[r.status]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
