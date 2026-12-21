import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Drawer } from '@/components/shared/Drawer';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { FullPageSpinner } from '@/components/shared/FullPageSpinner';
import { SidebarContent } from './Sidebar';
import { Topbar } from './Topbar';
import { FloatingCopilotButton } from './FloatingCopilotButton';
import { CopilotSessionProvider } from '@/features/aiCopilot/CopilotSessionContext';

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navigationCollapsed, setNavigationCollapsed] = useState(true);
  const { pathname } = useLocation();
  const isCopilotPage = pathname === '/ai-copilot';

  return (
    <CopilotSessionProvider>
      <div
        className={`app-canvas flex ${
          isCopilotPage ? 'h-[100dvh] min-h-0 overflow-hidden' : 'min-h-screen'
        }`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <aside
          aria-label="Primary navigation"
          className={`sticky top-0 hidden h-screen shrink-0 border-r border-border/70 bg-card/85 shadow-[8px_0_32px_-28px_hsl(var(--foreground)/0.28)] backdrop-blur-xl transition-[width] duration-200 motion-reduce:transition-none lg:block ${
            navigationCollapsed ? 'w-[4.5rem]' : 'w-64'
          }`}
        >
          <SidebarContent
            collapsed={navigationCollapsed}
            onToggleCollapse={() => setNavigationCollapsed((collapsed) => !collapsed)}
          />
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Topbar onOpenMenu={() => setMenuOpen(true)} fullWidth={isCopilotPage} />
          <main
            id="main"
            className={`flex-1 ${
              isCopilotPage
                ? 'h-[calc(100dvh-4rem)] min-h-0 overflow-hidden px-1 py-1 sm:px-2 sm:py-2'
                : 'px-4 py-6 sm:px-6 lg:px-10 lg:py-9'
            }`}
          >
            <div
              className={`mx-auto w-full ${
                isCopilotPage ? 'flex h-full min-h-0 flex-col' : 'max-w-7xl'
              }`}
            >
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
        <FloatingCopilotButton />
      </div>
    </CopilotSessionProvider>
  );
}
