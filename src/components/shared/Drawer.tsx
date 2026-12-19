import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  side?: 'left' | 'right';
  /** Hide the visible title/description (kept for screen readers). */
  hideHeader?: boolean;
  children: ReactNode;
}

/** Side-sheet shell (detail panels on the right, mobile navigation on the left). */
export function Drawer({ open, onOpenChange, title, description, side = 'right', hideHeader, children }: DrawerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent side={side} hideClose={hideHeader}>
        <DialogHeader className={hideHeader ? 'sr-only' : 'mb-4 pr-6'}>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={description ? undefined : 'sr-only'}>{description ?? title}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
