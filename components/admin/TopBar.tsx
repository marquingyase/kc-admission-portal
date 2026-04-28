"use client";

import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useSession } from "@/lib/authClient";

export default function TopBar({
  user,
  collapsed,
  toggleCollapse,
  toggleMobile,
}: {
  user: { name: string; email: string; phoneNumber: string };
  collapsed: boolean;
  toggleCollapse: () => void;
  toggleMobile: () => void;
}) {
  const { data: session } = useSession();
  const isSuperAdmin = session?.user?.role === "super_admin";
  return (
    <div className="bg-white z-50 sticky top-0 border-b border-gray-200 px-4 sm:px-6 py-4 sm:py-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Mobile menu button */}
          <button
            onClick={toggleMobile}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Toggle mobile menu"
          >
            <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          {/* Desktop collapse button */}
          <button
            onClick={toggleCollapse}
            className="hidden md:flex p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5 sm:h-6 sm:w-6" />
            ) : (
              <PanelLeftClose className="h-5 w-5 sm:h-6 sm:w-6" />
            )}
          </button>
        </div>

        {/* User profile */}
        <div className="flex space-x-3">
          {isSuperAdmin && (
            <p className="flex items-center uppercase px-2 py-0.5 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium">
              <span>Super <br /> Admin</span>
            </p>
          )}
          <div className="flex items-center space-x-0 sm:space-x-3 border border-gray-200 rounded-lg px-3 sm:px-4 py-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-indigo-500 flex items-center justify-center">
              <span className="text-xs sm:text-sm font-bold">
                {user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </span>
            </div>
            <div className="flex-1 hidden sm:block">
              <p className="text-sm font-medium text-gray-600 truncate max-w-37.5 sm:max-w-50">
                {user.name}
              </p>

              <p className="text-xs text-gray-400 truncate max-w-37.5 sm:max-w-50">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
