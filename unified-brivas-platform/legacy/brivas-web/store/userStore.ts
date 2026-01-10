import axios from "axios";
import { create } from "zustand";
import api from "@/services/api";
import { persist } from "zustand/middleware";
import toast from "react-hot-toast";

// interface Template {
//   id: number
//   templateId: number
//   template_url: string
//   hosted_ip: string | null
// }

interface AuthData {
  first_name: string;
  last_name: string;
  live_secret_key: string;
  test_secret_key: string;
  email: string;
}
export interface PerformanceData {
  flash_call: string;
  "sms-otp": string;
  "sms-mo"?: string;
  "ussd-pull"?: string;
  [key: string]: string | undefined;
}

interface PerformanceState {
  performanceData: PerformanceData;
  isLoading: boolean;
  error: string | null;
  currentSpan: "7" | "30" | "60";

  // Actions
  fetchPerformanceData: (span?: "7" | "30" | "60") => Promise<void>;
  setCurrentSpan: (span: "7" | "30" | "60") => void;
}

interface UserState {
  authData: AuthData | null;
  setAuthData: (data: AuthData) => void;
}

interface BalanceState {
  userBalance: number | null;
  fetchBalance: () => Promise<void>;
}

interface SmsServiceState {
  isEnabled: boolean | null;
  error: string | null;
  fetchSmsServiceStatus: () => Promise<void>;
}

interface FlashcallServiceState {
  isEnabled: boolean | null;
  error: string | null;
  fetchFlashCallServiceStatus: () => Promise<void>;
}

interface DomainCheckState {
  domain: string | null;
  fetchDomainCheckState: () => Promise<void>;
}

type CustomDomainState = {
  isValid: boolean;
  domain: string | null;
  error: string | null;
  isChecking: boolean;
  checkDomain: (domain: string) => Promise<void>;
};
type PersonalDomainState = {
  isValid: boolean;
  domain: string | null;
  error: string | null;
  isChecking: boolean;
  checkDomain: (domain: string) => Promise<void>;
};

interface Template {
  id: number;
  templateId: number;
  template_url: string;
  hosted_ip: string | null;
  cover_url: string;
}

interface TemplateStore {
  templates: Template[];
  selectedTemplateId: number | null;
  isLoading: boolean;
  error: string | null;
  fetchTemplates: () => Promise<void>;
  setSelectedTemplate: (id: number) => void;
}

interface PaymentStore {
  isLoading: boolean;
  err: string | null;
  initiateTopUp: (amount: number) => Promise<string>;
}

interface TopUpState {
  amount: string;
  isProcessing: boolean;
  errors: string | null;
  setAmount: (amount: string) => void;
  topUp: (customerId: string) => Promise<void>;
}

interface Transaction {
  id: number;
  trxId: string;
  accountId: string;
  amount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  fetchTransactions: (page: number) => Promise<void>;
}

interface FlashCallState {
  error: string | null;
  setupFlashCall: (webhook: string) => Promise<void>;
}

interface PublishTemplateData {
  templateId: number;
  domain: string;
  resellerName: string;
  primaryColor: string;
  secondaryColor: string;
  title: string;
  supportMail: string;
  supportPhoneNumber?: string;
  physicalAddress?: string;
  introText?: string;
  aboutUs?: string;
  smLinks?: string;
  newletterSignup: boolean;
}

interface TemplatePublishState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  publishTemplate: (data: PublishTemplateData) => Promise<void>;
}

interface ChangePasswordData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}
interface PasswordState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  changePassword: (data: ChangePasswordData) => Promise<void>;
  clearState: () => void;
}

interface UpdateProfileData {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
}

interface ProfileState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  updateProfile: (data: UpdateProfileData) => Promise<any>;
  clearState: () => void;
}



interface AccountStatementData {
  email: string
  startDate: string
  endDate: string
}

interface AccountStatementResponse {
  status: string
  msg: string
}

interface AccountStatementState {
  isLoading: boolean
  error: string | null
  success: boolean
  responseData: AccountStatementResponse | null
  getAccountStatement: (data: AccountStatementData) => Promise<any>
  clearState: () => void
}

export type Customer = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  balance: string;
  isVerified: boolean;
  isActive: boolean;
};

interface CustomerState {
  customers: Customer[];
  fetchCustomers: () => Promise<void>;
}

