"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { PermissionDialog } from '@/components/features/permission-dialog';

export const DashboardContext = React.createContext<{
  activeFeature: string;
  setActiveFeature: (feature: string) => void;
}>({
  activeFeature: 'captioning',
  setActiveFeature: () => {},
});

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const [activeFeature, setActiveFeature] = useState('captioning');
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);

  useEffect(() => {
    const permissionsGranted = localStorage.getItem('permissionsGranted');
    if (!permissionsGranted) {
      setShowPermissionDialog(true);
    }
  }, []);

  const handlePermissionAllow = () => {
    localStorage.setItem('permissionsGranted', 'true');
    setShowPermissionDialog(false);
  };

  const handlePermissionDeny = () => {
    // Handle denial, maybe show a message
    setShowPermissionDialog(false);
  };

  return (
    <DashboardContext.Provider value={{ activeFeature, setActiveFeature }}>
      <SidebarProvider>
        <DashboardSidebar activeFeature={activeFeature} setActiveFeature={setActiveFeature} />
        <div className="flex flex-col flex-1">
          <DashboardHeader />
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background">
            {children}
          </main>
        </div>
        <PermissionDialog 
          open={showPermissionDialog}
          onAllow={handlePermissionAllow}
          onDeny={handlePermissionDeny}
        />
      </SidebarProvider>
    </DashboardContext.Provider>
  );
}

// Using Suspense to handle searchParams in client components
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  )
}
