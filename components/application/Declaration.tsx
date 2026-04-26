"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { AlertCircle, CheckCircle, Info, Shield } from "lucide-react";
import { DeclarationFormData } from "@/types";

interface DeclarationProps {
  onUpdate: (data: DeclarationFormData) => void;
  initialData?: Partial<DeclarationFormData>;
  onValidate?: (isValid: boolean) => void;
}

const REQUIRED_FIELDS = [
  "agreed",
  "signatureDate",
  "corroboratorName",
  "corroboratorAddress",
  "corroboratorPhone",
];

export default function Declaration({
  onUpdate,
  initialData,
  onValidate,
}: DeclarationProps) {
  const [formData, setFormData] = useState<DeclarationFormData>(() => ({
    agreed: false,
    signatureDate: "",
    corroboratorName: "",
    corroboratorAddress: "",
    corroboratorPhone: "",
    feePaymentConfirmed: false,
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
    if (
      isInitialMount.current &&
      initialData &&
      Object.keys(initialData).length > 0
    ) {
      setFormData((prev: DeclarationFormData) => ({
        ...prev,
        ...initialData,
      }));
    }
    isInitialMount.current = false;
  }, [initialData]);

  // Call onUpdate only when formData actually changes
  useEffect(() => {
    if (isInitialMount.current) return;

    const prevStr = JSON.stringify(prevFormDataRef.current);
    const currentStr = JSON.stringify(formData);

    if (prevStr !== currentStr) {
      prevFormDataRef.current = formData;
      onUpdateRef.current(formData);
    }
  }, [formData]);

  const validateField = useCallback(
    (name: string, value: string | boolean | undefined): string => {
      if (REQUIRED_FIELDS.includes(name)) {
        if (name === "agreed") {
          if (!value) {
            return "You must agree to the declaration to proceed";
          }
          return "";
        }

        if (!value || (typeof value === "string" && value.trim() === "")) {
          const fieldNames: Record<string, string> = {
            signatureDate: "Signature date",
            corroboratorName: "Corroborator's full name",
            corroboratorAddress: "Corroborator's address",
            corroboratorPhone: "Corroborator's phone number",
          };
          return `${fieldNames[name] || name} is required`;
        }
      }

      if (
        name === "corroboratorPhone" &&
        value &&
        typeof value === "string" &&
        !/^(\+233|0)[0-9]{9}$/.test(value.replace(/\s/g, ""))
      ) {
        return "Please enter a valid Ghanaian phone number (e.g., 024XXXXXXX or +233XXXXXXXXX)";
      }

      return "";
    },
    [],
  );

  // Validate and notify parent
  useEffect(() => {
    if (isInitialMount.current) return;

    const validationResults = REQUIRED_FIELDS.map((field) => {
      const value = formData[field as keyof typeof formData];
      return !validateField(field, value);
    });

    const isValid = validationResults.every(Boolean);
    onValidateRef.current?.(isValid);
  }, [formData, validateField]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, type } = e.target;
      const value =
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : e.target.value;

      setFormData((prev) => ({ ...prev, [name]: value }));

      // Validate immediately if already touched
      setTouched((prev) => {
        if (prev[name]) {
          setErrors((prevErrors) => {
            const error = validateField(name, value);
            if (error) {
              return { ...prevErrors, [name]: error };
            } else {
              const newErrors = { ...prevErrors };
              delete newErrors[name];
              return newErrors;
            }
          });
        }
        return prev;
      });
    },
    [validateField],
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      setTouched((prev) => ({ ...prev, [name]: true }));

      const error = validateField(name, value);
      setErrors((prev) => {
        if (error) {
          return { ...prev, [name]: error };
        } else {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        }
      });
    },
    [validateField],
  );

  const handleCheckboxChange = useCallback(
    (name: string, checked: boolean) => {
      setFormData((prev) => ({ ...prev, [name]: checked }));

      setTouched((prev) => ({ ...prev, [name]: true }));

      const error = validateField(name, checked);
      setErrors((prev) => {
        if (error) {
          return { ...prev, [name]: error };
        } else {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        }
      });
    },
    [validateField],
  );

  const getFieldError = useCallback(
    (fieldName: string): string => {
      return touched[fieldName] ? errors[fieldName] || "" : "";
    },
    [touched, errors],
  );

  const isFieldInvalid = useCallback(
    (fieldName: string): boolean => {
      return touched[fieldName] && !!errors[fieldName];
    },
    [touched, errors],
  );

  const inputClassName = useCallback(
    (fieldName: string, extraClasses: string = "") => {
      const baseClasses =
        "w-full px-3 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors";
      const errorClasses = "border-red-500 bg-red-50";
      const normalClasses = "border-gray-300";
      return `${baseClasses} ${isFieldInvalid(fieldName) ? errorClasses : normalClasses} ${extraClasses}`;
    },
    [isFieldInvalid],
  );

  // Calculate validation status
  const allFieldsValid = REQUIRED_FIELDS.every((field) => {
    const value = formData[field as keyof typeof formData];
    return !validateField(field, value);
  });

  const completedCount = REQUIRED_FIELDS.filter((field) => {
    const value = formData[field as keyof typeof formData];
    return !validateField(field, value);
  }).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Declaration & Confirmation
        </h2>
        {allFieldsValid ? (
          <span className="text-sm text-green-600 flex items-center">
            <CheckCircle className="w-4 h-4 mr-1" />
            All sections completed
          </span>
        ) : (
          <span className="text-sm text-yellow-600 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1" />
            {REQUIRED_FIELDS.length - completedCount} field(s) remaining
          </span>
        )}
      </div>

      {/* Warning Notice */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-yellow-800">
              Important Notice
            </p>
            <p className="text-sm text-yellow-700 mt-1">
              By submitting this application, you declare that all information
              provided is true and accurate. Any false information may result in
              immediate disqualification or withdrawal of admission.
            </p>
          </div>
        </div>
      </div>

      {/* Applicant Declaration */}
      <div
        className={`border rounded-lg p-6 transition-colors ${
          errors.agreed
            ? "border-red-300 bg-red-50"
            : formData.agreed
              ? "border-green-200 bg-green-50"
              : "border-gray-200"
        }`}
      >
        <div className="flex items-center mb-4">
          <Shield className="h-5 w-5 text-blue-600 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">
            Applicant&apos;s Declaration
          </h3>
        </div>

        <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg mb-4">
          <div className="flex items-start">
            <Info className="h-5 w-5 text-gray-400 mr-2 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm text-gray-700 font-medium mb-2">
                Declaration Statement
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                I hereby declare that the information provided by me in this
                application is true, complete, and correct to the best of my
                knowledge. I understand that any false or misleading information
                may result in the rejection of my application, withdrawal of any
                offer of admission, or expulsion from Kessben University College
                if discovered at a later date.
              </p>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                I further understand that submission of this application does
                not guarantee admission, and that admission is subject to
                meeting all requirements and availability of space in the chosen
                programme.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                name="agreed"
                checked={formData.agreed}
                onChange={(e) =>
                  handleCheckboxChange("agreed", e.target.checked)
                }
                className="h-4 w-4 text-blue-600 mt-1 rounded focus:ring-blue-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">
                  I agree to the declaration{" "}
                  <span className="text-red-600">*</span>
                </span>
                <p className="text-xs text-gray-500 mt-1">
                  You must agree to the declaration before submitting your
                  application
                </p>
              </div>
            </label>
            {getFieldError("agreed") && (
              <p className="mt-2 text-sm text-red-600 flex items-center ml-7">
                <AlertCircle className="h-4 w-4 mr-1" />
                {getFieldError("agreed")}
              </p>
            )}
            {formData.agreed && !errors.agreed && (
              <p className="mt-2 text-sm text-green-600 flex items-center ml-7">
                <CheckCircle className="h-4 w-4 mr-1" />
                Declaration accepted
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Signature Date <span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              name="signatureDate"
              value={formData.signatureDate}
              onChange={handleChange}
              onBlur={handleBlur}
              max={new Date().toISOString().split("T")[0]}
              className={inputClassName("signatureDate", "md:w-1/2")}
              required
            />
            {getFieldError("signatureDate") && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {getFieldError("signatureDate")}
              </p>
            )}
            {formData.signatureDate && !errors.signatureDate && (
              <p className="mt-1 text-xs text-gray-500">
                Today&apos;s date will serve as your electronic signature
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Corroborator Section */}
      <div className="border rounded-lg p-6 border-gray-200">
        <div className="flex items-center mb-4">
          <Shield className="h-5 w-5 text-indigo-600 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">
            Corroborative Declaration
          </h3>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-start">
            <Info className="h-5 w-5 text-blue-600 mr-2 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-800">
                Who can be a Corroborator?
              </p>
              <p className="text-sm text-blue-700 mt-1">
                This section must be completed by a person of high repute who
                knows you personally. Acceptable corroborators include: Member
                of Clergy, Lawyer, Teacher/Lecturer, Employer, Community Leader,
                or Senior Public Servant.
              </p>
              <p className="text-sm text-blue-700 mt-1">
                The corroborator should also endorse one of your passport
                photographs by signing and dating the back of it.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Corroborator&apos;s Full Name{" "}
              <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              name="corroboratorName"
              value={formData.corroboratorName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter corroborator's full name"
              className={inputClassName("corroboratorName")}
              required
            />
            {getFieldError("corroboratorName") && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {getFieldError("corroboratorName")}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Corroborator&apos;s Address{" "}
              <span className="text-red-600">*</span>
            </label>
            <textarea
              name="corroboratorAddress"
              value={formData.corroboratorAddress}
              onChange={handleChange}
              onBlur={handleBlur}
              rows={3}
              placeholder="Enter corroborator's full residential or postal address"
              className={inputClassName("corroboratorAddress")}
              required
            />
            {getFieldError("corroboratorAddress") && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {getFieldError("corroboratorAddress")}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Include full address including city, region, and digital address
              if available
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Corroborator&apos;s Phone Number{" "}
              <span className="text-red-600">*</span>
            </label>
            <input
              type="tel"
              name="corroboratorPhone"
              value={formData.corroboratorPhone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="024XXXXXXX or +233XXXXXXXXX"
              className={inputClassName("corroboratorPhone", "md:w-1/2")}
              required
            />
            {getFieldError("corroboratorPhone") && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {getFieldError("corroboratorPhone")}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              A valid Ghanaian phone number is required for verification
              purposes
            </p>
          </div>
        </div>
      </div>

      {/* Application Fee Information */}
      <div className="bg-emerald-50 border border-green-200 rounded-lg p-6">
        <h4 className="font-semibold text-green-800 mb-3 flex items-center">
          <Info className="h-5 w-5 mr-2" />
          Application Fee Status
        </h4>

        <div className="bg-white border border-green-100 rounded-lg p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Ghanaian Applicants
              </p>
              <p className="text-2xl font-bold text-green-700">GH₵200.00</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                International Applicants
              </p>
              <p className="text-2xl font-bold text-green-700">$100.00</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-green-700 mb-4">
          Application fees are non-refundable and must be paid before your
          application can be processed. Payment can be made via Mobile Money,
          Bank Transfer, or Debit/Credit Card through our secure payment portal.
        </p>

        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.feePaymentConfirmed}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                feePaymentConfirmed: e.target.checked,
              }))
            }
            className="h-4 w-4 text-green-600 mt-1 rounded focus:ring-green-500"
          />
          <div>
            <span className="text-sm font-medium text-green-800">
              I confirm that I have paid the application fee
            </span>
            <p className="text-xs text-green-600 mt-1">
              Your application has been linked to your payment. If you
              haven&apos;t paid yet, you can complete the payment before
              submitting.
            </p>
          </div>
        </label>
      </div>

      {/* Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">
          Declaration Summary
        </h4>
        <div className="space-y-2">
          <div className="flex items-center text-sm">
            <span className="w-32 text-gray-500">Declaration:</span>
            {formData.agreed ? (
              <span className="text-green-600 flex items-center">
                <CheckCircle className="h-4 w-4 mr-1" /> Accepted
              </span>
            ) : (
              <span className="text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" /> Not accepted
              </span>
            )}
          </div>
          <div className="flex items-center text-sm">
            <span className="w-32 text-gray-500">Date:</span>
            <span
              className={
                formData.signatureDate ? "text-gray-900" : "text-gray-400"
              }
            >
              {formData.signatureDate || "Not set"}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-32 text-gray-500">Corroborator:</span>
            <span
              className={
                formData.corroboratorName ? "text-gray-900" : "text-gray-400"
              }
            >
              {formData.corroboratorName || "Not provided"}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <span className="w-32 text-gray-500">Payment:</span>
            {formData.feePaymentConfirmed ? (
              <span className="text-green-600 flex items-center">
                <CheckCircle className="h-4 w-4 mr-1" /> Confirmed
              </span>
            ) : (
              <span className="text-gray-400">Not confirmed</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
