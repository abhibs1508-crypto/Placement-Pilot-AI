"use client";

import React, { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { CommandPalette } from "@/components/dashboard/CommandPalette";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#050816] text-[#F8FAFC] selection:bg-[#38BDF8] selection:text-[#050816] font-sans">
      
      {/* 1. Global Command Palette Modal (Ctrl + K) */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* 2. Collapsible Glass Sidebar */}
      <DashboardSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        userName="Abhishek"
        userEmail="abhishek@pilot.ai"
      />

      {/* Main Viewport Container */}
      <div className="flex flex-col flex-1 overflow-hidden relative">
        
        {/* 3. Top Glass Navbar */}
        <DashboardNavbar
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onToggleSidebarMobile={() => setCollapsed(!collapsed)}
        />

        {/* 4. Main Scrollable Dashboard Viewport */}
        <main className="flex-1 overflow-y-auto bg-[#050816] p-4 md:p-8 space-y-8">
          {children}
        </main>
      </div>

    </div>
  );
}
