"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DNSimage from "@/components/assests/DNSsetup-img.svg";
import { useFormStore } from "@/store/resellerStore";
import { Alert, AlertDescription } from "@/components/ui/alert";
import api from "@/services/api";

export function DnsSetup() {
  const {
    domainType,
    personalDomain,
    customDomain,
    isDomainCreated,
    setIsDomainCreated,
    isDomainVerified,
    setIsDomainVerified,
    setCurrentStep,
    currentStep,
  } = useFormStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [disableNext, setDisableNext] = useState(true);
  const [countdown, setCountdown] = useState(0);

  const domain =
    domainType === "personal" ? personalDomain : `${customDomain}.brivas.io`;

  const Personalsteps = [
    "Log in to your DNS provider",
    "Go to the DNS management section",
    "Create an A Record",
    "Point it to the IP address:  35.179.97.5",
    "Save and wait for propagation",
    "Click verify domain",
  ];
  const Customsteps = [
    "Click create domain.",
    "Proceed verify domain.",
    "Now go to the next step.",
  ];

  useEffect(() => {
    const storedIsDomainCreated = localStorage.getItem("isDomainCreated");
    const storedIsDomainVerified = localStorage.getItem("isDomainVerified");
    const storedDomain = localStorage.getItem("verifiedDomain");
    const storedCountdown = localStorage.getItem("domainCountdown");

    if (storedDomain === domain) {
      if (storedIsDomainCreated) {
        setIsDomainCreated(JSON.parse(storedIsDomainCreated));
      }
      if (storedIsDomainVerified) {
        setIsDomainVerified(JSON.parse(storedIsDomainVerified));
        if (JSON.parse(storedIsDomainVerified) === true) {
          setDisableNext(false);
        }
      }
      if (storedCountdown) {
        const remainingTime = parseInt(storedCountdown, 10);
        if (remainingTime > 0) {
          setCountdown(remainingTime);
        }
      }
    } else {
      setIsDomainCreated(false);
      setIsDomainVerified(false);
      setDisableNext(true);
      setCountdown(0); 
      localStorage.removeItem("isDomainCreated");
      localStorage.removeItem("isDomainVerified");
      localStorage.removeItem("verifiedDomain");
      localStorage.removeItem("domainCountdown");
    }
  }, [domain]);

  useEffect(() => {
    if (countdown > 0) {
      localStorage.setItem("domainCountdown", countdown.toString());
      const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      localStorage.removeItem("domainCountdown");
    }
  }, [countdown]);

  const handleCreateDomain = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.post("/bulk-sms/reseller/domain/create", {
        domain,
      });
      console.log(response);
      const data = response.data
      if (response.data.status === "success") {
        setIsDomainCreated(true);
        localStorage.setItem("isDomainCreated", JSON.stringify(true));
        localStorage.setItem("verifiedDomain", domain);

        setCountdown(120);
        localStorage.setItem("domainCountdown", "120");
      } else {
        setError(data?.msg ?? 'An error occured.');
      }
    } catch (err) {
      console.log(err);
      setError("An error occurred while creating the domain");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyDomain = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post("/bulk-sms/reseller/dns/verify", {
        domain,
      });
      const data = response.data
      if (response.data.status === "success") {
        setIsDomainVerified(true);
        setDisableNext(false);
        localStorage.setItem("isDomainVerified", JSON.stringify(true));
        localStorage.setItem("verifiedDomain", domain);
      } else {
        setError(data?.msg ?? 'An error occured.');
      }
    } catch (err) {
      console.log(err);
      setError("An error occurred while verifying the domain");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row justify-between">
      <div className="w-full lg:max-w-4xl mx-auto p-4 lg:p-6">
        <div className="p-2 lg:p-6">
          <h1 className="font-semibold text-xl lg:text-2xl mb-2">DNS Setup Guide</h1>

          <div className="mb-6 lg:mb-8 text-sm lg:text-base">
            Configure your DNS settings to link your domain. Follow the
            step-by-step guide and verify your setup to go live.
          </div>
          
          {(domainType === "custom" || domainType === "personal") && (
            <div className="space-y-3 lg:space-y-4">
              {(domainType === "custom" ? Customsteps : Personalsteps).map((step, index) => (
                <div
                  key={index}
                  className="flex items-start lg:items-center p-2 lg:p-3 rounded-lg bg-gray-100 lg:bg-gray-200"
                >
                  <div className="bg-purple-800 text-white rounded-md px-2 py-1 text-xs lg:text-sm mr-2 lg:mr-3 mt-1 lg:mt-0">
                    Step {index + 1}
                  </div>
                  <div className="text-sm lg:text-base flex-1">{step}</div>
                </div>
              ))}
            </div>
          )}

          <div className="mb-4 mt-8 lg:mt-12">
            <div className="mb-3 lg:mb-4 font-semibold">Your Domain</div>
            <div className="flex flex-col lg:flex-row gap-2">
              <Input value={domain} disabled className="bg-gray-50 w-full" />

              {isDomainVerified ? (
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white w-full lg:w-auto"
                  disabled
                >
                  Verified
                </Button>
              ) : domainType === "custom" ? (
                isDomainCreated ? (
                  <Button
                    onClick={handleVerifyDomain}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white w-full lg:w-auto"
                    disabled={isLoading || countdown > 0}
                  >
                    {isLoading
                      ? "Verifying..."
                      : countdown > 0
                      ? `Wait ${countdown}s`
                      : "Now Verify"}
                  </Button>
                ) : (
                  <Button
                    onClick={handleCreateDomain}
                    className="bg-blue-600 hover:bg-blue-700 text-white w-full lg:w-auto"
                    disabled={isLoading || countdown > 0}
                  >
                    {isLoading
                      ? "Creating..."
                      : countdown > 0
                      ? `Wait ${countdown}s`
                      : "Create Domain"}
                  </Button>
                )
              ) : (
                <Button
                  onClick={handleVerifyDomain}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white w-full lg:w-auto"
                  disabled={isLoading}
                >
                  {isLoading ? "Verifying..." : "Verify Domain"}
                </Button>
              )}
            </div>
          </div>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-between mt-6 lg:mt-8">
            <Button onClick={handleBack} variant="outline" className="w-24">
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={disableNext}
              className="ml-auto w-24"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
      
      <div className="hidden lg:block relative lg:absolute bottom-1 right-2">
        <Image
          src={DNSimage || "/placeholder.svg"}
          alt="DNS setup illustration"
          width={296}
          height={296}
          className="w-[200px] lg:w-[296px]"
        />
      </div>
    </div>
  );
}