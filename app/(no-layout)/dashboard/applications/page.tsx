"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/authClient";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Filter,
  Eye,
  FileText,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

interface Application {
  _id: string;
  applicationNumber: string;
  applicantType: "ghanaian" | "foreign";
  applicationStatus:
    | "draft"
    | "submitted"
    | "under_review"
    | "accepted"
    | "rejected";
  paymentStatus: "pending" | "paid" | "failed";
  paymentReference?: string;
  paymentAmount?: number;
  paymentCurrency?: string;
  createdAt: string;
  updatedAt: string;
  stage: number;
  lastUpdatedStage: number;
  programmeChoices?: {
    firstChoice?: {
      code?: string;
      name?: string;
    };
    secondChoice?: {
      code?: string;
      name?: string;
    };
    thirdChoice?: {
      code?: string;
      name?: string;
    };
  };
  personalDetails?: {
    firstName?: string;
    surname?: string;
    email?: string;
    phone?: string;
  };
}

const statusStyles = {
  draft: "bg-gray-100 text-gray-700",
  submitted: "bg-blue-100 text-blue-700",
  under_review: "bg-yellow-100 text-yellow-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const paymentStatusStyles = {
  paid: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  failed: "bg-red-100 text-red-700",
};

const StatusIcon = {
  draft: Clock,
  submitted: FileText,
  under_review: AlertCircle,
  accepted: CheckCircle2,
  rejected: XCircle,
};

const PaymentIcon = {
  paid: CheckCircle2,
  pending: Clock,
  failed: AlertCircle,
};

