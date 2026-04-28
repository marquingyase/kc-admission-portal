"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/authClient";
import {
  Users,
  Shield,
  FileText,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Activity,
  Calendar,
  BarChart3,
} from "lucide-react";

interface AdminStats {
  applications: {
    total: number;
    drafts: number;
    submitted: number;
    underReview: number;
    accepted: number;
    rejected: number;
    recent: number;
    today: number;
  };
  payments: {
    total: number;
    totalAmount: number;
    paid: number;
    pending: number;
    failed: number;
    paidAmount: number;
    today: number;
    todayAmount: number;
    methods: Array<{ _id: string; count: number; totalAmount: number }>;
  };
  users: {
    total: number;
    admins: number;
  };
  applicationsByType: Record<string, number>;
  applicationsByProgramme: Array<{ programme: string; count: number }>;
  monthlyTrends: Array<{ year: number; month: number; count: number }>;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    if (session === undefined) return;

    if (!session?.user) {
      router.push("/admin/login");
      return;
    }

    const userRole = (session.user as any).role || "user";
    if (userRole !== "admin" && userRole !== "super_admin") {
      router.push("/admin/login");
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/admin/stats");
        const data = await response.json();

        if (data.success) {
          setStats(data.stats);
        } else {
          setError(data.message);
        }
      } catch (error) {
        if (error instanceof Error) {
          setError("Failed to fetch statistics");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session, router]);

  const formatCurrency = (amount: number, currency: string = "GHS") => {
    return new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  const getMonthName = (month: number) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return months[month - 1];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
          </div>
        )}

        {/* Today's Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">
                  Today&apos;s Applications
                </p>
                <p className="text-3xl font-bold mt-1">
                  {formatNumber(stats?.applications.today || 0)}
                </p>
              </div>
              <FileText className="h-10 w-10 text-blue-200" />
            </div>
          </div>

          <div className="bg-green-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Today&apos;s Payments</p>
                <p className="text-3xl font-bold mt-1">
                  {formatCurrency(stats?.payments.todayAmount || 0)}
                </p>
              </div>
              <DollarSign className="h-10 w-10 text-green-200" />
            </div>
          </div>

          <div className="bg-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Total Applications</p>
                <p className="text-3xl font-bold mt-1">
                  {formatNumber(stats?.applications.total || 0)}
                </p>
              </div>
              <TrendingUp className="h-10 w-10 text-purple-200" />
            </div>
          </div>

          <div className="bg-orange-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Total Revenue</p>
                <p className="text-3xl font-bold mt-1">
                  {formatCurrency(stats?.payments.paidAmount || 0)}
                </p>
              </div>
              <BarChart3 className="h-10 w-10 text-orange-200" />
            </div>
          </div>
        </div>

        {/* Application Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Application Status */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Application Status Breakdown
            </h3>
            <div className="space-y-4">
              {[
                {
                  label: "Drafts",
                  count: stats?.applications.drafts || 0,
                  color: "bg-gray-500",
                },
                {
                  label: "Submitted",
                  count: stats?.applications.submitted || 0,
                  color: "bg-blue-500",
                },
                {
                  label: "Under Review",
                  count: stats?.applications.underReview || 0,
                  color: "bg-yellow-500",
                },
                {
                  label: "Accepted",
                  count: stats?.applications.accepted || 0,
                  color: "bg-green-500",
                },
                {
                  label: "Rejected",
                  count: stats?.applications.rejected || 0,
                  color: "bg-red-500",
                },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{item.label}</span>
                    <span className="font-medium text-gray-900">
                      {formatNumber(item.count)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${item.color} h-2 rounded-full`}
                      style={{
                        width: `${
                          stats?.applications.total
                            ? (item.count / stats.applications.total) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Status */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Payment Status Breakdown
            </h3>
            <div className="space-y-4">
              {[
                {
                  label: "Paid",
                  count: stats?.payments.paid || 0,
                  color: "bg-green-500",
                  amount: stats?.payments.paidAmount || 0,
                },
                {
                  label: "Pending",
                  count: stats?.payments.pending || 0,
                  color: "bg-yellow-500",
                  amount: 0,
                },
                {
                  label: "Failed",
                  count: stats?.payments.failed || 0,
                  color: "bg-red-500",
                  amount: 0,
                },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{item.label}</span>
                    <span className="font-medium text-gray-900">
                      {formatNumber(item.count)}
                      {item.amount > 0 && ` (${formatCurrency(item.amount)})`}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${item.color} h-2 rounded-full`}
                      style={{
                        width: `${
                          stats?.payments.total
                            ? (item.count / stats.payments.total) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly Trends */}
        {stats?.monthlyTrends && stats.monthlyTrends.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Monthly Application Trends
            </h3>
            <div className="flex items-end space-x-2 h-48">
              {stats.monthlyTrends.map((item, index) => {
                const maxCount = Math.max(
                  ...stats.monthlyTrends.map((t) => t.count),
                );
                const height = (item.count / maxCount) * 100;
                return (
                  <div
                    key={index}
                    className="flex-1 flex flex-col items-center"
                  >
                    <div className="w-full flex justify-center mb-1">
                      <span className="text-xs text-gray-600">
                        {formatNumber(item.count)}
                      </span>
                    </div>
                    <div
                      className="w-full bg-indigo-100 rounded-t-lg relative"
                      style={{ height: "160px" }}
                    >
                      <div
                        className="absolute bottom-0 w-full bg-indigo-500 rounded-t-lg transition-all"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 mt-2">
                      {getMonthName(item.month)} {item.year}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-500" />
              <span className="text-sm text-gray-600">Total Users</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {formatNumber(stats?.users.total || 0)}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-purple-500" />
              <span className="text-sm text-gray-600">Admins</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {formatNumber(stats?.users.admins || 0)}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-green-500" />
              <span className="text-sm text-gray-600">Recent (7 days)</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {formatNumber(stats?.applications.recent || 0)}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-orange-500" />
              <span className="text-sm text-gray-600">Acceptance Rate</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {stats?.applications.total
                ? Math.round(
                    ((stats.applications.accepted || 0) /
                      stats.applications.total) *
                      100,
                  )
                : 0}
              %
            </p>
          </div>
        </div>

        {/* Applicant Types */}
        {stats?.applicationsByType &&
          Object.keys(stats.applicationsByType).length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Applications by Applicant Type
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(stats.applicationsByType).map(
                  ([type, count]) => (
                    <div
                      key={type}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {type || "Unknown"}
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {formatNumber(count)}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
