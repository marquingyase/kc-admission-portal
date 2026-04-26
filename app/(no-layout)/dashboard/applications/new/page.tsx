"use client";

import { useState, useEffect, useCallback, useMemo, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PersonalDetails from "@/components/application/PersonalDetails";
import Declaration from "@/components/application/Declaration";
import ProgrammeChoices from "@/components/application/ProgrammeChoices";
import EducationDetails from "@/components/application/EducationDetails";
import ParentDetails from "@/components/application/ParentDetails";
import Stepper from "@/components/application/Stepper";
import { AlertCircle, CheckCircle, Save } from "lucide-react";

function ApplyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [stageErrors, setStageErrors] = useState<Record<number, string>>({});
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Use refs to avoid dependency issues
  const currentStepRef = useRef(currentStep);
  const formDataRef = useRef({
    personalDetails: {},
    parentDetails: {},
    education: {},
    programmeChoices: {},
    declaration: {},
  });

  // Update refs when state changes
  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  const [formData, setFormData] = useState({
    personalDetails: {},
    parentDetails: {},
    education: {},
    programmeChoices: {},
    declaration: {},
  });

  // Sync formData to ref
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  // Check payment status before allowing access to form
  useEffect(() => {
    const checkAccess = async () => {
      const savedId = localStorage.getItem("currentApplicationId");
      
      if (!savedId) {
        router.push("/dashboard/payment");
        return;
      }

      try {
        const response = await fetch(`/api/applications/${savedId}`);
        
        if (!response.ok) {
          router.push("/dashboard/payment");
          return;
        }

        const data = await response.json();
        
        // Check if payment is completed
        if (data.application.paymentStatus !== "paid") {
          router.push("/dashboard/payment");
          return;
        }

        // Load application data
        setApplicationId(data.application._id);
        setFormData({
          personalDetails: data.application.personalDetails || {},
          parentDetails: data.application.parentDetails || {},
          education: data.application.education || {},
          programmeChoices: data.application.programmeChoices || {},
          declaration: data.application.declaration || {},
        });

        // Set current step based on last updated stage
        if (data.application.lastUpdatedStage !== undefined) {
          setCurrentStep(data.application.lastUpdatedStage);
        }
        
        setInitialLoading(false);
      } catch (error) {
        console.error("Failed to load application:", error);
        router.push("/dashboard/payment");
      }
    };

    checkAccess();
  }, [router]);

  const steps = useMemo(
    () => [
      {
        id: "personalDetails",
        title: "Personal Details",
        compulsory: [
          "surname",
          "firstName",
          "dateOfBirth",
          "sex",
          "nationality",
          "placeOfBirth",
          "hometown",
          "region",
          "residentialAddress",
          "phone",
          "email",
        ],
      },
      {
        id: "parentDetails",
        title: "Parent/Guardian Details",
        compulsory: ["name", "occupation", "phone", "relationship"],
      },
      {
        id: "education",
        title: "Education & Exam Details",
        compulsory: ["modeOfApplication", "examDetails"],
      },
      {
        id: "programmeChoices",
        title: "Programme Choices",
        compulsory: ["firstChoice"],
      },
      {
        id: "declaration",
        title: "Declaration",
        compulsory: [
          "agreed",
          "signatureDate",
          "corroboratorName",
          "corroboratorAddress",
          "corroboratorPhone",
        ],
      },
    ],
    [],
  );

  const validateStage = useCallback(
    (stageId: string, data: any): { isValid: boolean; missingFields: string[] } => {
      const stage = steps.find((s) => s.id === stageId);
      if (!stage) return { isValid: false, missingFields: [] };

      const missingFields: string[] = [];

      for (const field of stage.compulsory) {
        let value = data[field];

        if (field.includes(".")) {
          const parts = field.split(".");
          value = data[parts[0]]?.[parts[1]];
        }

        if (!value || (typeof value === "string" && value.trim() === "")) {
          missingFields.push(field);
        }
      }

      return {
        isValid: missingFields.length === 0,
        missingFields,
      };
    },
    [steps],
  );

  // FIXED: updateFormData no longer causes infinite loop
  const updateFormData = useCallback((step: string, data: any) => {
    setFormData((prev) => {
      // Deep comparison to prevent unnecessary updates
      const prevData = prev[step as keyof typeof prev];
      if (JSON.stringify(prevData) === JSON.stringify(data)) {
        return prev; // Return same reference if no change
      }
      return { ...prev, [step]: data };
    });
    
    // Clear error for current step
    setStageErrors((prev) => {
      const step = currentStepRef.current;
      if (!prev[step]) return prev;
      const newErrors = { ...prev };
      delete newErrors[step];
      return newErrors;
    });
  }, []); // Empty dependency array - uses refs instead

  const submitStage = async (): Promise<boolean> => {
    if (!applicationId) return false;

    const currentStepId = steps[currentStep].id;
    const currentStageData = formData[currentStepId as keyof typeof formData];

    // Validate compulsory fields
    const { isValid, missingFields } = validateStage(currentStepId, currentStageData);
    
    if (!isValid) {
      const fieldNames = missingFields.map(field => 
        field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
      ).join(', ');
      
      setStageErrors({
        ...stageErrors,
        [currentStep]: `Please fill in the following required fields: ${fieldNames}`,
      });
      return false;
    }

    setLoading(true);
    setSaveStatus("saving");
    setStageErrors({ ...stageErrors, [currentStep]: "" });

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          [currentStepId]: currentStageData,
          stage: currentStep + 1,
          lastUpdatedStage: currentStep,
        }),
      });

      if (response.ok) {
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 2000);
        return true;
      } else {
        const error = await response.json();
        setStageErrors({
          ...stageErrors,
          [currentStep]:
            error.message || "Failed to save stage. Please try again.",
        });
        setSaveStatus("error");
        return false;
      }
    } catch (error) {
      console.error("Failed to save stage:", error);
      setStageErrors({
        ...stageErrors,
        [currentStep]: "Network error. Please check your connection.",
      });
      setSaveStatus("error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    const success = await submitStage();
    if (success && currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStepClick = async (stepIndex: number) => {
    if (stepIndex <= currentStep) {
      setCurrentStep(stepIndex);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    
    const currentStageId = steps[currentStep].id;
    const currentStageData = formData[currentStageId as keyof typeof formData];
    const { isValid } = validateStage(currentStageId, currentStageData);
    
    if (isValid) {
      setCurrentStep(stepIndex);
    } else {
      setStageErrors({
        ...stageErrors,
        [currentStep]: "Please complete the current step before proceeding.",
      });
    }
  };

  const handleSubmitFinal = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to submit your application? You won't be able to make changes after submission."
    );
    
    if (!confirmed) return;

    // Save all data first
    const success = await submitStage();
    if (!success) return;

    setLoading(true);
    try {
      const response = await fetch(
        `/api/applications/${applicationId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            submittedAt: new Date(),
            applicationStatus: "submitted",
          }),
        },
      );

      if (response.ok) {
        localStorage.removeItem("currentApplicationId");
        router.push("/dashboard/applications?success=true");
      } else {
        const error = await response.json();
        setStageErrors({
          ...stageErrors,
          [currentStep]: error.message || "Failed to submit application.",
        });
      }
    } catch (error) {
      setStageErrors({
        ...stageErrors,
        [currentStep]: "Network error. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // FIXED: Use refs to avoid dependency on currentStep and formData
  const handleValidation = useCallback((isValid: boolean) => {
    const step = currentStepRef.current;
    setStageErrors((prev) => {
      if (!isValid) {
        const errorMsg = "Please fill in all required fields.";
        if (prev[step] === errorMsg) return prev;
        return { ...prev, [step]: errorMsg };
      } else {
        if (!prev[step]) return prev;
        const newErrors = { ...prev };
        delete newErrors[step];
        return newErrors;
      }
    });
  }, []); // Empty dependency - uses refs

  // FIXED: Create stable step props that doesn't cause re-renders
  const stepPropsMap = useRef<Record<number, any>>({});

  const getCurrentStepProps = useCallback(() => {
    const step = currentStep;
    const stepId = steps[step].id;
    
    // Create or reuse props for this step
    if (!stepPropsMap.current[step]) {
      stepPropsMap.current[step] = {
        onUpdate: (data: any) => updateFormData(stepId, data),
        initialData: formData[stepId as keyof typeof formData],
        onValidate: handleValidation,
      };
    } else {
      // Update only initialData
      stepPropsMap.current[step] = {
        ...stepPropsMap.current[step],
        initialData: formData[stepId as keyof typeof formData],
      };
    }
    
    return stepPropsMap.current[step];
  }, [currentStep, formData, updateFormData, handleValidation, steps]);

  const renderStep = () => {
    const props = getCurrentStepProps();

    switch (currentStep) {
      case 0:
        return <PersonalDetails {...props} />;
      case 1:
        return <ParentDetails {...props} />;
      case 2:
        return <EducationDetails {...props} />;
      case 3:
        return <ProgrammeChoices {...props} />;
      case 4:
        return <Declaration {...props} />;
      default:
        return null;
    }
  };

  const isStageValid = () => {
    const currentStageId = steps[currentStep].id;
    const currentStageData = formData[currentStageId as keyof typeof formData];
    const { isValid } = validateStage(currentStageId, currentStageData);
    return isValid;
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="p-4 sm:p-6 bg-gradient-to-r from-blue-700 to-blue-900">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Kessben University College Application
                </h1>
                <p className="text-blue-100 text-sm mt-1">
                  Online Application Form
                </p>
              </div>
              {saveStatus === "saving" && (
                <div className="flex items-center text-blue-100 text-sm">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-100 mr-2"></div>
                  Saving...
                </div>
              )}
              {saveStatus === "saved" && (
                <div className="flex items-center text-green-300 text-sm">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Saved
                </div>
              )}
            </div>
            {applicationId && (
              <p className="text-blue-100 text-xs mt-2">
                Application Number: {applicationId.slice(-8).toUpperCase()}
              </p>
            )}
          </div>

          {/* Stepper */}
          <Stepper
            steps={steps.map((s) => s.title)}
            currentStep={currentStep}
            onStepClick={handleStepClick}
          />

          {/* Form Content */}
          <div className="p-4 sm:p-6">
            {renderStep()}

            {/* Error Messages */}
            {stageErrors[currentStep] && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                  {stageErrors[currentStep]}
                </p>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row sm:justify-between mt-8 pt-6 border-t gap-4">
              <button
                onClick={handleBack}
                disabled={currentStep === 0 || loading}
                className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors order-2 sm:order-1"
              >
                Back
              </button>

              <div className="flex gap-3 order-1 sm:order-2">
                {currentStep < steps.length - 1 ? (
                  <button
                    onClick={handleNext}
                    disabled={loading || !isStageValid()}
                    className="flex-1 sm:flex-none px-6 py-2.5 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save & Continue
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitFinal}
                    disabled={loading || !isStageValid()}
                    className="flex-1 sm:flex-none px-6 py-2.5 text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Submit Application
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="mt-6">
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>Application Progress</span>
                <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentStep + 1) / steps.length) * 100}%`,
                  }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">
                Stage {currentStep + 1} of {steps.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main page component with Suspense boundary
export default function ApplyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading application form...</p>
        </div>
      </div>
    }>
      <ApplyPageContent />
    </Suspense>
  );
}