//  export type CustomerSID = {
//   id:  number
//   firstName: string
//   lastName: string
//   brivasResellerRef: string
//   senderIdCount: number
//   senderId:string
//   type: string
//   status: string
//   createdAt: string
//  }

//  interface CustomerSIDState {
//   customerSenderIDs: CustomerSID[]
//   fetchCustomerSenderIDs: () => Promise<void>
// }

export type SenderID = {
  userId: number;
  firstName: string;
  lastName: string;
  brivasResellerRef: string;
  senderIdCount: number;
  senderId: string;
  type: string;
  status: string;
  createdAt: string;
};

interface CustomerSIDState {
  approved: number;
  rejected: number;
  pending: number;
  total: number;
  senderIds: SenderID[];
  fetchCustomerSenderIDs: () => Promise<void>;
}

interface UserDetail {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  balance: string;
  isVerified: boolean;
  isActive: boolean;
  lastLogin: string;
}

interface UserDetailStore {
  userDetail: UserDetail | null;
  isLoading: boolean;
  error: string | null;
  fetchUserDetail: (customerId: string) => Promise<void>;
}

interface UserDetailStore {
  userDetail: UserDetail | null;
  isLoading: boolean;
  error: string | null;
  userAmount: any;
  fetchUserDetail: (customerId: string) => Promise<void>;
}

interface UploadedDocument {
  path: string;
  size: number;
  encoding: string;
  filename: string;
  mimetype: string;
  fieldname: string;
  destination: string;
  originalname: string;
}

interface SenderIDDetail {
  id: number;
  senderId: string;
  type: string;
  uploadedCAC: UploadedDocument;
  uploadedRegulatory: UploadedDocument;
  status: string;
  mnoStatus: string;
  description: string | null;
  setDefault: string;
}

interface SenderDetailsState {
  customerSenderIDs: SenderIDDetail[];
  selectedSenderID: any;
  isLoading: boolean;
  error: string | null;
  status: any;
  fetchCustomerSenderIDs: (customerId: string) => Promise<void>;
  fetchSenderIDDetails: (customerId: string, senderId: string) => Promise<void>;
}

interface DenySIDState {
  error: string | null;
  isLoading: boolean;
  fetchdenySID: (senderID: string, description: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  authData: null,
  setAuthData: (data) => set({ authData: data }),
}));

export const useBalanceStore = create<BalanceState>((set) => ({
  userBalance: null,
  fetchBalance: async () => {
    try {
      const response = await api.get("/balance/fetch", {
        withCredentials: true,
      });
      const roundedBalance = Math.round(response.data.data.balance)

      set({ userBalance: roundedBalance  });
    } catch (error) {
      console.error("Error fetching balance:", error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        throw new Error("Unauthorized: Please log in");
      }
      throw new Error("Failed to fetch balance");
    }
  },
}));

export const useSmsServiceStore = create<SmsServiceState>((set) => ({
  isEnabled: null,
  error: null,
  fetchSmsServiceStatus: async () => {
    set({ error: null });
    try {
      const response = await api.get("/app/isEnabled?slug=sms-otp");
      console.log(response);
      set({ isEnabled: response.data.data.enabled });
    } catch (error) {
      set({ error: "Failed to fetch sms-otp service status" });
    }
  },
}));

export const useFlashcallServiceStore = create<FlashcallServiceState>(
  (set) => ({
    isEnabled: null,
    error: null,
    fetchFlashCallServiceStatus: async () => {
      set({ error: null });
      try {
        const response = await api.get("/app/isEnabled?slug=flash-call");
        set({ isEnabled: response.data.data.enabled });
      } catch (error) {
        set({ error: "Failed to fetch flashcall service status" });
      }
    },
  })
);

export const useDomainCheckStore = create<DomainCheckState>((set) => ({
  domain: null,
  fetchDomainCheckState: async () => {
    set({ domain: null });
    try {
      const response = await api.get(`/domain/check`);
      set({ domain: response.data.data.domain });
    } catch (error) {
      console.error("Error in fetch domain availabilty", error);
    }
  },
}));

