"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import {
  CORE_SUBJECTS,
  CoreGrade,
  EducationFormData,
  ElectiveGrade,
  ExamDetail,
  GRADE_OPTIONS,
  School,
} from "@/types";

interface EducationDetailsProps {
  onUpdate: (data: EducationFormData) => void;
  initialData?: Partial<EducationFormData>;
  onValidate?: (isValid: boolean) => void;
}

export default function EducationDetails({
  onUpdate,
  initialData,
  onValidate,
}: EducationDetailsProps) {
  const [formData, setFormData] = useState<EducationFormData>(() => ({
    schools: [{ name: "", location: "", from: "", to: "" }],
    modeOfApplication: "WASSCE",
    examDetails: [
      {
        sitting: 1,
        monthYear: "",
        indexNumber: "",
        examinationCenter: "",
        examBoard: "WAEC",
      },
    ],
    coreGrades: CORE_SUBJECTS.map((subject) => ({
      subject,
      grades: { "1": "" }, // Dynamic grades object keyed by sitting number
    })),
    electiveGrades: [],
    ...initialData,
  }));

  const [numSittings, setNumSittings] = useState(() => {
    // Determine number of sittings from initial data
    if (initialData?.examDetails?.length) {
      return initialData.examDetails.length;
    }
    if (initialData?.coreGrades?.[0]?.grades) {
      return Object.keys(initialData.coreGrades[0].grades).length;
    }
    return 1;
  });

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

  // FIXED: Only sync initialData on first mount - no setState for numSittings
  useEffect(() => {
    if (
      isInitialMount.current &&
      initialData &&
      Object.keys(initialData).length > 0
    ) {
      const data: EducationFormData = {
        schools: [{ name: "", location: "", from: "", to: "" }],
        modeOfApplication: "WASSCE",
        examDetails: [
          {
            sitting: 1,
            monthYear: "",
            indexNumber: "",
            examinationCenter: "",
            examBoard: "WAEC",
          },
        ],
        coreGrades: CORE_SUBJECTS.map((subject) => ({
          subject,
          grades: { "1": "" },
        })),
        electiveGrades: [],
        ...initialData,
      };

      // Ensure coreGrades has all required subjects
      data.coreGrades = CORE_SUBJECTS.map((subject) => {
        const existing = initialData.coreGrades?.find(
          (g: CoreGrade) => g.subject === subject,
        );
        return existing || { subject, grades: { "1": "" } };
      });

      setFormData(data);
      // numSittings is already set from useState initializer, no need to set it here
    }
    isInitialMount.current = false;
  }, [initialData]); // Empty dependency array - only run on mount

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

  // Validate and notify parent
  useEffect(() => {
    if (isInitialMount.current) return;

    const isValid = true; // Add your validation logic here
    onValidateRef.current?.(isValid);
  }, [formData]);

  // Update number of sittings
  const updateNumSittings = useCallback((newNum: number) => {
    if (newNum < 1 || newNum > 4) return;

    setNumSittings(newNum);

    setFormData((prev: EducationFormData) => {
      const updatedExamDetails = [];
      const updatedCoreGrades = CORE_SUBJECTS.map((subject) => {
        const existing =
          prev.coreGrades &&
          prev.coreGrades.find((g: CoreGrade) => g.subject === subject);
        const grades: Record<string, string> = {};

        for (let i = 1; i <= newNum; i++) {
          grades[String(i)] = existing?.grades?.[String(i)] || "";
        }

        return { subject, grades };
      });

      for (let i = 1; i <= newNum; i++) {
        const existing = prev.examDetails && prev.examDetails[i - 1];
        updatedExamDetails.push({
          sitting: i,
          monthYear: existing?.monthYear || "",
          indexNumber: existing?.indexNumber || "",
          examinationCenter: existing?.examinationCenter || "",
          examBoard: existing?.examBoard || "WAEC",
        });
      }

      const updatedElectives =
        prev.electiveGrades &&
        prev.electiveGrades.map((elective: ElectiveGrade) => {
          const grades: Record<string, string> = {};
          for (let i = 1; i <= newNum; i++) {
            grades[String(i)] = elective.grades?.[String(i)] || "";
          }
          return { ...elective, grades };
        });

      return {
        ...prev,
        examDetails: updatedExamDetails,
        coreGrades: updatedCoreGrades,
        electiveGrades: updatedElectives,
      };
    });
  }, []);

  // School handlers
  const addSchool = useCallback(() => {
    setFormData((prev: EducationFormData) => ({
      ...prev,
      schools: [
        ...(prev.schools || []),
        { name: "", location: "", from: "", to: "" },
      ],
    }));
  }, []);

  const removeSchool = useCallback((index: number) => {
    setFormData((prev: EducationFormData) => ({
      ...prev,
      schools: prev.schools && prev.schools.filter((_, i) => i !== index),
    }));
  }, []);

  const updateSchool = useCallback(
    (index: number, field: string, value: string) => {
      setFormData((prev: EducationFormData) => {
        const updatedSchools = [...(prev.schools || [])];
        updatedSchools[index] = { ...updatedSchools[index], [field]: value };
        return { ...prev, schools: updatedSchools };
      });
    },
    [],
  );

  // Exam detail handlers
  const updateExamDetail = useCallback(
    (index: number, field: string, value: string) => {
      setFormData((prev: EducationFormData) => {
        const updatedDetails = [...(prev.examDetails || [])];
        updatedDetails[index] = { ...updatedDetails[index], [field]: value };
        return { ...prev, examDetails: updatedDetails };
      });
    },
    [],
  );

  // Core grade handlers
  const updateCoreGrade = useCallback(
    (subjectIndex: number, sitting: string, value: string) => {
      setFormData((prev: EducationFormData) => {
        const updatedGrades = [...(prev.coreGrades || [])];
        updatedGrades[subjectIndex] = {
          ...updatedGrades[subjectIndex],
          grades: {
            ...updatedGrades[subjectIndex].grades,
            [sitting]: value,
          },
        };
        return { ...prev, coreGrades: updatedGrades };
      });
    },
    [],
  );

  // Elective handlers
  const addElective = useCallback(() => {
    setFormData((prev: EducationFormData) => {
      const grades: Record<string, string> = {};
      for (let i = 1; i <= numSittings; i++) {
        grades[String(i)] = "";
      }
      return {
        ...prev,
        electiveGrades: [
          ...(prev.electiveGrades || []),
          { subject: "", grades },
        ],
      };
    });
  }, [numSittings]);

  const removeElective = useCallback((index: number) => {
    setFormData((prev: EducationFormData) => ({
      ...prev,
      electiveGrades:
        prev.electiveGrades &&
        prev.electiveGrades.filter((_, i) => i !== index),
    }));
  }, []);

  const updateElectiveSubject = useCallback((index: number, value: string) => {
    setFormData((prev) => {
      const updated = [...(prev.electiveGrades || [])];
      updated[index] = { ...updated[index], subject: value };
      return { ...prev, electiveGrades: updated };
    });
  }, []);

  const updateElectiveGrade = useCallback(
    (electiveIndex: number, sitting: string, value: string) => {
      setFormData((prev) => {
        const updated = [...(prev.electiveGrades || [])];
        updated[electiveIndex] = {
          ...updated[electiveIndex],
          grades: {
            ...updated[electiveIndex].grades,
            [sitting]: value,
          },
        };
        return { ...prev, electiveGrades: updated };
      });
    },
    [],
  );

  const getSittingLabel = (num: number) => {
    const labels = ["1st", "2nd", "3rd", "4th"];
    return labels[num - 1] || `${num}th`;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Education & Examination Details
        </h2>
        <span className="text-sm text-gray-500">
          Fill in your educational background
        </span>
      </div>

      {/* Number of Sittings Selector */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-blue-900">
              Number of Examination Sittings
            </h3>
            <p className="text-xs text-blue-700 mt-1">
              Select how many times you have sat for the examination
            </p>
          </div>
          <select
            value={numSittings}
            onChange={(e) => updateNumSittings(Number(e.target.value))}
            className="px-4 py-2 border border-blue-300 rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value={1}>1 Sitting</option>
            <option value={2}>2 Sittings</option>
            <option value={3}>3 Sittings</option>
            <option value={4}>4 Sittings</option>
          </select>
        </div>
      </div>

      {/* Schools Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-800">
            Schools Attended
          </h3>
          <button
            type="button"
            onClick={addSchool}
            className="inline-flex items-center px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add School
          </button>
        </div>

        {formData.schools &&
          formData.schools.map((school: School, index: number) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 mb-4 last:mb-0"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-700">
                  School {index + 1}
                </h4>
                {formData.schools && formData.schools.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSchool(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    School Name
                  </label>
                  <input
                    type="text"
                    value={school.name}
                    onChange={(e) =>
                      updateSchool(index, "name", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Enter school name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={school.location}
                    onChange={(e) =>
                      updateSchool(index, "location", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="City/Town"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    From (Year)
                  </label>
                  <input
                    type="text"
                    value={school.from}
                    onChange={(e) =>
                      updateSchool(index, "from", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="e.g., 2018"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    To (Year)
                  </label>
                  <input
                    type="text"
                    value={school.to}
                    onChange={(e) => updateSchool(index, "to", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="e.g., 2021"
                  />
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Examination Mode */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Mode of Application <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.modeOfApplication}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              modeOfApplication: e.target.value,
            }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="WASSCE">WASSCE</option>
          <option value="SSSCE">SSSCE</option>
          <option value="GBCE">GBCE</option>
          <option value="ABCE">ABCE</option>
          <option value="HND">HND</option>
          <option value="Diploma">Diploma</option>
          <option value="A'Level">A&apos;Level</option>
          <option value="O'Level">O&apos;Level</option>
          <option value="Matured">Matured</option>
        </select>
      </div>

      {/* Exam Details for Each Sitting */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-800 mb-4">
          Examination Details <span className="text-red-500">*</span>
        </h3>

        {formData.examDetails &&
          formData.examDetails.map((exam: ExamDetail, index: number) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 mb-4 last:mb-0"
            >
              <h4 className="text-sm font-semibold text-blue-700 mb-3">
                {getSittingLabel(exam.sitting)} Sitting
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Month & Year
                  </label>
                  <input
                    type="text"
                    value={exam.monthYear}
                    onChange={(e) =>
                      updateExamDetail(index, "monthYear", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="e.g., May/June 2021"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Index Number
                  </label>
                  <input
                    type="text"
                    value={exam.indexNumber}
                    onChange={(e) =>
                      updateExamDetail(index, "indexNumber", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="e.g., 1234567890"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Examination Centre
                  </label>
                  <input
                    type="text"
                    value={exam.examinationCenter}
                    onChange={(e) =>
                      updateExamDetail(
                        index,
                        "examinationCenter",
                        e.target.value,
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="e.g., Presby SHS"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Exam Board
                  </label>
                  <select
                    value={exam.examBoard}
                    onChange={(e) =>
                      updateExamDetail(index, "examBoard", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                  >
                    <option value="WAEC">WAEC</option>
                    <option value="Cambridge">Cambridge</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Core Subjects Results */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-800 mb-4">
          Core Subjects Results
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 border border-gray-200 text-left text-sm font-medium text-gray-700">
                  Subject
                </th>
                {Array.from({ length: numSittings }, (_, i) => (
                  <th
                    key={i}
                    className="px-4 py-3 border border-gray-200 text-center text-sm font-medium text-gray-700"
                  >
                    {getSittingLabel(i + 1)} Sitting
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {formData.coreGrades &&
                formData.coreGrades.map((grade: CoreGrade, index: number) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 border border-gray-200 text-sm font-medium text-gray-900">
                      {grade.subject}
                    </td>
                    {Array.from({ length: numSittings }, (_, sittingIndex) => (
                      <td
                        key={sittingIndex}
                        className="px-4 py-3 border border-gray-200 text-center"
                      >
                        <select
                          value={grade.grades[String(sittingIndex + 1)] || ""}
                          onChange={(e) =>
                            updateCoreGrade(
                              index,
                              String(sittingIndex + 1),
                              e.target.value,
                            )
                          }
                          className="w-20 px-2 py-1.5 border border-gray-300 rounded text-sm text-center focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">-</option>
                          {GRADE_OPTIONS.map((grade) => (
                            <option key={grade} value={grade}>
                              {grade}
                            </option>
                          ))}
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Elective Subjects Results */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-800">
            Elective Subjects Results
          </h3>
          <button
            type="button"
            onClick={addElective}
            className="inline-flex items-center px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Elective Subject
          </button>
        </div>

        {formData.electiveGrades && formData.electiveGrades.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">No elective subjects added yet</p>
            <p className="text-xs mt-1">
              Click the button above to add your elective subjects
            </p>
          </div>
        )}

        {formData.electiveGrades &&
          formData.electiveGrades.map(
            (elective: ElectiveGrade, index: number) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 mb-4 last:mb-0"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-700">
                    Elective Subject {index + 1}
                  </h4>
                  <button
                    type="button"
                    onClick={() => removeElective(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={elective.subject}
                    onChange={(e) =>
                      updateElectiveSubject(index, e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="e.g., Physics, Chemistry, Economics"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Array.from({ length: numSittings }, (_, sittingIndex) => (
                    <div key={sittingIndex}>
                      <label className="block text-xs font-medium text-gray-500 mb-1">
                        {getSittingLabel(sittingIndex + 1)} Sitting
                      </label>
                      <select
                        value={elective.grades[String(sittingIndex + 1)] || ""}
                        onChange={(e) =>
                          updateElectiveGrade(
                            index,
                            String(sittingIndex + 1),
                            e.target.value,
                          )
                        }
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm text-center focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Grade</option>
                        {GRADE_OPTIONS.map((grade) => (
                          <option key={grade} value={grade}>
                            {grade}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            ),
          )}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 shrink-0" />
          <p className="text-sm text-yellow-800">
            Please ensure all grades and examination details are accurate. Any
            discrepancies may delay your application processing.
          </p>
        </div>
      </div>
    </div>
  );
}
