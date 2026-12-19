export const CHART_COLORS = [
  '#4f5bd5', '#16a085', '#e08a1e', '#d6455d', '#2e86c1',
  '#8e5bd5', '#7ca82f', '#c0638a', '#5d6d7e', '#d35400',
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
  SAFE: '#16a085',
  WARNING: '#e08a1e',
  EXCEEDED: '#d6455d',
} as const;