export const useCustomDomainStore = create<CustomDomainState>()((set) => ({
  isValid: false,
  domain: null,
  error: null,
  isChecking: false,

  checkDomain: async (domain: string) => {
    set({ isChecking: true, error: null });
    try {
      const response = await api.post("/bulk-sms/reseller/domain/check", {
        domain,
      });
      // console.log("response: " + JSON.stringify(response));
      set({
        isValid: true,
        domain,
        error: null,
      });
    } catch (error) {
      set({
        isValid: false,
        error: "This domain is already taken",
        domain: null,
      });
    } finally {
      set({ isChecking: false });
    }
  },
}));
export const usePersonalDomainStore = create<PersonalDomainState>()((set) => ({
  isValid: false,
  domain: null,
  error: null,
  isChecking: false,

  checkDomain: async (domain: string) => {
    set({ isChecking: true, error: null });
    try {
      const response = await api.post("bulk-sms/reseller/dns/verify", {
        domain,
      });
      // console.log("response: " + JSON.stringify(response));
      set({
        isValid: true,
        domain,
        error: null,
      });
    } catch (error) {
      set({
        isValid: false,
        error: "This domain is already taken",
        domain: null,
      });
    } finally {
      set({ isChecking: false });
    }
  },
}));

export const useTemplateStore = create<TemplateStore>((set) => ({
  templates: [],
  selectedTemplateId: null,
  isLoading: false,
  error: null,
  fetchTemplates: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/bulk-sms/reseller/templates", {
        withCredentials: true,
      });
      if (response.data.status === "success") {
        set({ templates: response.data.data.templates, isLoading: false });
      } else {
        throw new Error(response.data.msg || "Failed to fetch templates");
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "An unknown error occurred",
        isLoading: false,
      });
    }
  },
  setSelectedTemplate: (id: number) => set({ selectedTemplateId: id }),
}));

// export default useTemplateStore;

export const usePaymentStore = create<PaymentStore>((set) => ({
  userBalance: null,
  isLoading: false,
  err: null,

  initiateTopUp: async (amount: number) => {
    set({ isLoading: true, err: null });
    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL || window.location.origin;
      const callbackUrl = `${baseUrl}/top-up`;

      console.log("Callback URL:", callbackUrl);

      const response = await api.post(
        "/balance/topup",
        {
          amount: amount.toString(),
          callbackUrl,
        },
        { withCredentials: true }
      );

      set({ isLoading: false });
      return response.data.data.url;
    } catch (error) {
      console.error("Error initiating top-up:", error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        set({ err: "Unauthorized: Please log in", isLoading: false });
      } else {
        set({ err: "Failed to initiate top-up", isLoading: false });
      }
      throw error;
    }
  },
}));

const useTopUpStore = create<TopUpState>((set) => ({
  amount: "",
  isProcessing: false,
  errors: null,
  setAmount: (amount) => set({ amount }),
  topUp: async (customerId) => {
    set({ isProcessing: true, errors: null });
    try {
      const response = await api.post(
        `/bulk-sms/reseller/customer/${customerId}/topup`,
        {
          amount: Number(useTopUpStore.getState().amount),
        },
        {
          withCredentials: true,
        }
      );

      const data = response.data; // Assuming the response data is directly accessible

      if (data.status === "success") {
        console.log("Successfully");
        set({ isProcessing: false });
        // You might want to show a success message or update the user's balance here
      } else {
        throw new Error(data.msg || "An error occurred");
      }
    } catch (error) {
      set({
        isProcessing: false,
        errors: error instanceof Error ? error.message : "An error occurred",
      });
    }
  },
}));

export default useTopUpStore;

