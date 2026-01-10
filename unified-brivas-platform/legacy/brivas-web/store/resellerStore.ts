import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "@/services/api"; // Assuming you have an api utility
import toast from "react-hot-toast";

interface Template {
  id: number;
  name: string;
  // Add other template properties as needed
}

interface FormState {
  currentStep: number;
  domainType: "personal" | "custom" | null;
  personalDomain: string;
  customDomain: string;
  selectedTemplateId: number | null;
  templates: any;
  isLoading: boolean;
  error: string | null;
  isChecking: boolean;
  success: string | null;
  verifiedDomain: string;

  websiteDetails: {
    resellerName: string;
    primaryColor: string;
    secondaryColor: string;
    title: string;
    supportMail: string;
    supportPhoneNumber: string;
    physicalAddress: string;
    introText: string;
    aboutUs: string;
    instagramLink: string;
    facebookLink: string;
    twitterLink: string;
    promotionalSmsRate: number;
    transactionalSmsRate: number;
    newletterSignup: any;
  };

  isDnsVerified: boolean;
  isDomainVerified: boolean;
  isDomainCreated: boolean;
  setCurrentStep: (step: number) => void;
  setDomainType: (type: "personal" | "custom") => void;
  setPersonalDomain: (domain: string) => void;
  setCustomDomain: (domain: string) => void;
  checkPersonalDomain: (domain?: string) => Promise<any>;
  checkCustomDomain: (domain?: string) => Promise<any>;
  createCustomDomain: (domain?: string) => Promise<void>;
  fetchTemplates: () => Promise<void>;
  setSelectedTemplate: (id: number) => void;
  setWebsiteDetails: (details: Partial<FormState["websiteDetails"]>) => void;
  setIsDnsVerified: (verified: boolean) => void;
  setIsDomainVerified: (verified: boolean) => void;
  publishTemplate: () => Promise<void>;
  resetForm: () => Promise<void>;
  setError: (error: string | null) => void;
  logout: () => Promise<void>;
  setIsDomainCreated: (created: boolean) => void;
  setVerifiedDomain: (domain: string) => void;
  resetDomainVerification: () => void;
}

const initialState: Omit<
  FormState,
  | "setCurrentStep"
  | "setDomainType"
  | "setPersonalDomain"
  | "setCustomDomain"
  | "checkPersonalDomain"
  | "checkCustomDomain"
  | "createCustomDomain"
  | "fetchTemplates"
  | "setSelectedTemplate"
  | "setWebsiteDetails"
  | "setIsDnsVerified"
  | "publishTemplate"
  | "resetForm"
  | "setError"
  | "logout"
  | "setIsDomainCreated"
  | "setIsDomainVerified"
  | "resetDomainVerification"
  | "setVerifiedDomain"
> = {
  currentStep: 1,
  domainType: null,
  personalDomain: "",
  customDomain: "",
  selectedTemplateId: null,
  templates: [],
  isLoading: false,
  error: null,
  success: null,
  isChecking: false,
  websiteDetails: {
    resellerName: "",
    primaryColor: "#000000",
    secondaryColor: "#000000",
    title: "",
    supportMail: "",
    supportPhoneNumber: "",
    physicalAddress: "",
    introText: "",
    aboutUs: "",
    instagramLink: "",
    facebookLink: "",
    twitterLink: "",
    promotionalSmsRate: 0,
    transactionalSmsRate: 0,
    newletterSignup: 0,
  },
  isDnsVerified: false,
  isDomainVerified: false,
  isDomainCreated: false,
  verifiedDomain: "",
};

