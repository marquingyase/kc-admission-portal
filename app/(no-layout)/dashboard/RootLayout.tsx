"use client";

import SideBar from "@/components/nav/SideBar";
import TopBar from "@/components/nav/TopBar";
import { useState } from "react";

export default function RootLayout({
  children,
  session,
}: {
  children: React.ReactNode;
  session: { user: { name: string; email: string; phoneNumber: string } };
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SideBar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <main className="flex-1 overflow-y-auto">
        <TopBar
          user={session.user}
          collapsed={sidebarCollapsed}
          toggleCollapse={toggleCollapse}
          toggleMobile={toggleMobile}
        />
        <div className="container mx-auto px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
