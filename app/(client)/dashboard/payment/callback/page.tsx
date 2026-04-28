"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PaymentCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  const [status, setStatus] = useState<"verifying" | "success" | "failed">(
    reference ? "verifying" : "failed",
  );
  const [message, setMessage] = useState(
    reference ? "Verifying your payment..." : "No payment reference found",
  );

  useEffect(() => {
    if (!reference) {
      return;
    }

    const verifyPayment = async (reference: string) => {
      try {
        const response = await fetch(`/api/payments/verify/${reference}`);
        const data = await response.json();

        if (data.status === "success") {
          setStatus("success");
          setMessage("Payment successful! Redirecting to your application...");

          // Store application ID
          if (data.applicationId) {
            localStorage.setItem("currentApplicationId", data.applicationId);
          }

          // Redirect to application
          setTimeout(() => {
            router.push("/dashboard/applications/new");
          }, 3000);
        } else {
          setStatus("failed");
          setMessage(data.error || "Payment verification failed");
        }
      } catch (error) {
        setStatus("failed");
        setMessage("Failed to verify payment");
      }
    };

    verifyPayment(reference);
  }, [reference, router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        {status === "verifying" && (
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Verifying Payment
            </h2>
            <p className="text-gray-600">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Payment Successful
            </h2>
            <p className="text-gray-600">{message}</p>
          </div>
        )}

        {status === "failed" && (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Payment Failed
            </h2>
            <p className="text-gray-600 mb-4">{message}</p>
            <button
              onClick={() => router.push("/dashboard/payment")}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
