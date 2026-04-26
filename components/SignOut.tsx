"use client";

import { signOut } from "@/lib/authClient";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SignOutButton({
  collapsed,
  onSignOut,
}: {
  collapsed: boolean;
  onSignOut?: () => void;
}) {
  const router = useRouter();

  const handleSignOut = async () => {
    onSignOut?.();
    await signOut();
    router.push("/signin");
    router.refresh();
  };

  return (
    <button
      onClick={handleSignOut}
      className={`flex items-center w-full ${
        collapsed ? "md:justify-center md:px-2" : "md:space-x-3 md:px-4"
      } space-x-3 md:space-x-0 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-all duration-200 group relative`}
      title={collapsed ? "Sign Out" : undefined}
    >
      <LogOut className="h-5 w-5 shrink-0 text-gray-400 group-hover:text-white" />

      <span className={`font-medium ${collapsed ? "md:hidden" : ""}`}>
        Sign Out
      </span>

      {/* Tooltip for collapsed state on desktop */}
      {collapsed && (
        <div className="hidden md:block absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
          Sign Out
          <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
        </div>
      )}
    </button>
  );
}
