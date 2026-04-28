"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/authClient";
import {
  Search,
  Eye,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  X,
  Shield,
  LogOut,
} from "lucide-react";

interface Application {
  _id: string;
  applicationNumber: string;
  applicantType: "ghanaian" | "foreign";
  applicationStatus: "draft" | "submitted" | "under_review" | "accepted" | "rejected";
  paymentStatus: "pending" | "paid" | "failed";
  paymentReference?: string;
  paymentAmount?: number;
  paymentCurrency?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  stage: number;
  lastUpdatedStage: number;
  programmeChoices?: {
    firstChoice?: { code?: string; name?: string; option?: string };
    secondChoice?: { code?: string; name?: string; option?: string };
    thirdChoice?: { code?: string; name?: string; option?: string };
  };
  personalDetails?: {
    firstName?: string;
    surname?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    nationality?: string;
    region?: string;
  };
  education?: {
    modeOfApplication?: string;
  };
}

const statusStyles: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  submitted: "bg-blue-100 text-blue-700",
  under_review: "bg-yellow-100 text-yellow-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const paymentStatusStyles: Record<string, string> = {
  paid: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  failed: "bg-red-100 text-red-700",
};

const StatusIcon: Record<string, any> = {
  draft: Clock,
  submitted: FileText,
  under_review: AlertCircle,
  accepted: CheckCircle2,
  rejected: XCircle,
};

const PaymentIcon: Record<string, any> = {
  paid: CheckCircle2,
  pending: Clock,
  failed: AlertCircle,
};

export default function AdminApplicationsPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPayment, setFilterPayment] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  });

  // Auth check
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
  }, [session, router]);

  // Fetch applications
  useEffect(() => {
    if (!session?.user) return;

    let cancelled = false;

    const fetchApplications = async () => {
      if (!cancelled) setLoading(true);

      try {
        const params = new URLSearchParams();
        if (filterStatus !== "all") params.append("status", filterStatus);
        if (filterPayment !== "all") params.append("paymentStatus", filterPayment);
        if (filterType !== "all") params.append("applicantType", filterType);

        const response = await fetch(`/api/admin/applications?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch");

        const data = await response.json();
        if (!cancelled) {
          setApplications(data.applications || []);
          if (data.stats) setStats(data.stats);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchApplications();
    return () => { cancelled = true; };
  }, [session, filterStatus, filterPayment, filterType]);

  // Filter and sort - use useMemo
  const filteredApplications = useMemo(() => {
    let filtered = [...applications];

    if (searchTerm && searchTerm.trim()) {
      const searchStr = searchTerm.toLowerCase();
      filtered = filtered.filter((app) => {
        return (
          app.applicationNumber?.toLowerCase().includes(searchStr) ||
          app.personalDetails?.firstName?.toLowerCase().includes(searchStr) ||
          app.personalDetails?.surname?.toLowerCase().includes(searchStr) ||
          app.personalDetails?.email?.toLowerCase().includes(searchStr) ||
          app.programmeChoices?.firstChoice?.name?.toLowerCase().includes(searchStr)
        );
      });
    }

    return [...filtered].sort((a, b) => {
      let aValue: any = a[sortField as keyof Application];
      let bValue: any = b[sortField as keyof Application];

      if (sortField === "createdAt" || sortField === "updatedAt") {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      return sortDirection === "asc" 
        ? (aValue > bValue ? 1 : -1) 
        : (aValue < bValue ? 1 : -1);
    });
  }, [applications, searchTerm, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleStatusChange = async (appId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationStatus: newStatus }),
      });

      if (response.ok) {
        setApplications(prev =>
          prev.map(app =>
            app._id === appId ? { ...app, applicationStatus: newStatus as any } : app
          )
        );
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleViewDetails = (app: Application) => {
    setSelectedApp(app);
    setShowDetails(true);
  };

  const getStatusLabel = (status: string) => {
    return status.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
  };

  const getApplicationName = (app: Application) => {
    if (app.personalDetails?.surname) {
      return `${app.personalDetails.surname} ${app.personalDetails.firstName || ""}`;
    }
    return "N/A";
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });
  };

  const handleLogout = async () => {
    const { authClient } = await import("@/lib/authClient");
    await authClient.signOut();
    router.push("/admin/login");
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
      {/* Header */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <Shield className="h-8 w-8 text-indigo-600" />
              <span className="text-xl font-bold text-gray-900">Applications</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push("/admin/dashboard")}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Dashboard
              </button>
              <button onClick={handleLogout} className="text-sm text-gray-600 hover:text-gray-900">
                <LogOut className="h-4 w-4 inline mr-1" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <p className="text-sm text-gray-500">Pending Review</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <p className="text-sm text-gray-500">Accepted</p>
            <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <p className="text-sm text-gray-500">Rejected</p>
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="all">All Types</option>
              <option value="ghanaian">Ghanaian</option>
              <option value="foreign">Foreign</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applicant</th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer"
                    onClick={() => handleSort("applicationNumber")}
                  >
                    App # {sortField === "applicationNumber" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Programme</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredApplications.map((app) => {
                  const AppStatusIcon = StatusIcon[app.applicationStatus] || Clock;
                  const AppPaymentIcon = PaymentIcon[app.paymentStatus] || Clock;

                  return (
                    <tr key={app._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {getApplicationName(app)}
                          </p>
                          <p className="text-xs text-gray-500">{app.personalDetails?.email || "N/A"}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-mono">{app.applicationNumber}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm">{app.programmeChoices?.firstChoice?.name || "N/A"}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          app.applicantType === "foreign" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                        }`}>
                          {app.applicantType}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${paymentStatusStyles[app.paymentStatus]}`}>
                          <AppPaymentIcon className="h-3 w-3 mr-1" />
                          {getStatusLabel(app.paymentStatus)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={app.applicationStatus}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          className={`text-xs px-2 py-1 rounded-full border-0 font-medium cursor-pointer ${statusStyles[app.applicationStatus]}`}
                        >
                          <option value="draft">Draft</option>
                          <option value="submitted">Submitted</option>
                          <option value="under_review">Under Review</option>
                          <option value="accepted">Accepted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleViewDetails(app)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredApplications.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p>No applications found</p>
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetails && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Application Details</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Application Number</p>
                  <p className="font-medium">{selectedApp.applicationNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusStyles[selectedApp.applicationStatus]}`}>
                    {getStatusLabel(selectedApp.applicationStatus)}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Applicant Name</p>
                  <p className="font-medium">{getApplicationName(selectedApp)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium">{selectedApp.personalDetails?.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium">{selectedApp.personalDetails?.phone || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Applicant Type</p>
                  <p className="font-medium capitalize">{selectedApp.applicantType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Payment Status</p>
                  <p className="font-medium capitalize">{selectedApp.paymentStatus}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Payment Amount</p>
                  <p className="font-medium">
                    {selectedApp.paymentCurrency === "USD" ? "$" : "₵"}{selectedApp.paymentAmount || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Programme</p>
                  <p className="font-medium">{selectedApp.programmeChoices?.firstChoice?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Created</p>
                  <p className="font-medium">{formatDate(selectedApp.createdAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}