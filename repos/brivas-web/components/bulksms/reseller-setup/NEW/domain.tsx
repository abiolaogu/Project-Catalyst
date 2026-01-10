"use client"

import Image from "next/image"
import type React from "react"
import { useState } from "react"
import CustomDomainimage from "@/components/assests/Custom-domain-img.svg"
import { useFormStore } from "@/store/resellerStore"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import api from "@/services/api"
import toast from "react-hot-toast"

const Domain = () => {
  const {
    domainType,
    personalDomain,
    customDomain,
    setDomainType,
    setPersonalDomain,
    setCustomDomain,
    checkPersonalDomain,
    checkCustomDomain,
    createCustomDomain,
    isChecking,
    error,
    setError,
    setCurrentStep,
    setIsDomainCreated,
    setIsDomainVerified,
  } = useFormStore()

  const [isVerifying, setIsVerifying] = useState(false)

  const handleVerify = async () => {
    setIsVerifying(true)
    setError(null)

    // Reset domain creation and verification state when domain changes
    setIsDomainCreated(false)
    setIsDomainVerified(false)
    localStorage.removeItem("isDomainCreated")
    localStorage.removeItem("isDomainVerified")
    localStorage.removeItem("verifiedDomain")

    try {
      let response
      if (domainType === "personal") {
        response = await api.post("bulk-sms/reseller/domain/check", {
          domain: personalDomain,
        })
      } else {
        response = await api.post("bulk-sms/reseller/domain/check", {
          domain: `${customDomain}.brivas.io`,
        })
      }
      const data = response.data
      if (data.status === "success") {
        toast.success(data?.msg ?? 'Successful')
        setCurrentStep(2)
      } else {
        setError(data?.msg ?? 'An error occured.')
        toast.error(data?.msg ?? 'An error occured.')
      }
    } catch (error) {
      console.log(error);
      toast.error("An error occurred while verifying the domain.")
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <div className="flex flex-col md:flex-row justify-between relative pb-40 md:pb-0">
      <div className="flex flex-col gap-4 md:gap-8 w-full">
        <div className="w-full md:w-2/3">
          <h1 className="font-semibold text-xl md:text-2xl mb-2">Domain Setup</h1>
          <p className="text-sm md:text-base">
            Choose to use your own domain or a BRIVAS-provided domain. Follow the DNS setup instructions to link your
            domain successfully.
          </p>
        </div>
        <div>
          <h1 className="font-semibold mb-2">Domain URL</h1>
          <div className="w-full md:w-1/2 h-auto md:h-14">
            <div className="space-y-4 md:space-y-6">
              <RadioGroup
                value={domainType || ""}
                onValueChange={(value) => setDomainType(value as "personal" | "custom")}
                className="flex flex-col space-y-2 md:space-y-0 md:flex-row md:space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="personal" id="personal" />
                  <Label htmlFor="personal">I have a domain</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="custom" />
                  <Label htmlFor="custom">I need a domain</Label>
                </div>
              </RadioGroup>

              {domainType === "personal" && (
                <div className="space-y-2">
                  <Label htmlFor="personal-domain">Enter your domain</Label>
                  <Input
                    id="personal-domain"
                    value={personalDomain}
                    onChange={(e) => setPersonalDomain(e.target.value)}
                    placeholder="example.com"
                    className="w-full"
                  />
                </div>
              )}

              {domainType === "custom" && (
                <div className="space-y-2">
                  <Label htmlFor="custom-domain">Create a custom domain</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="custom-domain"
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                      placeholder="yourname"
                      className="flex-1"
                    />
                    <span>.brivas.io</span>
                  </div>
                </div>
              )}

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <p className="text-xs mt-2 md:mt-4">
                By Clicking 'verify' you represent and warrant that you own or have permission to use all of the content
                from this domain
              </p>
              <Button
                onClick={handleVerify}
                disabled={
                  isVerifying ||
                  !domainType ||
                  (domainType === "personal" && !personalDomain) ||
                  (domainType === "custom" && !customDomain)
                }
                className="w-full md:w-auto"
              >
                {isVerifying ? "Verifying..." : "Verify"}
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 right-0 md:right-2">
        <Image 
          src={CustomDomainimage || "/placeholder.svg"} 
          alt="" 
          width={296} 
          height={296}
          className="w-40 h-40 md:w-64 md:h-64 lg:w-72 lg:h-72"
        />
      </div>
    </div>
  )
}

export default Domain