export default function ApplicationsPage() {
  const session = useSession();
  const router = useRouter();
  const user = session?.data?.user;

  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<
    Application[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPayment, setFilterPayment] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    if (user) {
      fetchApplications();
    }
  }, [user, filterStatus, filterPayment, filterType]);

  const fetchApplications = async () => {
    try {
      setLoading(true);

      // Build query params
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (filterPayment !== "all")
        params.append("paymentStatus", filterPayment);
      if (filterType !== "all") params.append("applicantType", filterType);

      const response = await fetch(`/api/applications?${params.toString()}`);

      if (!response.ok) throw new Error("Failed to fetch applications");

      const data = await response.json();
      const applicationsList = Array.isArray(data)
        ? data
        : data.applications || [];

      setApplications(applicationsList);
      setFilteredApplications(applicationsList);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...applications];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((app) => {
        const searchStr = searchTerm.toLowerCase();
        return (
          app.applicationNumber?.toLowerCase().includes(searchStr) ||
          app.personalDetails?.firstName?.toLowerCase().includes(searchStr) ||
          app.personalDetails?.surname?.toLowerCase().includes(searchStr) ||
          app.programmeChoices?.firstChoice?.name
            ?.toLowerCase()
            .includes(searchStr) ||
          app.applicantType?.toLowerCase().includes(searchStr)
        );
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any = a[sortField as keyof Application];
      let bValue: any = b[sortField as keyof Application];

      if (sortField === "createdAt" || sortField === "updatedAt") {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredApplications(filtered);
  }, [applications, searchTerm, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleContinueApplication = (applicationId: string) => {
    localStorage.setItem("currentApplicationId", applicationId);
    router.push("/dashboard/applications/new");
  };

  const handleViewDetails = (applicationId: string) => {
    router.push(`/dashboard/applications/${applicationId}`);
  };

  const getStatusLabel = (status: string) => {
    return status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getApplicationName = (app: Application) => {
    if (app.personalDetails?.surname && app.personalDetails?.firstName) {
      return `${app.personalDetails.surname}, ${app.personalDetails.firstName}`;
    }
    return "New Application";
  };

  const getProgrammeName = (app: Application) => {
    return app.programmeChoices?.firstChoice?.name || "Not selected";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getProgressPercentage = (app: Application) => {
    return ((app.lastUpdatedStage + 1) / 5) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Applications
            </h1>
            <p className="text-gray-600 mt-1">
              View and manage all your program applications
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search applications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Payment Filter */}
          <div className="relative">
            <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white text-sm"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          {/* Applicant Type Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white text-sm"
            >
              <option value="all">All Types</option>
              <option value="ghanaian">Ghanaian</option>
              <option value="foreign">Foreign</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredApplications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No applications found
          </h3>
          <p className="text-gray-600 mb-6">
            Start your admission journey by creating a new application
          </p>
          <button
            onClick={() => router.push("/dashboard/payment")}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus className="h-5 w-5 mr-2" />
            Start New Application
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Application
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => handleSort("applicationNumber")}
                  >
                    App Number
                    {sortField === "applicationNumber" && (
                      <span className="ml-1">
                        {sortDirection === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Programme
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                    onClick={() => handleSort("updatedAt")}
                  >
                    Last Updated
                    {sortField === "updatedAt" && (
                      <span className="ml-1">
                        {sortDirection === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredApplications.map((app) => {
                  const AppStatusIcon = StatusIcon[app.applicationStatus];
                  const AppPaymentIcon = PaymentIcon[app.paymentStatus];

                  return (
                    <tr
                      key={app._id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 bg-indigo-100 rounded-full flex items-center justify-center">
                            <FileText className="h-5 w-5 text-indigo-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {getApplicationName(app)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {app.personalDetails?.email || "No email"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono font-medium text-gray-900">
                          {app.applicationNumber}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {getProgrammeName(app)}
                        </div>
                        {app.programmeChoices?.firstChoice?.code && (
                          <div className="text-xs text-gray-500">
                            {app.programmeChoices.firstChoice.code}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                            app.applicantType === "foreign"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {app.applicantType}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentStatusStyles[app.paymentStatus]}`}
                          >
                            <AppPaymentIcon className="h-3 w-3 mr-1" />
                            {getStatusLabel(app.paymentStatus)}
                          </span>
                          {app.paymentAmount && (
                            <span className="text-xs text-gray-500">
                              {app.paymentCurrency === "USD" ? "$" : "₵"}
                              {app.paymentAmount}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[app.applicationStatus]}`}
                        >
                          <AppStatusIcon className="h-3 w-3 mr-1" />
                          {getStatusLabel(app.applicationStatus)}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className="bg-indigo-600 h-2 rounded-full"
                              style={{
                                width: `${getProgressPercentage(app)}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">
                            {Math.round(getProgressPercentage(app))}%
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(app.updatedAt)}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {app.applicationStatus === "draft" &&
                            app.paymentStatus === "paid" && (
                              <button
                                onClick={() =>
                                  handleContinueApplication(app._id)
                                }
                                className="text-indigo-600 hover:text-indigo-900 flex items-center"
                              >
                                Continue
                                <ChevronRight className="h-4 w-4 ml-1" />
                              </button>
                            )}

                          {app.paymentStatus === "pending" && (
                            <button
                              onClick={() => router.push("/dashboard/payment")}
                              className="text-yellow-600 hover:text-yellow-900 flex items-center"
                            >
                              Pay Now
                              <ExternalLink className="h-4 w-4 ml-1" />
                            </button>
                          )}

                          <button
                            onClick={() => handleViewDetails(app._id)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <Eye className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-gray-200">
            {filteredApplications.map((app) => {
              const AppStatusIcon = StatusIcon[app.applicationStatus];
              const AppPaymentIcon = PaymentIcon[app.paymentStatus];

              return (
                <div key={app._id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
                        <FileText className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {getApplicationName(app)}
                        </p>
                        <p className="text-xs text-gray-500 font-mono">
                          {app.applicationNumber}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleViewDetails(app._id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Programme:</span>
                      <p className="font-medium text-gray-900">
                        {getProgrammeName(app)}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Type:</span>
                      <p className="font-medium capitalize">
                        {app.applicantType}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Status:</span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[app.applicationStatus]}`}
                      >
                        <AppStatusIcon className="h-3 w-3 mr-1" />
                        {getStatusLabel(app.applicationStatus)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Payment:</span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentStatusStyles[app.paymentStatus]}`}
                      >
                        <AppPaymentIcon className="h-3 w-3 mr-1" />
                        {getStatusLabel(app.paymentStatus)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{Math.round(getProgressPercentage(app))}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full"
                        style={{ width: `${getProgressPercentage(app)}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      Updated {formatDate(app.updatedAt)}
                    </span>
                    {app.applicationStatus === "draft" &&
                      app.paymentStatus === "paid" && (
                        <button
                          onClick={() => handleContinueApplication(app._id)}
                          className="text-xs text-indigo-600 hover:text-indigo-900 font-medium"
                        >
                          Continue Application →
                        </button>
                      )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Info */}
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-700">
                Showing{" "}
                <span className="font-medium">
                  {filteredApplications.length}
                </span>{" "}
                of <span className="font-medium">{applications.length}</span>{" "}
                applications
              </p>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() =>
                    setSortDirection(sortDirection === "asc" ? "desc" : "asc")
                  }
                  className="text-sm text-gray-600 hover:text-gray-900 flex items-center"
                >
                  Sort by: {sortField === "createdAt" ? "Date" : "Last Updated"}
                  <span className="ml-1">
                    {sortDirection === "asc" ? "↑" : "↓"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
