"use client";

import { File, Home, User2, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "../Logo";
import SignOutButton from "../SignOut";
import { useSession } from "@/lib/authClient";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredRole?: string;
}

const allNavItems: NavItem[] = [
  { name: "Dashboard", href: "/admin/dashboard", icon: Home },
  {
    name: "All Applications",
    href: "/admin/dashboard/applications",
    icon: File,
  },
  {
    name: "Admins",
    href: "/admin/dashboard/admins",
    icon: User2,
    requiredRole: "super_admin",
  },
];

export default function SideBar({
  collapsed,
  mobileOpen,
  onClose,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navigation = allNavItems.filter((item) => {
    if (item.requiredRole) {
      return session?.user?.role === item.requiredRole;
    }
    return true;
  });

  const handleNavClick = () => {
    if (mobileOpen) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky inset-y-0 left-0 z-50 top-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 ${
          collapsed ? "md:w-20" : "md:w-64"
        } w-64 h-screen bg-gray-800 text-white flex flex-col shadow-xl transition-all duration-300 ease-in-out`}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 md:hidden">
          <div className="flex items-center space-x-2">
            <Logo />
            <h1 className="text-xl font-bold bg-gray-400 bg-clip-text text-transparent">
              Admin Portal
            </h1>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-700"
            aria-label="Close sidebar"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Logo/Brand Section - Hidden on mobile (shown above), visible on desktop */}
        <div className="hidden md:block p-6 border-b border-gray-700">
          <div className="flex items-center justify-center">
            <Logo />
            {!collapsed && (
              <h1 className="ml-2 text-xl font-bold bg-gray-400 bg-clip-text text-transparent whitespace-nowrap">
                Admin Portal
              </h1>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-6 space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={handleNavClick}
                className={`flex items-center ${
                  collapsed
                    ? "md:justify-center md:px-2"
                    : "md:space-x-3 md:px-4"
                } px-4 py-3 space-x-3 md:space-x-0 rounded-lg transition-all duration-200 group relative ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
                title={collapsed ? item.name : undefined}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive
                      ? "text-white"
                      : "text-gray-400 group-hover:text-white"
                  }`}
                />

                {/* Always show text on mobile, conditionally on desktop */}
                <span
                  className={`font-medium whitespace-nowrap ${collapsed ? "md:hidden" : ""}`}
                >
                  {item.name}
                </span>

                {!collapsed && isActive && (
                  <div className="hidden md:block ml-auto w-1 h-6 bg-white rounded-full"></div>
                )}

                {/* Tooltip for collapsed state on desktop */}
                {collapsed && (
                  <div className="hidden md:block absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
                    {item.name}
                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Section & Sign Out */}
        <div className="p-4 border-t border-gray-700">
          <SignOutButton collapsed={collapsed} onSignOut={handleNavClick} />
        </div>
      </aside>
    </>
  );
}
