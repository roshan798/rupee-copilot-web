export const CHART_COLORS = [
  '#16846a', '#3b82a0', '#d49a43', '#c65d6d', '#5b79c7',
  '#7d62b3', '#6d9d4f', '#c27654', '#637381', '#bd5e99',
] as const;

export const AXIS_TICK = { fill: 'hsl(var(--muted-foreground))', fontSize: 12 } as const;

export const TOOLTIP_STYLE = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 8,
  color: 'hsl(var(--popover-foreground))',
  fontSize: 13,
} as const;

export const STATUS_COLOR = {
  SAFE: 'hsl(var(--success))',
  WARNING: 'hsl(var(--warning))',
  EXCEEDED: 'hsl(var(--destructive))',
} as const;
