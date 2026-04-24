"use client";

import { useSession } from "@/lib/authClient";
import { Check, Clock, File, GraduationCap } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  trend?: string;
}

function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {trend && <p className="text-xs text-green-600 mt-2">{trend}</p>}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const session = useSession();

  const stats = {
    totalApplications: 3,
    pendingReviews: 2,
    accepted: 1,
    upcomingDeadlines: 5,
  };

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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          icon={File}
          color="bg-blue-500"
          trend="+2 this month"
        />
        <StatCard
          title="Pending Review"
          value={stats.pendingReviews}
          icon={Clock}
          color="bg-yellow-500"
        />
        <StatCard
          title="Accepted"
          value={stats.accepted}
          icon={Check}
          color="bg-green-500"
        />
        <StatCard
          title="Upcoming Deadlines"
          value={stats.upcomingDeadlines}
          icon={GraduationCap}
          color="bg-purple-500"
        />
      </div>

      {/* Recent Applications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">
            Recent Applications
          </h2>
          <p className="text-sm text-gray-600 mt-1">Your latest submissions</p>
        </div>
        <div className="divide-y divide-gray-100">
          {[
            {
              program: "Computer Science - BSc",
              university: "Tech University",
              status: "pending",
              date: "2024-03-15",
            },
            {
              program: "Business Administration",
              university: "State University",
              status: "reviewing",
              date: "2024-03-10",
            },
            {
              program: "Data Science - MSc",
              university: "Data Institute",
              status: "accepted",
              date: "2024-03-01",
            },
          ].map((app, idx) => (
            <div key={idx} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{app.program}</h3>
                  <p className="text-sm text-gray-600 mt-1">{app.university}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      app.status === "accepted"
                        ? "bg-green-100 text-green-800"
                        : app.status === "reviewing"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </span>
                  <p className="text-xs text-gray-500 mt-2">{app.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
