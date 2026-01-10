import { useFormStore } from "@/store/resellerStore"
import { Globe, LayoutTemplate, FilePenLine, Router, CirclePlay } from "lucide-react"

const steps = [
  { id: 1, icon: Globe, name: "Domain Setup" },
  { id: 2, icon: LayoutTemplate, name: "Template" },
  { id: 3, icon: FilePenLine, name: "Edit Template" },
  { id: 4, icon: Router, name: "DNS Setup" },
  { id: 5, icon: CirclePlay, name: "Publish" },
]

export function Steps() {
  const { currentStep } = useFormStore()

  return (
    <div className="w-full px-4 py-6">
      {/* Desktop/Tablet Layout */}
      <div className="hidden sm:flex justify-between items-center relative">
        {steps.map((step, index) => (
          <div key={step.id} className="relative flex flex-col items-center flex-1">
            {/* Connecting line */}
            {index > 0 && (
              <div
                className={`absolute left-0 top-6 h-0.5 w-full -translate-x-1/2 ${
                  currentStep > index ? "bg-purple-950" : "bg-gray-200"
                }`}
                style={{ zIndex: 1 }}
              />
            )}
            
            {/* Step circle */}
            <div
              className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 ${
                currentStep >= step.id 
                  ? "bg-purple-950 border-purple-950 text-white" 
                  : "bg-white border-gray-200 text-gray-500"
              }`}
            >
              <step.icon className="w-6 h-6" />
            </div>
            
            {/* Step name */}
            <p className={`mt-3 text-sm font-medium text-center ${
              currentStep >= step.id ? "text-gray-900" : "text-gray-500"
            }`}>
              {step.name}
            </p>
          </div>
        ))}
      </div>

      {/* Mobile Layout - Vertical */}
      <div className="sm:hidden space-y-4">
        {steps.map((step, index) => (
          <div key={step.id} className="relative flex items-center">
            {/* Connecting line for mobile */}
            {index > 0 && (
              <div
                className={`absolute left-5 -top-4 w-0.5 h-4 ${
                  currentStep > index ? "bg-purple-950" : "bg-gray-200"
                }`}
              />
            )}
            
            {/* Step circle */}
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                currentStep >= step.id 
                  ? "bg-purple-950 border-purple-950 text-white" 
                  : "bg-white border-gray-200 text-gray-500"
              }`}
            >
              <step.icon className="w-5 h-5" />
            </div>
            
            {/* Step name and number */}
            <div className="ml-4 flex-1">
              <p className={`text-sm font-medium ${
                currentStep >= step.id ? "text-gray-900" : "text-gray-500"
              }`}>
                {step.name}
              </p>
              <p className="text-xs text-gray-400">
                Step {step.id} of {steps.length}
              </p>
            </div>
            
            {/* Status indicator */}
            <div className="ml-auto">
              {currentStep > step.id && (
                <div className="h-2 w-2 bg-purple-950 rounded-full"></div>
              )}
              {currentStep === step.id && (
                <div className="h-2 w-2 bg-purple-500 rounded-full animate-pulse"></div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}