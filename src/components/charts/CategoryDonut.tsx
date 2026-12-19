import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategorySpendSummary } from '@/api/types';
import { formatINR } from '@/lib/format';
import { CHART_COLORS, TOOLTIP_STYLE } from './chartTheme';

export function CategoryDonut({ data }: { data: readonly CategorySpendSummary[] }) {
  const total = data.reduce((sum, d) => sum + d.totalAmount, 0);
  const rows = [...data].sort((a, b) => b.totalAmount - a.totalAmount);

  return (
    <div className="grid h-full items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="h-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="totalAmount" nameKey="categoryName" innerRadius="60%" outerRadius="90%" paddingAngle={2} stroke="none">
              {rows.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => formatINR(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="max-h-full space-y-1.5 overflow-y-auto pr-1 text-sm">
        {rows.map((d, i) => (
          <li key={d.categoryId} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} aria-hidden />
            <span className="truncate">{d.categoryName}</span>
            <span className="tabular ml-auto shrink-0 text-muted-foreground">
              {total > 0 ? `${((d.totalAmount / total) * 100).toFixed(0)}%` : '–'} · {formatINR(d.totalAmount)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
