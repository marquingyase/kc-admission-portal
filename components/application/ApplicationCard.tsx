// components/application/ApplicationCard.tsx
"use client";

import { Calendar, Check, Clock, Eye, FileText, FileQuestion, AlertCircle, CreditCard, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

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

interface ApplicationCardProps {
  application: Application;
  onContinue?: (id: string) => void;
  onVerifyPayment?: (reference: string, id: string) => void;
  onViewDetails?: (id: string) => void;
}

const statusConfig = {
  draft: {
    color: "bg-gray-100 text-gray-800",
    icon: Clock,
    label: "Draft",
    dot: "bg-gray-400",
  },
  submitted: {
    color: "bg-blue-100 text-blue-800",
    icon: FileText,
    label: "Submitted",
    dot: "bg-blue-500",
  },
  under_review: {
    color: "bg-yellow-100 text-yellow-800",
    icon: AlertCircle,
    label: "Under Review",
    dot: "bg-yellow-500",
  },
  accepted: {
    color: "bg-green-100 text-green-800",
    icon: Check,
    label: "Accepted",
    dot: "bg-green-500",
  },
  rejected: {
    color: "bg-red-100 text-red-800",
    icon: AlertCircle,
    label: "Rejected",
    dot: "bg-red-500",
  },
};

const paymentStatusConfig = {
  paid: {
    color: "bg-green-100 text-green-800",
    label: "Paid",
    icon: Check,
  },
  pending: {
    color: "bg-yellow-100 text-yellow-800",
    label: "Pending",
    icon: Clock,
  },
  failed: {
    color: "bg-red-100 text-red-800",
    label: "Failed",
    icon: AlertCircle,
  },
};

export default function ApplicationCard({ 
  application, 
  onContinue, 
  onVerifyPayment,
  onViewDetails 
}: ApplicationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const StatusIcon = statusConfig[application.applicationStatus].icon;
  const PaymentIcon = paymentStatusConfig[application.paymentStatus].icon;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatShortDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDaysSinceCreated = () => {
    const start = new Date(application.createdAt);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getProgressPercentage = () => {
    return ((application.lastUpdatedStage + 1) / 5) * 100;
  };

  const getApplicationTitle = () => {
    if (application.personalDetails?.surname && application.personalDetails?.firstName) {
      return `${application.personalDetails.surname} ${application.personalDetails.firstName}`;
    }
    return application.programmeChoices?.firstChoice?.name || "New Application";
  };

  const getSubtitle = () => {
    const parts = [];
    if (application.programmeChoices?.firstChoice?.name) {
      parts.push(application.programmeChoices.firstChoice.name);
    }
    if (application.applicantType) {
      parts.push(`${application.applicantType.charAt(0).toUpperCase() + application.applicantType.slice(1)} Applicant`);
    }
    return parts.join(" • ") || "Kessben University";
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      {/* Card Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <div className="relative">
                <div className={`w-2 h-2 rounded-full ${statusConfig[application.applicationStatus].dot} ring-2 ring-offset-2 ${statusConfig[application.applicationStatus].dot.replace('bg-', 'ring-')}`} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                {getApplicationTitle()}
              </h2>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[application.applicationStatus].color}`}>
                <StatusIcon className="h-3 w-3 mr-1" />
                {statusConfig[application.applicationStatus].label}
              </span>
            </div>
            <p className="text-sm text-gray-600 ml-5">{getSubtitle()}</p>
            <p className="text-sm text-gray-500 mt-1 ml-5">
              Application #{application.applicationNumber}
            </p>
          </div>
          
          {/* Expand/Collapse Button for Mobile */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="md:hidden text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg 
              className={`h-5 w-5 transform transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Card Content */}
      <div className={`p-6 space-y-4 ${isExpanded ? "block" : "hidden md:block"}`}>
        {/* Dates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center space-x-3 text-sm">
            <Calendar className="h-5 w-5 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-500">Created on</p>
              <p className="font-medium text-gray-900">{formatShortDate(application.createdAt)}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 text-sm">
            <FileText className="h-5 w-5 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-500">Last Updated</p>
              <p className="font-medium text-gray-900">{formatShortDate(application.updatedAt)}</p>
            </div>
          </div>
        </div>

        {/* Payment Status */}
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <CreditCard className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">Payment:</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentStatusConfig[application.paymentStatus].color}`}>
              <PaymentIcon className="h-3 w-3 mr-1" />
              {paymentStatusConfig[application.paymentStatus].label}
            </span>
            {application.paymentAmount && (
              <span className="text-sm font-medium text-gray-900">
                {application.paymentCurrency === "USD" ? "$" : "GHS "}{application.paymentAmount}
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar for Draft Applications */}
        {application.applicationStatus === "draft" && (
          <div className="mt-2">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Application Progress</span>
              <span className="font-medium">{Math.round(getProgressPercentage())}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-indigo-600 rounded-full h-2 transition-all duration-500 relative"
                style={{ width: `${getProgressPercentage()}%` }}
              >
                <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-indigo-600 rounded-full ring-2 ring-white" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Stage {application.lastUpdatedStage + 1} of 5 • {getDaysSinceCreated()} days since started
            </p>
          </div>
        )}

        {/* Status Messages */}
        {application.applicationStatus === "under_review" && (
          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Under Review</p>
                <p className="text-sm text-yellow-700 mt-1">
                  Your application is being reviewed. You wll receive an update within 5-7 business days.
                </p>
              </div>
            </div>
          </div>
        )}

        {application.applicationStatus === "accepted" && (
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <div className="flex items-start">
              <Check className="h-5 w-5 text-green-600 mr-2 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-800">Congratulations!</p>
                <p className="text-sm text-green-700 mt-1">
                  Your application has been accepted. Check your email for next steps.
                </p>
              </div>
            </div>
          </div>
        )}

        {application.applicationStatus === "rejected" && (
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-red-600 mr-2 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">Application Not Successful</p>
                <p className="text-sm text-red-700 mt-1">
                  Unfortunately, your application was not successful. Please contact admissions for more information.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Last Updated */}
        <div className="text-xs text-gray-400 pt-2">
          Last updated: {formatDate(application.updatedAt)}
        </div>
      </div>

      {/* Card Actions */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
        <div className="flex space-x-3">
          {application.paymentStatus === "paid" && application.applicationStatus === "draft" && (
            <button
              onClick={() => onContinue?.(application._id)}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <span>Continue Application</span>
              <ArrowRight className="h-4 w-4 ml-2" />
            </button>
          )}

          {application.paymentStatus === "pending" && (
            <button
              onClick={() => onVerifyPayment?.(application.paymentReference!, application._id)}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              <span>Verify Payment</span>
            </button>
          )}

          {application.paymentStatus === "failed" && (
            <button
              onClick={() => onContinue?.(application._id)}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              <span>Pay Again</span>
            </button>
          )}

          {(application.applicationStatus === "submitted" || 
            application.applicationStatus === "under_review" ||
            application.applicationStatus === "accepted") && (
            <button
              onClick={() => onViewDetails?.(application._id)}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <Eye className="h-4 w-4 mr-2" />
              <span>View Details</span>
            </button>
          )}
          
          <Link href="/dashboard/help" rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center px-4 py-2.5 border border-gray-300 bg-white text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <FileQuestion className="h-4 w-4 mr-2" />
            <span>Need Help?</span>
          </Link>
        </div>
      </div>
    </div>
  );
}