export const useFormStore = create<FormState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setCurrentStep: (step) => set({ currentStep: step }),
      setVerifiedDomain: (domain) => set({ verifiedDomain: domain }),
      resetDomainVerification: () =>
        set({
          isDomainVerified: false,
          isDomainCreated: false,
          verifiedDomain: "",
        }),
      setDomainType: (type) => {
        // Reset domain verification when domain type changes
        localStorage.removeItem("isDomainCreated");
        localStorage.removeItem("isDomainVerified");
        localStorage.removeItem("verifiedDomain");

        set({
          domainType: type,
          isDomainCreated: false,
          isDomainVerified: false,
        });
      },
      setPersonalDomain: (domain) => {
        // Reset domain verification when personal domain changes
        localStorage.removeItem("isDomainCreated");
        localStorage.removeItem("isDomainVerified");
        localStorage.removeItem("verifiedDomain");

        set({
          personalDomain: domain,
          isDomainCreated: false,
          isDomainVerified: false,
        });
      },
      setCustomDomain: (domain) => {
        // Reset domain verification when custom domain changes
        localStorage.removeItem("isDomainCreated");
        localStorage.removeItem("isDomainVerified");
        localStorage.removeItem("verifiedDomain");

        set({
          customDomain: domain,
          isDomainCreated: false,
          isDomainVerified: false,
        });
      },
      checkPersonalDomain: async (domain) => {
        const state = get();
        const domainToCheck = domain || state.personalDomain;

        set({ isChecking: true, error: null });
        try {
          await api.post("bulk-sms/reseller/dns/verify", {
            domain: domainToCheck,
          });
          set({ isChecking: false, error: null });
          return true;
        } catch (error) {
          set({
            isChecking: false,
            error: "This domain is already taken or invalid",
          });
          return false;
        }
      },
      checkCustomDomain: async (domain) => {
        const state = get();
        const domainToCheck = domain || `${state.customDomain}.brivas.io`;

        set({ isChecking: true, error: null });
        try {
          await api.post("/bulk-sms/reseller/domain/check", {
            domain: domainToCheck,
          });
          set({ isChecking: false, error: null });
          return true;
        } catch (error) {
          set({
            isChecking: false,
            error: "This domain is already taken or invalid",
          });
          return false;
        }
      },
      createCustomDomain: async (domain) => {
        const state = get();
        const domainToCreate =
          domain ||
          (state.domainType === "personal"
            ? state.personalDomain
            : `${state.customDomain}.brivas.io`);

        set({ isLoading: true, error: null });
        try {
          const response = await api.post("/bulk-sms/reseller/domain/create", {
            domain: domainToCreate,
          });
          if (response.data.status === "error") {
            throw new Error(response.data.msg);
          }
          set({
            isLoading: false,
            isDomainCreated: true,
            isDomainVerified: false, // Reset verification status
          });
          localStorage.setItem("isDomainCreated", JSON.stringify(true));
          localStorage.setItem("verifiedDomain", domainToCreate);
        } catch (error) {
          set({
            isLoading: false,
            error:
              error instanceof Error
                ? error.message
                : "An unknown error occurred",
          });
        }
      },
      fetchTemplates: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.get("/bulk-sms/reseller/templates", {
            withCredentials: true,
          });
          if (response.data.status === "success") {
            set({ templates: response.data.data.templates, isLoading: false });
            // toast.success("Templates fetched successfully")
          } else {
            toast.error(response.data.msg || "Failed to fetch templates");
            throw new Error(response.data.msg || "Failed to fetch templates");
          }
        } catch (error) {
          toast.error("An unknown error occurred");
          set({
            error:
              error instanceof Error
                ? error.message
                : "An unknown error occurred",
            isLoading: false,
          });
        }
      },
      setSelectedTemplate: (id) => set({ selectedTemplateId: id }),
      setWebsiteDetails: (details) =>
        set((state) => ({
          websiteDetails: { ...state.websiteDetails, ...details },
        })),
      setIsDnsVerified: (verified: boolean) => set({ isDnsVerified: verified }),
      setIsDomainVerified: (verified: boolean) =>
        set({ isDomainVerified: verified }),
      publishTemplate: async () => {
        const state = get();
        set({ isLoading: true, error: null });
        const obj = {
          templateId: state.selectedTemplateId,
          domain:
            state.domainType === "personal"
              ? state.personalDomain
              : `${state.customDomain}.brivas.io`,
          ...state.websiteDetails,
          // primaryColor:'#000000'
        };
        // console.log(obj);
        const response = await api.post(
          "/bulk-sms/reseller/template/publish",
          {
            templateId: state.selectedTemplateId,
            domain:
              state.domainType === "personal"
                ? state.personalDomain
                : `${state.customDomain}.brivas.io`,
            ...state.websiteDetails,
          }
        );
        try {
          // console.log(response.data.domain);
          if (response.data.status === "success") {
            const domain = response.data.domain;
            set({
              isLoading: false,
              success: response.data.msg,
            });

            // Handle successful publish (e.g., show success message, navigate to next step)
          } else {
            toast.error(response?.data?.msg);
            throw new Error(response?.data?.msg);
          }
        } catch (error) {
          set({
            error: response.data.domain,
            isLoading: false,
          });
          console.log("Issue with publishing", error);
        }
      },
      resetForm: async () => {
        try {
          set(initialState);
          localStorage.removeItem("form-storage");
          localStorage.removeItem("auth-storage");
          localStorage.removeItem("isDomainCreated");
          localStorage.removeItem("isDomainVerified");
          localStorage.removeItem("verifiedDomain");
        } catch (error) {
          console.error("Form reset failed", error);
          set({ error: "Form reset failed. Please try again." });
        }
      },
      logout: async () => {
        try {
          set(initialState); // Reset the form state
          localStorage.removeItem("form-storage"); // Clear persisted form data
          localStorage.removeItem("auth-storage"); // Clear persisted form data
          localStorage.removeItem("isDomainCreated");
          localStorage.removeItem("isDomainVerified");
          localStorage.removeItem("verifiedDomain");
          await api.get(`/logout`, { withCredentials: true });
          toast.success("Logout successful!");
          window.location.reload();
        } catch (error) {
          console.error("Logout failed", error);
          toast.error("Logout failed");
          set({ error: "Logout failed. Please try again." });
        }
      },
      setError: (error) => set({ error }),
      setIsDomainCreated: (created) => set({ isDomainCreated: created }),
    }),
    {
      name: "form-storage",
    }
  )
);
