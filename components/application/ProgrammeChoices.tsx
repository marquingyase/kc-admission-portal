// components/application/ProgrammeChoices.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { AlertCircle, CheckCircle } from "lucide-react";

interface ProgrammeChoicesProps {
  onUpdate: (data: any) => void;
  initialData?: any;
  onValidate?: (isValid: boolean) => void;
}

const programmes: Record<string, { name: string; options: string[] }> = {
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

const FINANCING_OPTIONS = [
  "Student Loan Trust",
  "Study Leave",
  "Self Financing",
  "Other",
];

const STREAM_OPTIONS = [
  "Regular (Full-time) at Kuntanase Main Campus",
  "Weekend at Kumasi City Campus",
];

const HEARD_FROM_OPTIONS = [
  "TV",
  "Radio",
  "Student/Staff of KC",
  "Newspaper",
  "MOGPA",
  "Other",
];

const REQUIRED_FIELDS = ["firstChoice"];

export default function ProgrammeChoices({
  onUpdate,
  initialData,
  onValidate,
}: ProgrammeChoicesProps) {
  const [formData, setFormData] = useState(() => ({
    firstChoice: { code: "", option: "" },
    secondChoice: { code: "", option: "" },
    thirdChoice: { code: "", option: "" },
    financing: "",
    preferredStream: "",
    howDidYouHear: "",
    ...initialData,
  }));

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Use refs to prevent infinite loops
  const isInitialMount = useRef(true);
  const prevFormDataRef = useRef(formData);
  const onUpdateRef = useRef(onUpdate);
  const onValidateRef = useRef(onValidate);

  // Keep refs updated
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    onValidateRef.current = onValidate;
  }, [onValidate]);

  // Only sync initialData on first mount
  useEffect(() => {
    if (isInitialMount.current && initialData && Object.keys(initialData).length > 0) {
      setFormData(prev => ({
        ...prev,
        ...initialData,
        // Ensure nested objects are properly merged
        firstChoice: { ...prev.firstChoice, ...initialData.firstChoice },
        secondChoice: { ...prev.secondChoice, ...initialData.secondChoice },
        thirdChoice: { ...prev.thirdChoice, ...initialData.thirdChoice },
      }));
    }
    isInitialMount.current = false;
  }, []);

  // Call onUpdate only when formData actually changes
  useEffect(() => {
    if (isInitialMount.current) return;

    const dataToUpdate = {
      firstChoice: formData.firstChoice,
      secondChoice: formData.secondChoice,
      thirdChoice: formData.thirdChoice,
      financing: formData.financing,
      preferredStream: formData.preferredStream,
      howDidYouHear: formData.howDidYouHear,
    };

    const prevStr = JSON.stringify(prevFormDataRef.current);
    const currentStr = JSON.stringify(dataToUpdate);

    if (prevStr !== currentStr) {
      prevFormDataRef.current = dataToUpdate;
      onUpdateRef.current(dataToUpdate);
    }
  }, [formData]);

  // Validate and notify parent
  useEffect(() => {
    if (isInitialMount.current) return;

    const isValid = REQUIRED_FIELDS.every((field) => {
      if (field === "firstChoice") {
        return !!formData.firstChoice.code;
      }
      return true;
    });

    onValidateRef.current?.(isValid);
  }, [formData]);

  const validateFirstChoice = useCallback((code: string): string => {
    if (!code) {
      return "Please select your first choice programme";
    }
    return "";
  }, []);

  const handleChoiceChange = useCallback((level: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [level]: { 
        ...prev[level as keyof typeof prev] as any, 
        [field]: value,
        // Reset option when code changes
        ...(field === "code" ? { option: "" } : {}),
      },
    }));

    // Validate if touched
    setTouched(prev => {
      if (prev[level] && level === "firstChoice" && field === "code") {
        setErrors(prevErrors => {
          const error = validateFirstChoice(value);
          if (error) {
            return { ...prevErrors, firstChoice: error };
          } else {
            const newErrors = { ...prevErrors };
            delete newErrors.firstChoice;
            return newErrors;
          }
        });
      }
      return prev;
    });
  }, [validateFirstChoice]);

  const handleBlur = useCallback((field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    
    if (field === "firstChoice") {
      const error = validateFirstChoice(formData.firstChoice.code);
      setErrors(prev => {
        if (error) {
          return { ...prev, firstChoice: error };
        } else {
          const newErrors = { ...prev };
          delete newErrors.firstChoice;
          return newErrors;
        }
      });
    }
  }, [formData.firstChoice.code, validateFirstChoice]);

  const handleOtherFieldChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const getOptions = useCallback((code: string): string[] => {
    return programmes[code]?.options || [];
  }, []);

  const getProgrammeName = useCallback((code: string): string => {
    return programmes[code]?.name || "";
  }, []);

  const isFirstChoiceValid = !!formData.firstChoice.code;

  const selectClassName = useCallback((hasError: boolean = false) => {
    const baseClasses = "w-full px-3 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors";
    const errorClasses = "border-red-500 bg-red-50";
    const normalClasses = "border-gray-300";
    return `${baseClasses} ${hasError ? errorClasses : normalClasses}`;
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Programme Preferences
        </h2>
        {isFirstChoiceValid ? (
          <span className="text-sm text-green-600 flex items-center">
            <CheckCircle className="w-4 h-4 mr-1" />
            Programme selected
          </span>
        ) : (
          <span className="text-sm text-yellow-600 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1" />
            First choice required
          </span>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-800">
              Programme Selection Guide
            </p>
            <p className="text-sm text-blue-700 mt-1">
              Select your programmes in order of preference. Only the first choice is required, 
              but you may select up to two additional choices to increase your chances of admission.
            </p>
          </div>
        </div>
      </div>

      {/* First Choice */}
      <div
        className={`border rounded-lg p-6 transition-colors ${
          errors.firstChoice
            ? "border-red-300 bg-red-50"
            : isFirstChoiceValid
            ? "border-green-200 bg-green-50"
            : "border-gray-200"
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-800">
            First Choice <span className="text-red-600">*</span>
          </h3>
          {formData.firstChoice.code && (
            <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border">
              {formData.firstChoice.code}
            </span>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Programme
            </label>
            <select
              value={formData.firstChoice.code}
              onChange={(e) =>
                handleChoiceChange("firstChoice", "code", e.target.value)
              }
              onBlur={() => handleBlur("firstChoice")}
              className={selectClassName(!!errors.firstChoice)}
              required
            >
              <option value="">Select Programme</option>
              {Object.entries(programmes).map(([code, programme]) => (
                <option key={code} value={code}>
                  {code}. {programme.name}
                </option>
              ))}
            </select>
          </div>

          {getOptions(formData.firstChoice.code).length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Option/Specialization
              </label>
              <select
                value={formData.firstChoice.option}
                onChange={(e) =>
                  handleChoiceChange("firstChoice", "option", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Option (if applicable)</option>
                {getOptions(formData.firstChoice.code).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {errors.firstChoice && (
          <p className="mt-2 text-sm text-red-600 flex items-center">
            <AlertCircle className="h-4 w-4 mr-1" />
            {errors.firstChoice}
          </p>
        )}

        {formData.firstChoice.code && (
          <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Selected:</span>{" "}
              {getProgrammeName(formData.firstChoice.code)}
              {formData.firstChoice.option && ` - ${formData.firstChoice.option}`}
            </p>
          </div>
        )}
      </div>

      {/* Second Choice (Optional) */}
      <div className="border rounded-lg p-6 border-gray-200 hover:border-blue-200 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-800">
            Second Choice{" "}
            <span className="text-sm text-gray-500 font-normal">(Optional)</span>
          </h3>
          {formData.secondChoice.code && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {formData.secondChoice.code}
            </span>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Programme
            </label>
            <select
              value={formData.secondChoice.code}
              onChange={(e) =>
                handleChoiceChange("secondChoice", "code", e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Programme</option>
              {Object.entries(programmes).map(([code, programme]) => (
                <option key={code} value={code}>
                  {code}. {programme.name}
                </option>
              ))}
            </select>
          </div>

          {getOptions(formData.secondChoice.code).length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Option/Specialization
              </label>
              <select
                value={formData.secondChoice.option}
                onChange={(e) =>
                  handleChoiceChange("secondChoice", "option", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Option</option>
                {getOptions(formData.secondChoice.code).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {formData.secondChoice.code && formData.secondChoice.code === formData.firstChoice.code && (
          <p className="mt-2 text-sm text-yellow-600 flex items-center">
            <AlertCircle className="h-4 w-4 mr-1" />
            This is the same as your first choice. Consider selecting a different programme.
          </p>
        )}
      </div>

      {/* Third Choice (Optional) */}
      <div className="border rounded-lg p-6 border-gray-200 hover:border-blue-200 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-800">
            Third Choice{" "}
            <span className="text-sm text-gray-500 font-normal">(Optional)</span>
          </h3>
          {formData.thirdChoice.code && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {formData.thirdChoice.code}
            </span>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Programme
            </label>
            <select
              value={formData.thirdChoice.code}
              onChange={(e) =>
                handleChoiceChange("thirdChoice", "code", e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Programme</option>
              {Object.entries(programmes).map(([code, programme]) => (
                <option key={code} value={code}>
                  {code}. {programme.name}
                </option>
              ))}
            </select>
          </div>

          {getOptions(formData.thirdChoice.code).length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Option/Specialization
              </label>
              <select
                value={formData.thirdChoice.option}
                onChange={(e) =>
                  handleChoiceChange("thirdChoice", "option", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Option</option>
                {getOptions(formData.thirdChoice.code).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {formData.thirdChoice.code && 
          (formData.thirdChoice.code === formData.firstChoice.code || 
           formData.thirdChoice.code === formData.secondChoice.code) && (
          <p className="mt-2 text-sm text-yellow-600 flex items-center">
            <AlertCircle className="h-4 w-4 mr-1" />
            This programme is already selected in another choice.
          </p>
        )}
      </div>

      {/* Additional Information */}
      <div className="border rounded-lg p-6 border-gray-200">
        <h3 className="text-lg font-medium text-gray-800 mb-4">
          Additional Information
        </h3>
        
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              How will you finance your studies?
            </label>
            <select
              value={formData.financing}
              onChange={(e) => handleOtherFieldChange("financing", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select financing option</option>
              {FINANCING_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preferred Stream/Session
            </label>
            <select
              value={formData.preferredStream}
              onChange={(e) => handleOtherFieldChange("preferredStream", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select preferred stream</option>
              {STREAM_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              How did you hear about us?
            </label>
            <select
              value={formData.howDidYouHear}
              onChange={(e) => handleOtherFieldChange("howDidYouHear", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select source</option>
              {HEARD_FROM_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Selected Programmes Summary */}
      {(formData.firstChoice.code || formData.secondChoice.code || formData.thirdChoice.code) && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            Your Programme Choices Summary
          </h4>
          <div className="space-y-2">
            {formData.firstChoice.code && (
              <div className="flex items-center text-sm">
                <span className="w-24 text-gray-500">1st Choice:</span>
                <span className="font-medium text-gray-900">
                  {getProgrammeName(formData.firstChoice.code)}
                  {formData.firstChoice.option && ` (${formData.firstChoice.option})`}
                </span>
              </div>
            )}
            {formData.secondChoice.code && (
              <div className="flex items-center text-sm">
                <span className="w-24 text-gray-500">2nd Choice:</span>
                <span className="font-medium text-gray-900">
                  {getProgrammeName(formData.secondChoice.code)}
                  {formData.secondChoice.option && ` (${formData.secondChoice.option})`}
                </span>
              </div>
            )}
            {formData.thirdChoice.code && (
              <div className="flex items-center text-sm">
                <span className="w-24 text-gray-500">3rd Choice:</span>
                <span className="font-medium text-gray-900">
                  {getProgrammeName(formData.thirdChoice.code)}
                  {formData.thirdChoice.option && ` (${formData.thirdChoice.option})`}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}