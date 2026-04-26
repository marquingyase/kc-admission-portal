// ==================== Application Interfaces ====================

export interface Application {
  _id: string;
  applicationNumber: string;
  applicantType: "ghanaian" | "foreign";
  applicationStatus: "draft" | "submitted" | "under_review" | "accepted" | "rejected";
  paymentStatus: "pending" | "paid" | "failed";
  paymentReference?: string;
  paymentAmount?: number;
  paymentCurrency?: string;
  originalAmount?: number;
  originalCurrency?: string;
  stage: number;
  lastUpdatedStage: number;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  personalDetails?: PersonalDetailsFormData;
  parentDetails?: ParentDetailsData;
  education?: EducationFormData;
  programmeChoices?: ProgrammeChoicesFormData;
  declaration?: DeclarationFormData;
}

// ==================== Personal Details ====================

export interface PersonalDetailsFormData {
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

// ==================== Parent/Guardian Details ====================

export interface ParentDetailsData {
  name?: string;
  digitalAddress?: string;
  occupation?: string;
  phone?: string;
  email?: string;
  relationship?: string;
}

// ==================== Education Details ====================

export interface School {
  name: string;
  location: string;
  from: string;
  to: string;
}

export interface ExamDetail {
  sitting: number;
  monthYear: string;
  indexNumber: string;
  examinationCenter: string;
  examBoard: string;
}

export interface CoreGrade {
  subject: string;
  grades: Record<string, string>;
}

export interface ElectiveGrade {
  subject: string;
  grades: Record<string, string>;
}

export interface EducationFormData {
  schools?: School[];
  modeOfApplication?: string;
  examDetails?: ExamDetail[];
  coreGrades?: CoreGrade[];
  electiveGrades?: ElectiveGrade[];
}

// ==================== Programme Choices ====================

export interface Choice {
  code: string;
  option: string;
}

export interface ProgrammeChoicesFormData {
  firstChoice?: Choice;
  secondChoice?: Choice;
  thirdChoice?: Choice;
  financing?: string;
  preferredStream?: string;
  howDidYouHear?: string;
}

// ==================== Declaration ====================

export interface DeclarationFormData {
  agreed?: boolean;
  signatureDate?: string;
  corroboratorName?: string;
  corroboratorAddress?: string;
  corroboratorPhone?: string;
  feePaymentConfirmed?: boolean;
}

// ==================== Payment ====================

export interface Payment {
  _id?: string;
  userId: string;
  applicationId?: string;
  applicationNumber?: string;
  reference: string;
  amount: number;
  currency: string;
  applicantType: "ghanaian" | "foreign";
  originalAmount?: number;
  originalCurrency?: string;
  status: "pending" | "success" | "failed";
  email?: string;
  name?: string;
  paystackResponse?: any;
  createdAt: Date;
  updatedAt: Date;
  verifiedAt?: Date;
}

export interface PaymentInitialize {
  applicantType: "ghanaian" | "foreign";
  email?: string;
  name?: string;
}

export interface PaymentDetails {
  reference: string;
  amount: number;
  currency: string;
  authorizationUrl: string;
  accessCode: string;
}

export interface PaymentVerification {
  status: "success" | "failed" | "pending";
  applicationId?: string;
  applicationNumber?: string;
  message?: string;
  error?: string;
}

// ==================== User ====================

export interface User {
  id: string;
  email?: string;
  name?: string;
  role?: string;
}

// ==================== Component Props ====================


export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string | React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  type?: "warning" | "danger" | "info" | "success";
  loading?: boolean;
}

// ==================== API Response Types ====================

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  error?: string;
  data?: T;
  application?: T;
  applications?: T[];
  paymentDetails?: PaymentDetails;
  applicationId?: string;
  applicationNumber?: string;
  status?: string;
}

// ==================== Constants ====================

export const PROGRAMMES: Record<string, { name: string; options: string[] }> = {
  "01": {
    name: "B.Sc. Business Administration",
    options: [
      "Accounting",
      "Banking and Finance",
      "Marketing",
      "Human Resource Management",
    ],
  },
  "02": {
    name: "B.Sc. Logistics, Procurement and Supply Chain Management",
    options: [],
  },
  "03": { name: "B.Sc. Information and Communication Technology", options: [] },
  "04": {
    name: "B.A. Media and Communication Studies",
    options: [
      "Public Relations and Advertising",
      "Print and Broadcast Journalism",
    ],
  },
  "05": { name: "B.Sc. Nursing", options: [] },
  "06": { name: "B.Sc. Midwifery", options: [] },
  "07": { name: "B.A. Politics and International Relations", options: [] },
  "09": {
    name: "B.A. Public Administration and Leadership Studies",
    options: [],
  },
  "10": { name: "B.Sc. Computer Science with Entrepreneurship", options: [] },
};

export const APPLICATION_STATUS = {
  DRAFT: "draft",
  SUBMITTED: "submitted",
  UNDER_REVIEW: "under_review",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
} as const;

export const PAYMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
} as const;

export const APPLICANT_TYPES = {
  GHANAIAN: "ghanaian",
  FOREIGN: "foreign",
} as const;

export const GRADE_OPTIONS = [
  "A1", "B2", "B3", "C4", "C5", "C6",
  "D7", "E8", "F9",
  "A", "B", "C", "D", "E", "F",
] as const;

export const CORE_SUBJECTS = [
  "English Language",
  "Mathematics (Core)",
  "Integrated Science",
  "Social Studies",
] as const;

export const REGIONS = [
  "Ahafo", "Ashanti", "Bono", "Bono East", "Central",
  "Eastern", "Greater Accra", "North East", "Northern",
  "Oti", "Savannah", "Upper East", "Upper West",
  "Volta", "Western", "Western North",
] as const;

export const RELATIONSHIPS = [
  "Father", "Mother", "Guardian", "Sibling", "Spouse", "Other",
] as const;

export const FINANCING_OPTIONS = [
  "Student Loan Trust",
  "Study Leave",
  "Self Financing",
  "Other",
] as const;

export const STREAM_OPTIONS = [
  "Regular (Full-time) at Kuntanase Main Campus",
  "Weekend at Kumasi City Campus",
] as const;

export const HEARD_FROM_OPTIONS = [
  "TV", "Radio", "Student/Staff of KC",
  "Newspaper", "MOGPA", "Other",
] as const;

export const MODES_OF_APPLICATION = [
  "WASSCE", "SSSCE", "GBCE", "ABCE",
  "HND", "Diploma", "A'Level", "O'Level", "Matured",
] as const;