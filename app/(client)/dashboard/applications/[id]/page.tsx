"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/authClient";
import {
  ArrowLeft,
  FileText,
  User,
  GraduationCap,
  BookOpen,
  Shield,
  CreditCard,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  ChevronRight,
  Printer,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Hash,
  Flag,
  Users,
  Briefcase,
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
  stage: number;
  lastUpdatedStage: number;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  personalDetails?: PersonalDetails;
  parentDetails?: ParentDetails;
  education?: EducationDetails;
  programmeChoices?: ProgrammeChoices;
  declaration?: Declaration;
}

interface PersonalDetails {
  surname?: string;
  firstName?: string;
  otherNames?: string;
  dateOfBirth?: string;
  sex?: string;
  nationality?: string;
  placeOfBirth?: string;
  hometown?: string;
  region?: string;
  physicallyChallenged?: string;
  disabilityForm?: string;
  residentialAddress?: string;
  gpsAddress?: string;
  postalAddress?: string;
  phone?: string;
  email?: string;
  idType?: string;
  idNumber?: string;
}

interface ParentDetails {
  name?: string;
  digitalAddress?: string;
  occupation?: string;
  phone?: string;
  email?: string;
  relationship?: string;
}

interface EducationDetails {
  modeOfApplication?: string;
  schools?: Array<{
    name: string;
    location: string;
    from: string;
    to: string;
  }>;
  examDetails?: Array<{
    sitting: number;
    monthYear: string;
    indexNumber: string;
    examinationCenter: string;
    examBoard: string;
  }>;
  coreGrades?: Array<{
    subject: string;
    grades: Record<string, string>;
  }>;
  electiveGrades?: Array<{
    subject: string;
    grades: Record<string, string>;
  }>;
}

interface ProgrammeChoices {
  firstChoice?: {
    code?: string;
    option?: string;
  };
  secondChoice?: {
    code?: string;
    option?: string;
  };
  thirdChoice?: {
    code?: string;
    option?: string;
  };
  financing?: string;
  preferredStream?: string;
  howDidYouHear?: string;
}

interface Declaration {
  agreed?: boolean;
  signatureDate?: string;
  corroboratorName?: string;
  corroboratorAddress?: string;
  corroboratorPhone?: string;
  feePaymentConfirmed?: boolean;
}

const PROGRAMMES: Record<string, string> = {
  "01": "B.Sc. Business Administration",
  "02": "B.Sc. Logistics, Procurement and Supply Chain Management",
  "03": "B.Sc. Information and Communication Technology",
  "04": "B.A. Media and Communication Studies",
  "05": "B.Sc. Nursing",
  "06": "B.Sc. Midwifery",
  "07": "B.A. Politics and International Relations",
  "09": "B.A. Public Administration and Leadership Studies",
  "10": "B.Sc. Computer Science with Entrepreneurship",
};

