"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/authClient";
import PaystackPop from '@paystack/inline-js'

interface PaymentConfig {
  amount: number;
  currency: string;
  label: string;
  applicationType: "ghanaian" | "foreign";
}

export default function PaymentPage() {
  const router = useRouter();
  const { data } = useSession();
  const [selectedType, setSelectedType] = useState<
    "ghanaian" | "foreign" | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const paymentConfigs: Record<string, PaymentConfig> = {
    ghanaian: {
      amount: 200, // GHS 200 for Ghanaian applicants
      currency: "GHS",
      label: "Ghanaian Applicant - Application Fee",
      applicationType: "ghanaian",
    },
    foreign: {
      amount: 100, // USD 100 for foreign applicants
      currency: "USD",
      label: "Foreign Applicant - Application Fee",
      applicationType: "foreign",
    },
  };

  const handlePayment = async () => {
    if (!selectedType) {
      setError("Please select your applicant type");
      return;
    }

    if (!data?.user) {
      setError("Please login to continue");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Step 1: Initialize payment with backend
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicantType: selectedType,
          email: data.user.email,
          name: data.user.name,
        }),
      });

      const results = await response.json();

      if (!response.ok) {
        throw new Error(results.error || "Failed to initialize payment");
      }

      // Step 2: Initialize Paystack payment
      const paystackConfig = {
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!,
        email: data.user.email!,
        amount: results.paymentDetails.amount * 100,
        currency: results.paymentDetails.currency,
        ref: results.paymentDetails.reference,
        metadata: {
          custom_fields: [
            {
              display_name: "User ID",
              variable_name: "userId",
              value: data.user.id,
            },
            {
              display_name: "Applicant Type",
              variable_name: "applicantType",
              value: selectedType,
            },
            {
              display_name: "Payment ID",
              variable_name: "paymentId",
              value: results.paymentDetails.paymentId,
            },
          ],
        },
        callback: async (response: any) => {
          // Verify payment on success
          await verifyPayment(response.reference);
        },
        onClose: () => {
          setLoading(false);
          setError("Payment cancelled");
        },
      };

      // Load Paystack inline script
      const paystack = new PaystackPop();
      paystack.newTransaction(paystackConfig);
    } catch (err: any) {
      setError(err.message || "Payment initialization failed");
      setLoading(false);
    }
  };

  const verifyPayment = async (reference: string) => {
    try {
      const response = await fetch(`/api/payments/verify/${reference}`);
      const data = await response.json();

      if (response.ok && data.status === "success") {
        setSuccess(true);
        setLoading(false);

        // Store application ID in localStorage
        if (data.applicationId) {
          localStorage.setItem("currentApplicationId", data.applicationId);
        }

        // Redirect to application page after 3 seconds
        setTimeout(() => {
          router.push("/dashboard/applications");
        }, 3000);
      } else {
        setError("Payment verification failed. Please contact support.");
        setLoading(false);
      }
    } catch (err) {
      setError("Failed to verify payment");
      setLoading(false);
    }
  };

  // if (status === "loading") {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center">
  //       <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-700 p-6">
            <h1 className="text-2xl font-bold text-white">
              Application Payment
            </h1>
            <p className="text-blue-100 mt-2">
              Pay your application fee to continue
            </p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="p-6 bg-green-50 border-b border-green-200">
              <div className="flex items-center">
                <svg
                  className="w-6 h-6 text-green-600 mr-3"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <div>
                  <h3 className="text-lg font-medium text-green-800">
                    Payment Successful!
                  </h3>
                  <p className="text-green-600 mt-1">
                    Redirecting to your application form...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border-b border-red-200">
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

          {/* Payment Selection */}
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Select Applicant Type
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* Ghanaian Applicant */}
              <button
                onClick={() => setSelectedType("ghanaian")}
                disabled={loading}
                className={`p-6 rounded-lg border-2 transition-all ${
                  selectedType === "ghanaian"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300"
                } ${loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">
                    Ghanaian Applicant
                  </h3>
                  {selectedType === "ghanaian" && (
                    <svg
                      className="w-6 h-6 text-blue-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-2">GHS 200</p>
                <p className="text-sm text-gray-500">
                  Application fee for Ghanaian citizens
                </p>
                <ul className="mt-3 space-y-1">
                  <li className="text-xs text-gray-500 flex items-center">
                    <svg
                      className="w-4 h-4 mr-1 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Mobile Money accepted
                  </li>
                  <li className="text-xs text-gray-500 flex items-center">
                    <svg
                      className="w-4 h-4 mr-1 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Bank transfer available
                  </li>
                </ul>
              </button>

              {/* Foreign Applicant */}
              <button
                onClick={() => setSelectedType("foreign")}
                disabled={loading}
                className={`p-6 rounded-lg border-2 transition-all ${
                  selectedType === "foreign"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300"
                } ${loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">
                    Foreign Applicant
                  </h3>
                  {selectedType === "foreign" && (
                    <svg
                      className="w-6 h-6 text-blue-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-2">$100</p>
                <p className="text-sm text-gray-500">
                  Application fee for international students
                </p>
                <ul className="mt-3 space-y-1">
                  <li className="text-xs text-gray-500 flex items-center">
                    <svg
                      className="w-4 h-4 mr-1 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Card payment accepted
                  </li>
                  <li className="text-xs text-gray-500 flex items-center">
                    <svg
                      className="w-4 h-4 mr-1 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    International payments supported
                  </li>
                </ul>
              </button>
            </div>

            {/* Payment Button */}
            <button
              onClick={handlePayment}
              disabled={!selectedType || loading}
              className="w-full py-3 px-6 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing Payment...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                  Pay{" "}
                  {selectedType === "ghanaian"
                    ? `GHS ${paymentConfigs.ghanaian.amount}`
                    : `$${paymentConfigs.foreign.amount}`}
                </>
              )}
            </button>

            {/* Security Notice */}
            <div className="mt-6 flex items-center justify-center text-sm text-gray-500">
              <svg
                className="w-5 h-5 mr-2 text-green-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Secured by Paystack
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
