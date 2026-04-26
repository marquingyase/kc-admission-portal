import { Check } from "lucide-react";


interface StepperProps {
  steps: string[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void | Promise<void>;
}

export default function Stepper({ steps, currentStep, onStepClick }: StepperProps) {
  return (
    <div className="w-full py-4 px-4 sm:px-6">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center flex-1">
            {/* Step Circle */}
            <div className="relative flex flex-col items-center">
              <button
                onClick={() => onStepClick?.(index)}
                disabled={!onStepClick}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  index < currentStep
                    ? "bg-indigo-600 text-white"
                    : index === currentStep
                    ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                    : "bg-gray-200 text-gray-500"
                } ${onStepClick ? "cursor-pointer hover:ring-2 hover:ring-indigo-300" : "cursor-default"}`}
              >
                {index < currentStep ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </button>
              
              {/* Step Label - Hidden on mobile, shown on larger screens */}
              <span
                className={`absolute top-10 text-xs font-medium whitespace-nowrap hidden sm:block ${
                  index <= currentStep ? "text-indigo-600" : "text-gray-400"
                }`}
              >
                {step}
              </span>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="flex-1 mx-2">
                <div
                  className={`h-0.5 ${
                    index < currentStep ? "bg-indigo-600" : "bg-gray-200"
                  }`}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* Mobile Step Label */}
      <div className="mt-8 text-center sm:hidden">
        <p className={`text-sm font-medium ${
          currentStep < steps.length ? "text-indigo-600" : "text-gray-500"
        }`}>
          Step {currentStep + 1}: {steps[currentStep]}
        </p>
      </div>
    </div>
  );
}