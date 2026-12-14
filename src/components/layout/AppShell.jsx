import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { CommandSearchModal } from '../common/CommandSearchModal';
import { TaskModal } from '../tasks/TaskModal';
import { TaskDetailDrawer } from '../tasks/TaskDetailDrawer';

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px] space-y-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global Overlays */}
      <CommandSearchModal />
      <TaskModal />
      <TaskDetailDrawer />
    </div>
  );
}