export default function ApplicationDetailsPage() {
  const session = useSession();
  const params = useParams();
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/applications/${params.id}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Application not found");
        }
        throw new Error("Failed to fetch application");
      }

      const data = await response.json();
      setApplication(data.application || data);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message || "Failed to load application");
      }
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (session?.data?.user) {
      const fetchApplication = async () => {
        try {
          setLoading(true);
          setError(null);
          const response = await fetch(`/api/applications/${params.id}`);

          if (!response.ok) {
            if (response.status === 404) {
              throw new Error("Application not found");
            }
            throw new Error("Failed to fetch application");
          }

          const data = await response.json();
          setApplication(data.application || data);
        } catch (error) {
          if (error instanceof Error) {
            setError(error.message || "Failed to load application");
          }
        } finally {
          setLoading(false);
        }
      };
      fetchApplication();
    }
  }, [session, fetchApplication, params.id]);

  const formatShortDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // This method uses the browser's print dialog which includes "Save as PDF" option
  const handleSaveAsPDF = useCallback(() => {
    // Trigger print which allows user to save as PDF from the print dialog
    window.print();
  }, []);

  const getStatusBadge = (status: string) => {
    const styles: Record<
      string,
      {
        bg: string;
        text: string;
        icon: React.ComponentType<{ className?: string }>;
      }
    > = {
      draft: { bg: "bg-gray-100", text: "text-gray-700", icon: Clock },
      submitted: { bg: "bg-blue-100", text: "text-blue-700", icon: FileText },
      under_review: {
        bg: "bg-yellow-100",
        text: "text-yellow-700",
        icon: AlertCircle,
      },
      accepted: {
        bg: "bg-green-100",
        text: "text-green-700",
        icon: CheckCircle,
      },
      rejected: { bg: "bg-red-100", text: "text-red-700", icon: XCircle },
    };
    const style = styles[status] || styles.draft;
    const Icon = style.icon;
    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}
      >
        <Icon className="h-3 w-3 mr-1" />
        {status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
      </span>
    );
  };

  const getPaymentBadge = (status: string) => {
    const styles: Record<
      string,
      {
        bg: string;
        text: string;
        icon: React.ComponentType<{ className?: string }>;
      }
    > = {
      paid: { bg: "bg-green-100", text: "text-green-700", icon: CheckCircle },
      pending: { bg: "bg-yellow-100", text: "text-yellow-700", icon: Clock },
      failed: { bg: "bg-red-100", text: "text-red-700", icon: AlertCircle },
    };
    const style = styles[status] || styles.pending;
    const Icon = style.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style.bg} ${style.text}`}
      >
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading application details...</p>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="text-center py-12">
        <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900">
          {error || "Application not found"}
        </h2>
        <p className="text-gray-600 mt-2">
          The application you are looking for doesn ot exist or you do not have
          permission to view it.
        </p>
        <button
          onClick={() => router.push("/dashboard/applications")}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Back to Applications
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.push("/dashboard/applications")}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Applications
        </button>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {application.personalDetails?.surname
                    ? `${application.personalDetails.surname}, ${application.personalDetails.firstName}`
                    : "Application Details"}
                </h1>
                {getStatusBadge(application.applicationStatus)}
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <Hash className="h-4 w-4 mr-1" />
                  {application.applicationNumber}
                </span>
                <span className="flex items-center">
                  <Flag className="h-4 w-4 mr-1 capitalize" />
                  {application.applicantType}
                </span>
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  Created: {formatShortDate(application.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {getPaymentBadge(application.paymentStatus)}
              {application.paymentAmount && (
                <span className="text-sm text-gray-600">
                  {application.paymentCurrency === "USD" ? "$" : "₵"}
                  {application.paymentAmount}
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Application Progress</span>
              <span>
                {Math.round(((application.lastUpdatedStage + 1) / 5) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all"
                style={{
                  width: `${((application.lastUpdatedStage + 1) / 5) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200">
            {application.applicationStatus === "draft" &&
              application.paymentStatus === "paid" && (
                <button
                  onClick={() => {
                    localStorage.setItem(
                      "currentApplicationId",
                      application._id,
                    );
                    router.push("/dashboard/applications/new");
                  }}
                  className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700"
                >
                  Continue Editing
                  <ChevronRight className="h-4 w-4 ml-1" />
                </button>
              )}
            <button
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
              onClick={handleSaveAsPDF}
            >
              <Printer className="h-4 w-4 mr-1" />
              Print
            </button>
          </div>
        </div>
      </div>

      {/* All Sections in One Page */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Personal Details Section */}
        <div className="p-6 border-b-3 border-gray-200">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-indigo-100 rounded-lg mr-3">
              <User className="h-5 w-5 text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Personal Information
            </h2>
          </div>
          <PersonalDetailsTab details={application.personalDetails} />
        </div>

        {/* Parent/Guardian Section */}
        <div className="p-6 border-b-3 border-gray-200">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Parent/Guardian Information
            </h2>
          </div>
          <ParentDetailsTab details={application.parentDetails} />
        </div>

        {/* Education Section */}
        <div className="p-6 border-b-3 border-gray-200">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <GraduationCap className="h-5 w-5 text-green-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Education Information
            </h2>
          </div>
          <EducationDetailsTab details={application.education} />
        </div>

        {/* Programme Section */}
        <div className="p-6 border-b-3 border-gray-200">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <BookOpen className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Programme Choices
            </h2>
          </div>
          <ProgrammeDetailsTab details={application.programmeChoices} />
        </div>

        {/* Declaration Section */}
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-yellow-100 rounded-lg mr-3">
              <Shield className="h-5 w-5 text-yellow-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Declaration</h2>
          </div>
          <DeclarationDetailsTab details={application.declaration} />
        </div>
      </div>
    </div>
  );
}

