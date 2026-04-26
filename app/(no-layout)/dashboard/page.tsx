// app/(no-layout)/dashboard/page.tsx
"use client";

import ApplicationCard from "@/components/application/ApplicationCard";
import { useSession } from "@/lib/authClient";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus } from "lucide-react";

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
  };
  personalDetails?: {
    firstName?: string;
    surname?: string;
  };
}

export default function DashboardPage() {
  const session = useSession();
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getApplications = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/applications");

        if (!response.ok) {
          throw new Error("Failed to fetch applications");
        }

        const data = await response.json();
        const applicationsList = Array.isArray(data)
          ? data
          : data.applications || [];

        setApplications(applicationsList);
      } catch (error) {
        console.error("Error fetching applications:", error);
        setError("Failed to load applications");
      } finally {
        setLoading(false);
      }
    };

    if (session?.data?.user) {
      getApplications();
    }
  }, [session?.data?.user]);

  const handleContinueApplication = (applicationId: string) => {
    localStorage.setItem("currentApplicationId", applicationId);
    router.push("/dashboard/applications/new");
  };

  const handleVerifyPayment = async (
    reference: string,
    applicationId: string,
  ) => {
    try {
      const response = await fetch(`/api/payments/verify/${reference}`);
      const data = await response.json();

      if (data.status === "success") {
        // Refresh applications list
        const applicationsResponse = await fetch("/api/applications");
        const applicationsData = await applicationsResponse.json();
        setApplications(
          Array.isArray(applicationsData)
            ? applicationsData
            : applicationsData.applications || [],
        );
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
    }
  };

  const handleViewDetails = (applicationId: string) => {
    // Navigate to application details page
    router.push(`/dashboard/applications/${applicationId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {session?.data?.user?.name}! 👋
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your applications and track your admission status.
            </p>
          </div>
          <button
            onClick={() => router.push("/dashboard/payment")}
            className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Application
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
          <div className="flex items-center">
            <svg
              className="w-5 h-5 text-red-600 mr-2"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Applications Grid */}
      <div>
        {applications.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No applications yet
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Start your journey at Kessben University by creating your first
              application. Pay the application fee to begin the process.
            </p>
            <button
              onClick={() => router.push("/dashboard/payment")}
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Pay Application Fee
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map((application) => (
              <ApplicationCard
                key={application._id}
                application={application}
                onContinue={handleContinueApplication}
                onVerifyPayment={handleVerifyPayment}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
