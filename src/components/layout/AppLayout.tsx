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
    <div className="flex min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r bg-card lg:block">
        <SidebarContent />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main id="main" className="flex-1 px-4 py-6 md:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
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