// Personal Details Tab
function PersonalDetailsTab({ details }: { details?: PersonalDetails }) {
  if (!details) {
    return (
      <div className="text-center py-8 text-gray-500">
        <User className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p>No personal details available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">
        Personal Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DetailItem
          label="Full Name"
          value={`${details.surname || ""} ${details.firstName || ""} ${details.otherNames || ""}`}
          icon={User}
        />
        <DetailItem
          label="Date of Birth"
          value={details.dateOfBirth}
          icon={Calendar}
        />
        <DetailItem label="Sex" value={details.sex} />
        <DetailItem
          label="Nationality"
          value={details.nationality}
          icon={Flag}
        />
        <DetailItem
          label="Place of Birth"
          value={details.placeOfBirth}
          icon={MapPin}
        />
        <DetailItem label="Hometown" value={details.hometown} icon={MapPin} />
        <DetailItem label="Region" value={details.region} icon={MapPin} />
        <DetailItem label="Phone" value={details.phone} icon={Phone} />
        <DetailItem label="Email" value={details.email} icon={Mail} />
        <DetailItem
          label="Residential Address"
          value={details.residentialAddress}
          icon={MapPin}
          fullWidth
        />
        <DetailItem
          label="GPS Address"
          value={details.gpsAddress}
          icon={MapPin}
        />
        <DetailItem
          label="Postal Address"
          value={details.postalAddress}
          icon={Mail}
        />
        <DetailItem
          label="Physically Challenged"
          value={details.physicallyChallenged}
        />
        {details.physicallyChallenged === "Yes" && (
          <DetailItem
            label="Form of Disability"
            value={details.disabilityForm}
          />
        )}
        {details.idType && (
          <DetailItem label="ID Type" value={details.idType} />
        )}
        {details.idNumber && (
          <DetailItem label="ID Number" value={details.idNumber} />
        )}
      </div>
    </div>
  );
}

// Parent Details Tab
function ParentDetailsTab({ details }: { details?: ParentDetails }) {
  if (!details) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Users className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p>No parent/guardian details available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">
        Parent/Guardian Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DetailItem label="Full Name" value={details.name} icon={User} />
        <DetailItem label="Relationship" value={details.relationship} />
        <DetailItem
          label="Occupation"
          value={details.occupation}
          icon={Briefcase}
        />
        <DetailItem label="Phone" value={details.phone} icon={Phone} />
        <DetailItem label="Email" value={details.email} icon={Mail} />
        <DetailItem
          label="Digital Address"
          value={details.digitalAddress}
          icon={MapPin}
          fullWidth
        />
      </div>
    </div>
  );
}

