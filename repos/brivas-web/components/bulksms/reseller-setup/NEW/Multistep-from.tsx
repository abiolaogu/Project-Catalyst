"use client"
import { useFormStore } from "@/store/resellerStore"
import { Steps } from "./Step"
import DomainSetup  from "./domain"
import { Template } from "./template"
import  {Customize}  from "./customize"
import { DnsSetup } from "./dns"
import { Publish } from "./publsih"
import {Button} from "@/components/ui/button"

export function MultiStepForm() {
  const { currentStep, setCurrentStep, error } = useFormStore()

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="flex-1 min-h-full md:pl-20 bg-slate-50">
      <div className="w-full max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-center text-2xl font-semibold mb-8">Reseller Account Setup</h1>
        <Steps />
        <div className="p-6 mt-8">
          {/* {error && <p className="text-red-500 mb-4">{error}</p>} */}
          {currentStep === 1 && <DomainSetup />}
          {currentStep === 2 && <Template />}
          {currentStep === 3 && <Customize />}
          {currentStep === 4 && <DnsSetup />}
          {currentStep === 5 && <Publish />}
        </div>
        {/* <div className="flex justify-between mt-8">
            {currentStep > 1 && (
              <Button onClick={handleBack} variant="outline">
                Back
              </Button>
            )}
            {currentStep < 5 && (
              <Button onClick={handleNext} className="ml-auto">
                Next
              </Button>
            )}
          </div> */}
      </div>
    </div>
  )
}

