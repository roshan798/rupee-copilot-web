import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Drawer } from '@/components/shared/Drawer';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { FullPageSpinner } from '@/components/shared/FullPageSpinner';
import { SidebarContent } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="app-canvas flex min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border/70 bg-card/85 shadow-[8px_0_32px_-28px_hsl(var(--foreground)/0.28)] backdrop-blur-xl lg:block">
        <SidebarContent />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <div className="mx-auto w-full max-w-7xl">
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<FullPageSpinner />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <Drawer open={menuOpen} onOpenChange={setMenuOpen} side="left" title="Navigation" hideHeader>
        <SidebarContent onNavigate={() => setMenuOpen(false)} />
      </Drawer>
    </div>
  );
}
