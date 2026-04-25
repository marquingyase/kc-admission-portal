"use client";

import { useSession } from "@/lib/authClient";

export default function DashboardPage() {
  const session = useSession();

  return (
    <div>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {session?.data?.user?.name}! 👋
        </h1>
        <p className="text-gray-600 mt-2">
          Track your applications and stay updated on your admission status.
        </p>
      </div>
    </div>
  );
}
