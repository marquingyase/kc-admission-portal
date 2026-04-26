"use client";

import { PersonalDetailsFormData } from "@/types";
import { useState, useEffect, useRef, useCallback } from "react";

interface PersonalDetailsProps {
  onUpdate: (data: PersonalDetailsFormData) => void;
  initialData?: Partial<PersonalDetailsFormData>;
  onValidate?: (isValid: boolean) => void;
}

const REQUIRED_FIELDS = [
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
];

export default function PersonalDetails({
  onUpdate,
  initialData,
  onValidate,
}: PersonalDetailsProps) {
  const [formData, setFormData] = useState<PersonalDetailsFormData>(() => ({
    surname: "",
    firstName: "",
    otherNames: "",
    dateOfBirth: "",
    sex: "",
    nationality: "Ghanaian",
    placeOfBirth: "",
    hometown: "",
    region: "",
    physicallyChallenged: "No",
    disabilityForm: "",
    gpsAddress: "",
    postalAddress: "",
    idType: "",
    idNumber: "",
    residentialAddress: "",
    phone: "",
    email: "",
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

  const validateField = useCallback((name: string, value: string | undefined): string => {
    if (REQUIRED_FIELDS.includes(name) && (!value || value.trim() === "")) {
      return `${name.replace(/([A-Z])/g, " $1").trim()} is required`;
    }

    if (
      name === "email" &&
      value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      return "Please enter a valid email address";
    }

    if (
      name === "phone" &&
      value &&
      !/^(\+233|0)[0-9]{9}$/.test(value.replace(/\s/g, ""))
    ) {
      return "Please enter a valid Ghanaian phone number";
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
    const baseClasses = "w-full px-3 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500";
    const errorClasses = "border-red-500 bg-red-50";
    const normalClasses = "border-gray-300";
    return `${baseClasses} ${isFieldInvalid(fieldName) ? errorClasses : normalClasses}`;
  }, [isFieldInvalid]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Personal Information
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Surname <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="surname"
            value={formData.surname}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("surname")}
            required
            placeholder="Enter your surname"
          />
          {getFieldError("surname") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("surname")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            First Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("firstName")}
            required
            placeholder="Enter your first name"
          />
          {getFieldError("firstName") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("firstName")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Other Names
          </label>
          <input
            type="text"
            name="otherNames"
            value={formData.otherNames}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter other names (optional)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("dateOfBirth")}
            required
          />
          {getFieldError("dateOfBirth") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("dateOfBirth")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sex <span className="text-red-500">*</span>
          </label>
          <select
            name="sex"
            value={formData.sex}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("sex")}
            required
          >
            <option value="">Select sex</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          {getFieldError("sex") && (
            <p className="mt-1 text-sm text-red-600">{getFieldError("sex")}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nationality <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nationality"
            value={formData.nationality}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("nationality")}
            required
            placeholder="Enter your nationality"
          />
          {getFieldError("nationality") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("nationality")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Place of Birth <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="placeOfBirth"
            value={formData.placeOfBirth}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("placeOfBirth")}
            required
            placeholder="Enter place of birth"
          />
          {getFieldError("placeOfBirth") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("placeOfBirth")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hometown <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="hometown"
            value={formData.hometown}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("hometown")}
            required
            placeholder="Enter your hometown"
          />
          {getFieldError("hometown") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("hometown")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Region <span className="text-red-500">*</span>
          </label>
          <select
            name="region"
            value={formData.region}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("region")}
            required
          >
            <option value="">Select Region</option>
            <option value="Ahafo">Ahafo</option>
            <option value="Ashanti">Ashanti</option>
            <option value="Bono">Bono</option>
            <option value="Bono East">Bono East</option>
            <option value="Central">Central</option>
            <option value="Eastern">Eastern</option>
            <option value="Greater Accra">Greater Accra</option>
            <option value="North East">North East</option>
            <option value="Northern">Northern</option>
            <option value="Oti">Oti</option>
            <option value="Savannah">Savannah</option>
            <option value="Upper East">Upper East</option>
            <option value="Upper West">Upper West</option>
            <option value="Volta">Volta</option>
            <option value="Western">Western</option>
            <option value="Western North">Western North</option>
          </select>
          {getFieldError("region") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("region")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Physically Challenged? <span className="text-red-500">*</span>
          </label>
          <select
            name="physicallyChallenged"
            value={formData.physicallyChallenged}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>

        {formData.physicallyChallenged === "Yes" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Form of Disability
            </label>
            <input
              type="text"
              name="disabilityForm"
              value={formData.disabilityForm}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Please specify"
            />
          </div>
        )}

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Residential Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="residentialAddress"
            value={formData.residentialAddress}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClassName("residentialAddress")}
            required
            placeholder="Enter your full residential address"
          />
          {getFieldError("residentialAddress") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("residentialAddress")}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number(s) <span className="text-red-500">*</span>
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
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="example@email.com"
            className={inputClassName("email")}
            required
          />
          {getFieldError("email") && (
            <p className="mt-1 text-sm text-red-600">
              {getFieldError("email")}
            </p>
          )}
        </div>
      </div>

      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
          </svg>
          <div>
            <p className="text-sm font-medium text-blue-800">
              Important Information
            </p>
            <p className="text-sm text-blue-700 mt-1">
              All fields marked with * are required. Your application cannot be submitted without completing all required fields. Please ensure all information matches your official documents.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}