export const useTransactionStore = create<TransactionState>((set) => ({
  transactions: [],
  isLoading: false,
  error: null,
  currentPage: 0,
  fetchTransactions: async (page: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/transactions/fetch?page=${page}`, {
        withCredentials: true,
      });
      set({
        transactions: response.data.data.trxs,
        isLoading: false,
        currentPage: page,
      });
    } catch (error) {
      console.error("Error fetching transactions:", error);
      set({ error: "Failed to fetch transactions", isLoading: false });
    }
  },
}));

export const TemplatePublishStore = create<TemplatePublishState>((set) => ({
  isLoading: false,
  success: false,
  error: null,
  publishTemplate: async (data: PublishTemplateData) => {
    set({ error: null, isLoading: false, success: false });
    try {
      const response = await api.post("bulk-sms/reseller/template/publish", {
        data,
      });
      if (response.status === 200) {
        console.log("Form Success");
        set({ success: true, isLoading: false, error: null });
      } else {
        throw new Error(response.data.msg || "Failed to publish template");
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "An unknown error occurred",
        isLoading: false,
      });
    }
  },
}));

export const useCustomerStore = create<CustomerState>((set) => ({
  customers: [],
  fetchCustomers: async () => {
    try {
      const response = await api.get("/bulk-sms/reseller/customers");
      // const result = await response.json()
      if (response.status === 200) {
        set({ customers: response.data.data });
      } else {
        console.error("Failed to fetch customers:", response.data.msg);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  },
}));

export const useUserDetailStore = create<UserDetailStore>((set) => ({
  userDetail: null,
  isLoading: false,
  error: null,
  userAmount: null,
  fetchUserDetail: async (customerId: string) => {
    // Validate customerId
    if (!customerId) {
      set({ error: "Customer ID is required", isLoading: false });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await api.get(
        `/bulk-sms/reseller/customer/${customerId}`
      );
      // console.log("Fetching user information")

      if (response.data.status === "success") {
        set({
          userDetail: response.data.data,
          isLoading: false,
          userAmount: response.data.data.balance,
        });
      } else {
        set({
          error: response.data.msg || "Failed to fetch user data",
          isLoading: false,
        });
      }
    } catch (error: any) {
      console.error("Error fetching user detail:", error);
      set({
        error:
          error.response?.data?.msg ||
          "An error occurred while fetching user data",
        isLoading: false,
      });
    }
  },
}));

export const useCustomerSIDStore = create<CustomerSIDState>((set) => ({
  approved: 0,
  rejected: 0,
  pending: 0,
  total: 0,
  senderIds: [],
  fetchCustomerSenderIDs: async () => {
    try {
      const response = await api.get("/bulk-sms/reseller/senderIDs");
      console.log(response);
      if (response.data.status === "success") {
        const { approved, rejected, pending, total, senderIds } =
          response.data.data;
        set({ approved, rejected, pending, total, senderIds });
      } else {
        console.error("Failed to fetch sender IDs:", response.data.msg);
      }
    } catch (error) {
      console.error("Error fetching sender IDs:", error);
    }
  },
}));

export const useSenderDetailsStore = create<SenderDetailsState>((set) => ({
  customerSenderIDs: [],
  selectedSenderID: "",
  isLoading: false,
  error: null,
  status: null,
  fetchCustomerSenderIDs: async (customerId: string) => {
    set({ isLoading: true, error: null, status: null });
    try {
      // console.log("Fetching customer sender IDs for customerId:", customerId)
      const response = await api.get(
        `/bulk-sms/reseller/senderIDs?customer=${customerId}`
      );
      // console.log("API response:", response.data)
      if (response.data.status === "success") {
        set({ customerSenderIDs: response.data.data });
      } else {
        set({ error: response.data.msg });
      }
    } catch (error) {
      console.error("Error fetching sender IDs:", error);
      set({ error: "Failed to fetch sender IDs" });
    } finally {
      set({ isLoading: false });
    }
  },
  fetchSenderIDDetails: async (customerId: string, senderId: string) => {
    set({ isLoading: true, error: null });
    try {
      // console.log("Fetching sender ID details for customerId:", customerId, "senderId:", senderId)
      const response = await api.get(
        `/bulk-sms/reseller/senderIDs?customer=${customerId}&senderID=${senderId}`
      );
      console.log("API response for sender ID details:", response.data);

      if (response.data.status === "success") {
        console.log(response.data.data);
        set({ selectedSenderID: response.data.data });
      } else {
        set({ error: response.data.msg });
      }
    } catch (error) {
      // console.error("Error fetching sender ID details:", error)
      set({ error: "Failed to fetch sender ID details" });
    } finally {
      set({ isLoading: false });
    }
  },
}));

export const useDenySID = create<DenySIDState>((set) => ({
  error: null,
  isLoading: false,
  fetchdenySID: async (senderID: string, description: string) => {
    set({ error: null, isLoading: true });
    try {
      const response = await api.put(`bulk-sms/reseller/senderID/${senderID}`, {
        status: "rejected",
        description: description,
      });
      if (response.status === 200) {
        set({ isLoading: false, error: null });
        console.log("SID denied successfully", senderID);
      } else {
        set({ error: "Can not make request" });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "An error occurred",
        isLoading: false,
      });
    }
  },
}));

export const usePasswordStore = create<PasswordState>((set, get) => ({
  isLoading: false,
  error: null,
  success: false,

  changePassword: async (data: ChangePasswordData) => {
    set({ isLoading: true, error: null, success: false });

    const response = await api.post("/profile/change-password", {
      data,
    });
    console.log(response.data);
    console.log("Data passwords:", data);
    try {
      // Show success toast
      toast.success(response.data.msg);

      set({
        isLoading: false,
        success: true,
        error: null,
      });

      return response.data;
    } catch (error: any) {
      // Show error toast
      const errorMessage = response?.data?.msg;
      toast.error(errorMessage);

      set({
        isLoading: false,
        error: errorMessage,
        success: false,
      });
      throw error;
    }
  },

  clearState: () => {
    set({ error: null, success: false, isLoading: false });
  },
}));

export const useProfileStore = create<ProfileState>((set, get) => ({
  isLoading: false,
  error: null,
  success: false,

  updateProfile: async (data: UpdateProfileData) => {
    set({ isLoading: true, error: null, success: false });

    const response = await api.put("/profile/update", {
      data,
    });
    console.log("Response",response);
    console.log("Profile update data:", data);
    try {
      // Show success toast
      toast.success(response.data.msg);

      set({
        isLoading: false,
        success: true,
        error: null,
      });

      return response.data;
    } catch (error: any) {
      // Show error toast
      const errorMessage = response?.data?.msg;
      toast.error(errorMessage);

      set({
        isLoading: false,
        error: errorMessage,
        success: false,
      });
      throw error;
    }
  },

  clearState: () => {
    set({ error: null, success: false, isLoading: false });
  },
}));



export const useAccountStatementStore = create<AccountStatementState>((set, get) => ({
  isLoading: false,
  error: null,
  success: false,
  responseData: null,

  getAccountStatement: async (data: AccountStatementData) => {
    set({ isLoading: true, error: null, success: false, responseData: null })

    const response = await api.post("/transactions/account-statement", {
      data,
    })

    console.log("Account response",response)
    console.log("Account statement request data:", data)
    try {

      // Show success toast with the message from backend
      toast.success(response.data.msg)

      set({
        isLoading: false,
        success: true,
        error: null,
        responseData: response.data,
      })

      return response.data
    } catch (error: any) {
      // Show error toast
      const errorMessage = response.data?.msg
      toast.error(errorMessage)

      set({
        isLoading: false,
        error: errorMessage,
        success: false,
        responseData: null,
      })
      throw error
    }
  },

  clearState: () => {
    set({ error: null, success: false, isLoading: false, responseData: null })
  },
}))

export const usePerformanceStore = create<PerformanceState>((set, get) => ({
  performanceData: {
    flash_call: "0.0",
    "sms-otp": "0.0",
    "sms-mo": "0.0",
    "ussd-pull": "0.0",
  },
  isLoading: false,
  error: null,
  currentSpan: "7",

  fetchPerformanceData: async (span) => {
    try {
      set({ isLoading: true, error: null });

      const spanToUse = span || get().currentSpan;

      const response = await api.get(`/performance?span=${spanToUse}`);
      console.log("Span:", spanToUse);
      console.log("API response:", response);

      if (response.data && response.data.data) {
        // Ensure all expected metrics exist in the response, defaulting to "0.0" if not present
        const data = {
          flash_call: response.data.data["flash_call"] || "100.0",
          "sms-otp": response.data.data["sms-otp"] || "100.0",
          "sms-mt": response.data.data["sms-mt"] || "100.0",
          // "ussd-pull": response.data.data["ussd-pull"] || "100.0",
        };
        console.log("DATA DIRECT", response.data.data);
        console.log("DATA MELVIN ADJUST", data);

        set({
          performanceData: data,
          isLoading: false,
        });
      } else {
        const defaultdata = {
          flash_call: "0.00",
          "sms-otp": "0.00",
          "sms-mt": "0.00",
          // "ussd-pull": response.data.data["ussd-pull"] || "100.0",
        };
        // console.log( "DATA DIRECT", response.data.data)
        console.log("DATA default if fetch fails", defaultdata);

        set({
          performanceData: defaultdata,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error("Error fetching performance data:", error);

      // Show toast notification for error
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to fetch performance data");
      }

      set({
        error:
          error instanceof Error ? error.message : "An unknown error occurred",
        isLoading: false,
      });
    }
  },

  setCurrentSpan: (span) => {
    set({ currentSpan: span });
    get().fetchPerformanceData(span);
  },
}));
