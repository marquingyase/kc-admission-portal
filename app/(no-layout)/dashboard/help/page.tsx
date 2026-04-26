"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  HelpCircle,
  FileText,
  CreditCard,
  User,
  GraduationCap,
  BookOpen,
  Shield,
  Search,
  ChevronDown,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export default function HelpPage() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [openFAQs, setOpenFAQs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const categories = [
    { id: "all", label: "All Topics", icon: HelpCircle },
    { id: "application", label: "Application Process", icon: FileText },
    { id: "payment", label: "Payment", icon: CreditCard },
    { id: "personal", label: "Personal Details", icon: User },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "programme", label: "Programmes", icon: BookOpen },
    { id: "declaration", label: "Declaration", icon: Shield },
  ];

  const faqs: FAQ[] = [
    {
      id: "1",
      category: "application",
      question: "How do I start a new application?",
      answer: "To start a new application, click on the 'New Application' button on your dashboard. You'll need to pay the application fee first (GHS 200 for Ghanaian applicants or $100 for international applicants). After successful payment, you'll be directed to the application form where you can fill in your details step by step.",
    },
    {
      id: "2",
      category: "application",
      question: "Can I save my application and complete it later?",
      answer: "Yes! Your application is automatically saved as you progress through each stage. You can leave at any time and come back to continue where you left off. Your progress is tracked, and you'll see a completion percentage on your dashboard.",
    },
    {
      id: "3",
      category: "application",
      question: "How long does it take to process an application?",
      answer: "Once submitted, applications are typically reviewed within 2-4 weeks. You'll receive email notifications at each stage of the review process. You can also check your application status anytime from your dashboard.",
    },
    {
      id: "4",
      category: "application",
      question: "Can I apply for multiple programmes?",
      answer: "Yes! You can select up to three programme choices in order of preference. Your first choice is required, while the second and third choices are optional but recommended to increase your chances of admission.",
    },
    {
      id: "5",
      category: "application",
      question: "What happens after I submit my application?",
      answer: "After submission, your application goes through several stages:\n\n1. Initial review (1-3 business days)\n2. Academic review by your chosen department\n3. Final decision by the admissions committee\n4. You'll receive an email notification at each stage\n\nYou can track your application status from your dashboard.",
    },
    {
      id: "6",
      category: "payment",
      question: "What payment methods are accepted?",
      answer: "We accept payments through Paystack, which supports:\n\n- Mobile Money (MTN, Vodafone, AirtelTigo)\n- Bank Transfer\n- Debit/Credit Cards (Visa, Mastercard)\n\nAll payments are processed securely through Paystack's payment gateway.",
    },
    {
      id: "7",
      category: "payment",
      question: "How much is the application fee?",
      answer: "Application fees are:\n\n- Ghanaian Applicants: GHS 200.00\n- International Applicants: $100.00 (or equivalent in GHS)\n\nFees are non-refundable and must be paid before you can start your application.",
    },
    {
      id: "8",
      category: "payment",
      question: "What if my payment fails or is pending?",
      answer: "If your payment is pending, you can verify it by clicking the 'Verify Payment' button on your application card. If the payment failed, you'll need to initiate a new payment. Don't worry - you won't be charged twice for failed attempts.",
    },
    {
      id: "9",
      category: "payment",
      question: "Can I get a refund for my application fee?",
      answer: "Application fees are non-refundable, even if your application is not successful or if you decide to withdraw your application. Please ensure you meet all requirements before applying.",
    },
    {
      id: "10",
      category: "personal",
      question: "What personal documents do I need?",
      answer: "You'll need to provide:\n\n- Full name (as on official documents)\n- Date of birth\n- Nationality\n- Contact information (phone and email)\n- Residential address\n- Valid ID (Ghana Card, Passport, etc.)\n\nEnsure all information matches your official documents.",
    },
    {
      id: "11",
      category: "personal",
      question: "Can I update my personal information after submission?",
      answer: "No, you cannot modify your application after submission. Please review all information carefully before submitting. If you notice an error after submission, contact the admissions office immediately.",
    },
    {
      id: "12",
      category: "education",
      question: "What examination results do I need to provide?",
      answer: "You'll need to provide your WASSCE/SSSCE results or equivalent. This includes:\n\n- Core subjects (English, Mathematics, Integrated Science, Social Studies)\n- Elective subjects relevant to your chosen programme\n- Examination details (index number, center, year)\n\nYou can add results from multiple sittings if applicable.",
    },
    {
      id: "13",
      category: "education",
      question: "What if I studied outside Ghana?",
      answer: "If you studied outside Ghana, select the appropriate exam board (e.g., Cambridge) and provide your equivalent qualifications. You may need to get your qualifications evaluated by the National Accreditation Board.",
    },
    {
      id: "14",
      category: "programme",
      question: "How do I choose the right programme?",
      answer: "Consider your:\n\n- Academic background and strengths\n- Career goals and interests\n- Programme requirements\n\nYou can select up to three choices. Research each programme's requirements and curriculum before making your selection.",
    },
    {
      id: "15",
      category: "programme",
      question: "What are the admission requirements?",
      answer: "General requirements include:\n\n- WASSCE/SSSCE with passes in core subjects\n- Relevant elective subjects for your chosen programme\n- Meeting the minimum grade requirements\n\nSpecific requirements vary by programme. Check the programme details for more information.",
    },
    {
      id: "16",
      category: "declaration",
      question: "Who can be a corroborator?",
      answer: "A corroborator must be a person of high repute who knows you personally. Acceptable corroborators include:\n\n- Member of Clergy\n- Lawyer\n- Teacher/Lecturer\n- Employer\n- Community Leader\n- Senior Public Servant\n\nThe corroborator should also endorse one of your passport photographs.",
    },
    {
      id: "17",
      category: "declaration",
      question: "What happens if I provide false information?",
      answer: "Providing false information is a serious offense. If discovered:\n\n- Your application will be rejected immediately\n- Any admission offer will be withdrawn\n- You may be expelled if already enrolled\n- Legal action may be taken\n\nAlways provide accurate and truthful information.",
    },
    {
      id: "18",
      category: "application",
      question: "How do I track my application status?",
      answer: "You can track your application status from your dashboard. Each application shows its current status:\n\n- Draft: Still being completed\n- Submitted: Awaiting review\n- Under Review: Being evaluated\n- Accepted: Congratulations!\n- Rejected: Not successful\n\nYou'll also receive email notifications for status changes.",
    },
  ];

  const toggleFAQ = (id: string) => {
    setOpenFAQs((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const filteredFAQs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      !searchTerm ||
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const groupedFAQs = filteredFAQs.reduce(
    (acc, faq) => {
      if (!acc[faq.category]) {
        acc[faq.category] = [];
      }
      acc[faq.category].push(faq);
      return acc;
    },
    {} as Record<string, FAQ[]>,
  );

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Help Center</h1>
        <p className="text-gray-600 mt-2">
          Find answers to frequently asked questions and learn how to use the
          application portal.
        </p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search for help topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === category.id
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
              }`}
            >
              <Icon className="h-4 w-4 mr-2" />
              {category.label}
            </button>
          );
        })}
      </div>

      {/* FAQ Sections */}
      <div className="space-y-6">
        {Object.entries(groupedFAQs).length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <HelpCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No results found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search or filter to find what you are looking
              for.
            </p>
          </div>
        ) : (
          Object.entries(groupedFAQs).map(([category, categoryFAQs]) => {
            const categoryInfo = categories.find((c) => c.id === category);
            const CategoryIcon = categoryInfo?.icon || HelpCircle;

            return (
              <div
                key={category}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                  <div className="flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                      <CategoryIcon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {categoryInfo?.label || category}
                    </h2>
                  </div>
                </div>

                <div className="divide-y divide-gray-100">
                  {categoryFAQs.map((faq) => (
                    <div key={faq.id}>
                      <button
                        onClick={() => toggleFAQ(faq.id)}
                        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                      >
                        <span className="text-sm font-medium text-gray-900 pr-4">
                          {faq.question}
                        </span>
                        {openFAQs.includes(faq.id) ? (
                          <ChevronDown className="h-5 w-5 text-gray-400 shrink-0" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
                        )}
                      </button>

                      {openFAQs.includes(faq.id) && (
                        <div className="px-6 pb-4">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Links */}
      <div className="mt-8 bg-blue-600 rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-bold mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => router.push("/dashboard/applications")}
            className="flex items-center p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            <FileText className="h-5 w-5 mr-3" />
            <span className="text-sm font-medium">View My Applications</span>
            <ArrowRight className="h-4 w-4 ml-auto" />
          </button>
          <button
            onClick={() => router.push("/dashboard/payment")}
            className="flex items-center p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            <CreditCard className="h-5 w-5 mr-3" />
            <span className="text-sm font-medium">Start New Application</span>
            <ArrowRight className="h-4 w-4 ml-auto" />
          </button>
        </div>
      </div>

      {/* Contact Section */}
      <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Still Need Help?
        </h2>
        <p className="text-gray-600 mb-6">
          Cannot find what you are looking for? Contact our admissions office for
          assistance.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start p-4 bg-gray-50 rounded-lg">
            <Phone className="h-5 w-5 text-indigo-600 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">Phone</h3>
              <p className="text-sm text-gray-600 mt-1">+233 (0) XX XXX XXXX</p>
              <p className="text-xs text-gray-500 mt-1">
                Mon-Fri, 8:00 AM - 5:00 PM
              </p>
            </div>
          </div>

          <div className="flex items-start p-4 bg-gray-50 rounded-lg">
            <Mail className="h-5 w-5 text-indigo-600 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">Email</h3>
              <p className="text-sm text-gray-600 mt-1">
                admissions@kessben.edu.gh
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Response within 24 hours
              </p>
            </div>
          </div>

          <div className="flex items-start p-4 bg-gray-50 rounded-lg">
            <MapPin className="h-5 w-5 text-indigo-600 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                Visit Us
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Kuntanase Main Campus
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Ashanti Region, Ghana
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Application Steps */}
      <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Application Process Overview
        </h2>
        <div className="space-y-6">
          {[
            {
              step: 1,
              title: "Pay Application Fee",
              description:
                "Select your applicant type and pay the required application fee through our secure payment portal.",
              icon: CreditCard,
            },
            {
              step: 2,
              title: "Fill Personal Details",
              description:
                "Provide your personal information including name, date of birth, nationality, and contact details.",
              icon: User,
            },
            {
              step: 3,
              title: "Add Parent/Guardian Details",
              description:
                "Enter information about your parent, guardian, or next of kin for emergency contact purposes.",
              icon: Shield,
            },
            {
              step: 4,
              title: "Enter Education Details",
              description:
                "Provide your educational background, examination results, and grades for all relevant subjects.",
              icon: GraduationCap,
            },
            {
              step: 5,
              title: "Select Programmes",
              description:
                "Choose up to three programme preferences in order of priority.",
              icon: BookOpen,
            },
            {
              step: 6,
              title: "Complete Declaration",
              description:
                "Agree to the declaration, provide corroborator details, and submit your application.",
              icon: CheckCircle,
            },
          ].map((step) => {
            return (
              <div key={step.step} className="flex items-start">
                <div className="shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-sm font-bold text-indigo-600">
                    {step.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}