// Education Details Tab
function EducationDetailsTab({ details }: { details?: EducationDetails }) {
  if (!details) {
    return (
      <div className="text-center py-8 text-gray-500">
        <GraduationCap className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p>No education details available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">
        Education Information
      </h3>

      <DetailItem
        label="Mode of Application"
        value={details.modeOfApplication}
      />

      {details.schools && details.schools.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Schools Attended
          </h4>
          <div className="space-y-2">
            {details.schools.map((school, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm font-medium text-gray-900">
                  {school.name || "Unnamed School"}
                </p>
                <p className="text-xs text-gray-500">
                  {school.location && `${school.location} | `}
                  {school.from && school.to
                    ? `${school.from} - ${school.to}`
                    : "Dates not specified"}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {details.examDetails && details.examDetails.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Examination Details
          </h4>
          <div className="space-y-2">
            {details.examDetails.map((exam, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm font-medium text-gray-900">
                  {exam.sitting}
                  {exam.sitting === 1
                    ? "st"
                    : exam.sitting === 2
                      ? "nd"
                      : exam.sitting === 3
                        ? "rd"
                        : "th"}{" "}
                  Sitting
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mt-1">
                  <span>Index: {exam.indexNumber || "N/A"}</span>
                  <span>Board: {exam.examBoard || "N/A"}</span>
                  <span>Center: {exam.examinationCenter || "N/A"}</span>
                  <span>Date: {exam.monthYear || "N/A"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {details.coreGrades && details.coreGrades.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Core Subjects
          </h4>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                    Subject
                  </th>
                  {Object.keys(details.coreGrades[0]?.grades || {}).map(
                    (sitting) => (
                      <th
                        key={sitting}
                        className="px-3 py-2 text-center text-xs font-medium text-gray-500"
                      >
                        {sitting}
                        {sitting === "1"
                          ? "st"
                          : sitting === "2"
                            ? "nd"
                            : sitting === "3"
                              ? "rd"
                              : "th"}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {details.coreGrades.map((grade, index) => (
                  <tr key={index}>
                    <td className="px-3 py-2 font-medium text-gray-900">
                      {grade.subject}
                    </td>
                    {Object.values(grade.grades || {}).map((value, i) => (
                      <td
                        key={i}
                        className="px-3 py-2 text-center text-gray-600"
                      >
                        {value || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {details.electiveGrades && details.electiveGrades.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Elective Subjects
          </h4>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                    Subject
                  </th>
                  {Object.keys(details.electiveGrades[0]?.grades || {}).map(
                    (sitting) => (
                      <th
                        key={sitting}
                        className="px-3 py-2 text-center text-xs font-medium text-gray-500"
                      >
                        {sitting}
                        {sitting === "1"
                          ? "st"
                          : sitting === "2"
                            ? "nd"
                            : sitting === "3"
                              ? "rd"
                              : "th"}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {details.electiveGrades.map((grade, index) => (
                  <tr key={index}>
                    <td className="px-3 py-2 font-medium text-gray-900">
                      {grade.subject || "Unnamed"}
                    </td>
                    {Object.values(grade.grades || {}).map((value, i) => (
                      <td
                        key={i}
                        className="px-3 py-2 text-center text-gray-600"
                      >
                        {value || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Programme Details Tab
function ProgrammeDetailsTab({ details }: { details?: ProgrammeChoices }) {
  if (!details) {
    return (
      <div className="text-center py-8 text-gray-500">
        <BookOpen className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p>No programme choices available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Programme Choices</h3>

      <div className="space-y-4">
        {["firstChoice", "secondChoice", "thirdChoice"].map((choice) => {
          const choiceData = details[choice as keyof ProgrammeChoices] as
            | { code?: string; option?: string }
            | undefined;
          return (
            <div key={choice} className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-700 capitalize mb-2">
                {choice.replace(/([A-Z])/g, " $1").trim()}
                {choice === "firstChoice" && (
                  <span className="text-red-500 ml-1">*</span>
                )}
                {choice !== "firstChoice" && (
                  <span className="text-gray-400 text-xs ml-1">(Optional)</span>
                )}
              </h4>
              <div className="space-y-1">
                <p className="text-sm text-gray-900">
                  {choiceData?.code
                    ? `${choiceData.code}. ${PROGRAMMES[choiceData.code] || "Unknown Programme"}`
                    : "Not selected"}
                </p>
                {choiceData?.option && (
                  <p className="text-sm text-gray-600">
                    Option: {choiceData.option}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DetailItem
          label="Financing"
          value={details.financing}
          icon={CreditCard}
        />
        <DetailItem label="Preferred Stream" value={details.preferredStream} />
        <DetailItem
          label="How Did You Hear About Us?"
          value={details.howDidYouHear}
          fullWidth
        />
      </div>
    </div>
  );
}

// Declaration Details Tab
function DeclarationDetailsTab({ details }: { details?: Declaration }) {
  if (!details) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Shield className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p>No declaration details available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Declaration</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <DetailItem
            label="Declaration Agreed"
            value={details.agreed ? "Yes" : "No"}
            icon={details.agreed ? CheckCircle : XCircle}
          />
        </div>
        <DetailItem
          label="Signature Date"
          value={details.signatureDate}
          icon={Calendar}
        />
        <DetailItem
          label="Payment Confirmed"
          value={details.feePaymentConfirmed ? "Yes" : "No"}
        />
      </div>

      <div className="border-t border-gray-200 pt-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Corroborator Information
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailItem
            label="Name"
            value={details.corroboratorName}
            icon={User}
          />
          <DetailItem
            label="Phone"
            value={details.corroboratorPhone}
            icon={Phone}
          />
          <DetailItem
            label="Address"
            value={details.corroboratorAddress}
            icon={MapPin}
            fullWidth
          />
        </div>
      </div>
    </div>
  );
}

// Detail Item Component
function DetailItem({
  label,
  value,
  icon: Icon,
  fullWidth = false,
}: {
  label: string;
  value?: string | null;
  icon?: React.ComponentType<{ className?: string }>;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "md:col-span-2" : ""}>
      <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
        {label}
      </dt>
      <dd className="text-sm text-gray-900 flex items-center">
        {Icon && <Icon className="h-4 w-4 text-gray-400 mr-1.5 shrink-0" />}
        {value || <span className="text-gray-400 italic">Not provided</span>}
      </dd>
    </div>
  );
}
