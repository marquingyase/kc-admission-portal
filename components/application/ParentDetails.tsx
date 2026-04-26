"use client";

import { ParentDetailsData } from "@/types";
import { useState, useEffect, useRef, useCallback } from "react";



interface ParentDetailsProps {
  onUpdate: (data: ParentDetailsData) => void;
  initialData?: ParentDetailsData;
  onValidate?: (isValid: boolean) => void;
}

const REQUIRED_FIELDS = ["name", "occupation", "phone", "relationship"];

export default function ParentDetails({
  onUpdate,
  initialData,
  onValidate,
}: ParentDetailsProps) {
  const [formData, setFormData] = useState(() => ({
    name: "",
    digitalAddress: "",
    occupation: "",
    phone: "",
    email: "",
    relationship: "",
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
      }));
    }
    isInitialMount.current = false;
  }, [initialData]); // Empty dependency - only run on mount

  // Call onUpdate only when formData actually changes (and not on initial mount)
  useEffect(() => {
    if (isInitialMount.current) return; // Skip during initial mount

    const prevStr = JSON.stringify(prevFormDataRef.current);
    const currentStr = JSON.stringify(formData);

    if (prevStr !== currentStr) {
      prevFormDataRef.current = formData;
      onUpdateRef.current(formData);
    }
  }, [formData]); // Only depends on formData

  const validateField = useCallback((name: string, value: string): string => {
    if (REQUIRED_FIELDS.includes(name) && (!value || value.trim() === "")) {
      return `${name === "relationship" ? "Relationship" : name.charAt(0).toUpperCase() + name.slice(1)} is required`;
    }

    if (
      name === "phone" &&
      value &&
      !/^(\+233|0)[0-9]{9}$/.test(value.replace(/\s/g, ""))
    ) {
      return "Please enter a valid Ghanaian phone number";
    }

    if (
      name === "email" &&
      value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      return "Please enter a valid email address";
    }

    return "";
  }, []);

  // Validate and notify parent
  useEffect(() => {
    if (isInitialMount.current) return;

    const isValid = REQUIRED_FIELDS.every((field) => {
      const value = formData[field as keyof typeof formData];
      return !validateField(field, value);
    });

    onValidateRef.current?.(isValid);
  }, [formData, validateField]);

  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    setTouched(prev => {
      if (prev[name]) {
        // Validate immediately if already touched
        setErrors(prevErrors => {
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
  }, [validateField]);

  const handleBlur = useCallback((
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));

    const error = validateField(name, value);
    setErrors(prev => {
      if (error) {
        return { ...prev, [name]: error };
      } else {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      }
    });
  }, [validateField]);

  const getFieldError = useCallback((fieldName: string): string => {
    return touched[fieldName] ? errors[fieldName] || "" : "";
  }, [touched, errors]);

  const isFieldInvalid = useCallback((fieldName: string): boolean => {
    return touched[fieldName] && !!errors[fieldName];
  }, [touched, errors]);

  const inputClassName = useCallback((fieldName: string) => {
    const baseClasses = "w-full px-3 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors";
    const errorClasses = "border-red-500 bg-red-50";
    const normalClasses = "border-gray-300";
    return `${baseClasses} ${isFieldInvalid(fieldName) ? errorClasses : normalClasses}`;
  }, [isFieldInvalid]);

  const selectedRelationship = formData.relationship;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Parent/Guardian Information
        </h2>
        {REQUIRED_FIELDS.every(field => {
          const value = formData[field as keyof typeof formData];
          return value && String(value).trim() !== "";
        }) ? (
          <span className="text-sm text-green-600 flex items-center">
            <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            All required fields completed
          </span>
        ) : (
          <span className="text-sm text-yellow-600">
            {REQUIRED_FIELDS.filter(field => {
              const value = formData[field as keyof typeof formData];
              return !value || String(value).trim() === "";
            }).length} required field(s) remaining
          </span>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
          </svg>
          <p className="text-sm text-blue-800">
            Please provide information about your parent, guardian, or next of kin. 
            This information will be used for emergency contact purposes.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("name")}
            required
            placeholder="Enter full name of parent/guardian"
          />
          {getFieldError("name") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("name")}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Digital Address (GPS)
          </label>
          <input
            type="text"
            name="digitalAddress"
            value={formData.digitalAddress}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="e.g., AK-123-4567"
          />
          <p className="mt-1 text-xs text-gray-500">
            Enter the Ghana Post GPS address if available
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Occupation <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="occupation"
            value={formData.occupation}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("occupation")}
            required
            placeholder="e.g., Teacher, Farmer, Business"
          />
          {getFieldError("occupation") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("occupation")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="024XXXXXXX or +233XXXXXXXXX"
            className={inputClassName("phone")}
            required
          />
          {getFieldError("phone") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("phone")}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Format: 024XXXXXXX or +233XXXXXXXXX
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="parent@example.com"
            className={inputClassName("email")}
          />
          {getFieldError("email") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("email")}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Optional but recommended for communication
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Relationship to Applicant <span className="text-red-500">*</span>
          </label>
          <select
            name="relationship"
            value={formData.relationship}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("relationship")}
            required
          >
            <option value="">Select relationship</option>
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Guardian">Guardian</option>
            <option value="Sibling">Sibling</option>
            <option value="Spouse">Spouse</option>
            <option value="Other">Other</option>
          </select>
          {getFieldError("relationship") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("relationship")}
            </p>
          )}
        </div>
      </div>

      {/* Relationship-specific info */}
      {selectedRelationship && selectedRelationship !== "Other" && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-green-600 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            <p className="text-sm text-green-800">
              {selectedRelationship === "Father" && "Father's details will be used as primary emergency contact."}
              {selectedRelationship === "Mother" && "Mother's details will be used as primary emergency contact."}
              {selectedRelationship === "Guardian" && "Guardian's details will be used as primary emergency contact."}
              {selectedRelationship === "Sibling" && "Sibling's details will be used as primary emergency contact."}
              {selectedRelationship === "Spouse" && "Spouse's details will be used as primary emergency contact."}
            </p>
          </div>
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
          </svg>
          <div>
            <p className="text-sm font-medium text-yellow-800">
              Important Note
            </p>
            <p className="text-sm text-yellow-700 mt-1">
              This information will be used for emergency contacts and official communication. 
              Please ensure all details are accurate and up to date.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}