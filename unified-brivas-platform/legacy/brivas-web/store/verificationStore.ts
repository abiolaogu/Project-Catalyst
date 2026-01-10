import { create } from "zustand";
import api from "@/services/api";
import toast from "react-hot-toast";

export interface FlashCall {
  from: string;
  to: string;
  date: string;
  time: string;
  status: "delivered" | "fail" | "pending";
}
export interface Sms {
  from: string;
  to: string;
  date: string;
  time: string;
  status: "delivered" | "fail" | "pending";
}
interface SmsMetrics {
  percentages: {
    delivered: number;
    pending: number;
    failed: number;
  };
  index: {
    delivered: number;
    pending: number;
    failed: number;
    total: number;
  };
}
interface FlashCallMetrics {
  percentages: {
    delivered: number;
    pending: number;
    failed: number;
  };
  index: {
    delivered: number;
    pending: number;
    failed: number;
    total: number;
  };
}
interface VoiceOtpMetrics {
  percentages: {
    delivered: number;
    pending: number;
    failed: number;
  };
  index: {
    delivered: number;
    pending: number;
    failed: number;
    total: number;
  };
}

// type MetricPercentages = {
//   delivered: number;
//   pending: number;
//   failed: number;
// };

// type MetricIndex = {
//   delivered: number;
//   pending: number;
//   failed: number;
//   total: number;
// };

// type MetricResponse = {
//   msg: string;
//   data: {
//     percentages: MetricPercentages;
//     index: MetricIndex;
//   };
// };

interface VerificationState {
  error: any;
  isLoading: boolean;
  response: any;
  isLoadingSmsOtp: boolean;
  isLoadingVoiceOtp: boolean;
  isTestingOtp: boolean; // New state for testing status
  smsOtpResponse: any;
  VoiceOtpResponse: any;
  testOtpResponse: any; // New state for test response
  setupFlashCall: (webhookUrl: string) => Promise<any>;
  setupVoiceOtp: (webhookUrl: string) => Promise<any>;
  setupSmsOtp: (webhookUrl: string, digit: string) => Promise<any>;
  getSmsOtpDetails: () => Promise<any>;
  smsOtpTest: (webhookUrl: string, digit: string) => Promise<any>; // New function

  isEnabled: boolean | null;
  isFCEnabled: boolean | null;
  isVoiceEnabled: boolean | null;
  enableError: string | null;
  enableFCError: string | null;
  enableVoiceError: string | null;
  enableIsLoading: boolean;
  enableFCisLoading: boolean;
  enableVoiceisLoading: boolean;
  fetchSmsServiceStatus: () => Promise<void>;
  fetchVoiceServiceStatus: () => Promise<void>;
  fetchFlashCallServiceStatus: () => Promise<void>;
  toggleSmsService: () => Promise<void>;
  toggleFlashCallService: () => Promise<void>;
  toggleVoiceService: () => Promise<void>;

  flashCalls: FlashCall[];
  isFCTableLoading: boolean;
  fcTableError: string | null;
  fetchFlashCallsTable: () => Promise<void>;

  smsTable: Sms[];
  smsTableError: string | null;
  isSmsTableLoading: boolean;
  fetchSmsOtpTable: () => Promise<void>;


  voiceTable: Sms[];
  voiceTableError: string | null;
  isVoiceTableLoading: boolean;
  fetchVoiceOtpTable: () => Promise<void>;

  metrics: SmsMetrics | null;
  isLoadingSMSMetrics: boolean;
  errorSMSMetrics: string | null;
  fetchSmsMetrics: () => Promise<void>;

  isLoadingVoiceMetrics: boolean;
  errorVoiceMetrics: string | null;
  voiceMetrics: VoiceOtpMetrics | null;
  fetchVoiceMetrics: ()=> Promise<void>;

  isLoadingFlashCallMetrics: boolean;
  errorFlashCallMetrics: string | null;
  flashCallMetrics: FlashCallMetrics | null;
  fetchFlashCallMetrics: ()=> Promise<void>;




  loadingSMSMetric: boolean;
  errorSMSMetric: string | null;
  data: any | null;
  fetchMonthSMSMetrics: (span: number) => Promise<void>;


  loadingVoiceMetric: boolean;
  errorVoiceMetric: string | null;
  voiceData: any | null;
  fetchMonthVoiceMetrics: (span: number) => Promise<void>;


  loadingFlashCallMetric: boolean
  errorFlashCallMetric: string | null;
  flashCallData: any | null;
  fetchMonthFlashCallMetrics: (span:number)=> Promise<void>;
}

// const initialMetrics = {
//   percentages: {
//     delivered: 0,
//     pending: 0,
//     failed: 0,
//   },
//   index: {
//     delivered: 0,
//     pending: 0,
//     failed: 0,
//     total: 0,
//   },
// };

export const useVerificationStore = create<VerificationState>((set, get) => ({
  isLoading: false,
  response: null,
  isLoadingSmsOtp: false,
  isTestingOtp: false,
  smsOtpResponse: null,
  testOtpResponse: null,
  error: null,
  enableIsLoading: false,
  enableFCisLoading: false,
  flashCalls: [],
  isFCTableLoading: false,
  fcTableError: null,
  enableError: null,
  isEnabled: null,
  isFCEnabled: null,
  enableFCError: null,
  smsTableError: null,
  voiceTableError:null,
  isVoiceEnabled:null,
  enableVoiceError:null,
  enableVoiceisLoading: false,
  isSmsTableLoading: false,
  isVoiceTableLoading: false,
  smsTable: [],
  voiceTable:[],
  isLoadingVoiceOtp: false,
  VoiceOtpResponse: null,

  metrics: null,
  isLoadingSMSMetrics: false,
  errorSMSMetrics: null,

  flashCallMetrics: null,
  errorFlashCallMetrics: null,
  isLoadingFlashCallMetrics: false,

  voiceMetrics: null,
  errorVoiceMetrics: null,
  isLoadingVoiceMetrics: false,

  loadingSMSMetric: false,
  errorSMSMetric: null,
  data: null,

  loadingVoiceMetric: false,
  errorVoiceMetric: null,
  voiceData:null,


  loadingFlashCallMetric: false,
  errorFlashCallMetric: null,
  flashCallData: null,

  setupFlashCall: async (webhook: string) => {
    set({ isLoading: true, response: null });
    const response = await api.post("/flash-call/setup", {
      webhook,
    });
    try {
      console.log("Setup Flash Call", response);
      console.log(webhook);
      set({ isLoading: false, response });
      //   toast.success(response.data.msg);
      return response;
    } catch (error) {
      //   toast.error(response.data.msg);
      console.error("Failed to setup flash call:", error);
      const errorResponse = error;
      set({
        isLoading: false,
        response: errorResponse,
      });
      return errorResponse;
    }
  },
  setupVoiceOtp: async (webhook: string) => {
    set({ isLoadingVoiceOtp: true, VoiceOtpResponse: null });
    const response = await api.post("/voice-otp/setup", {
      webhook,
    });
    try {

      console.log("Setup Voice OTP", response);
      console.log(webhook);
      set({ isLoadingVoiceOtp: false, VoiceOtpResponse: response });
      //   toast.success(response.data.msg);
      return response;
    } catch (error) {
      //   toast.error(response.data.msg);
      console.error("Failed to setup flash call:", error);
      const errorResponse = error;
      set({
        isLoadingVoiceOtp: false,
        VoiceOtpResponse: errorResponse,
      });
      return errorResponse;
    }
  },

  setupSmsOtp: async (webhook: string, digit: string) => {
    set({ isLoadingSmsOtp: true, smsOtpResponse: null });
    const response = await api.put("/sms/otp/setup", {
      webhook,
      digit,
    });
    // console.log("WEBHOOK", webhook)
    // console.log("DIGIT", digit)
    // console.log("SETUP response",response);
    // console.log("SETUP response message",response.data.msg);
    try {

      set({ isLoadingSmsOtp: false, smsOtpResponse: response });
      console.log("SETUP response SUCCESS",response);
      // toast.success(response.data.msg)
      return response;
    } catch (error) {
      // toast.error(response.data.msg)
      // console.error("Failed to setup SMS OTP:", error);
      console.log("SETUP response ERROR:", response);
      set({
        isLoadingSmsOtp: false,
        smsOtpResponse: error,
      });
      throw error;
    }
  },

  smsOtpTest: async (webhook: string, digit: string) => {
    set({ isTestingOtp: true, testOtpResponse: null, error: null });
    const response = await api.post("/sms/otp/test", {
      webhook,
      digit,
    });
    console.log("Test response:", response);
    console.log("Test response message:", response.data.msg);
    try {

      set({ isTestingOtp: false, testOtpResponse: response });
      // toast.success(response.data.msg)
      return response;
    } catch (error) {
      // toast.error(response.data.msg)
      console.error("Failed to test SMS OTP:", error);
      set({
        isTestingOtp: false,
        testOtpResponse: error,
        error: "Failed to test SMS OTP",
      });
      throw error;
    }
  },

  getSmsOtpDetails: async () => {
    try {
      set({ isLoadingSmsOtp: true, error: null });
      const response = await api.get("/sms/otp/get-details");
      console.log("SMSOTP details",response);

      set({
        smsOtpResponse: response,
        isLoadingSmsOtp: false,
      });
    } catch (error: any) {
      set({
        error: error.message || "Failed to get SMS OTP details",
        isLoadingSmsOtp: false,
      });
    }
  },

  fetchSmsServiceStatus: async () => {
    set({ enableError: null, enableIsLoading: true });
    try {
      const response = await api.get("/app/isEnabled?slug=sms-otp");
      // console.log(response)
      set({ isEnabled: response.data.data.enabled, enableIsLoading: false });
    } catch (error) {
      set({
        enableError: "Failed to fetch sms-otp service status",
        enableIsLoading: false,
      });
    }
  },
  fetchVoiceServiceStatus: async () => {
    set({ enableVoiceError: null, enableVoiceisLoading: true });
    try {
      const response = await api.get("/app/isEnabled?slug=voice-otp");
      // console.log(response)
      set({ isVoiceEnabled: response.data.data.enabled, enableVoiceisLoading: false });
    } catch (error) {
      set({
        enableVoiceError: "Failed to fetch sms-otp service status",
        enableVoiceisLoading: false,
      });
    }
  },

  fetchFlashCallServiceStatus: async () => {
    set({ enableFCError: null, enableFCisLoading: true });
    try {
      const response = await api.get("/app/isEnabled?slug=flash-call");
      set({
        isFCEnabled: response.data.data.enabled,
        enableFCisLoading: false,
      });
    } catch (error) {
      set({
        enableFCError: "Failed to fetch flash-call service status",
        enableFCisLoading: false,
      });
    }
  },


  toggleSmsService: async () => {
    const currentStatus = get().isEnabled;
    if (currentStatus === null) return; // Don't toggle if status is unknown

    set({ enableIsLoading: true, enableError: null });
    try {
      const newStatus = !currentStatus;
      const response = await api.post("/apps/enable", {
        status: newStatus ? "enabled" : "disabled",
        slug: "sms-otp",
      });

      if (response.data.status === "success") {
        set({ isEnabled: newStatus, enableIsLoading: false });
      } else {
        throw new Error("Failed to update status");
      }
    } catch (error) {
      set({
        enableError: `Failed to ${
          get().isEnabled ? "disable" : "enable"
        } sms-otp service`,
        enableIsLoading: false,
      });
    }
  },

  toggleFlashCallService: async () => {
    const currentStatus = get().isFCEnabled;
    if (currentStatus === null) return;

    set({ enableFCisLoading: true, enableFCError: null });

    try {
      const newStatus = !currentStatus;
      const response = await api.post("/apps/enable", {
        status: newStatus ? "enabled" : "disabled",
        slug: "flash-call",
      });
      console.log(response)
      if (response.data.status === "success") {
        set({ isFCEnabled: newStatus, enableFCisLoading: false });
      } else {
        throw new Error("Failed to update status");
      }
    } catch (error) {
      set({
        enableFCError: `Failed to ${
          get().isEnabled ? "disable" : "enable"
        } FlashCall service`,
        enableFCisLoading: false,
      });
    }
  },
  toggleVoiceService: async () => {
    const currentStatus = get().isVoiceEnabled;
    if (currentStatus === null) return;

    set({ enableVoiceisLoading: true, enableVoiceError: null });

    try {
      const newStatus = !currentStatus;
      const response = await api.post("/apps/enable", {
        status: newStatus ? "enabled" : "disabled",
        slug: "voice-otp",
      });
      console.log(response)
      if (response.data.status === "success") {
        set({ isVoiceEnabled: newStatus, enableVoiceisLoading: false });
      } else {
        throw new Error("Failed to update status");
      }
    } catch (error) {
      set({
        enableVoiceError: `Failed to ${
          get().isEnabled ? "disable" : "enable"
        } FlashCall service`,
        enableVoiceisLoading: false,
      });
    }
  },
  fetchFlashCallsTable: async () => {
    const response = await api.get("/sms/otp/history");
    try {
      set({ isFCTableLoading: true, fcTableError: null });
      if (response.data.status === "success") {
        set({ flashCalls: response.data.data, isFCTableLoading: false });
      } else {
        throw new Error(
          response.data.msg || "Failed to fetch flash call history"
        );
      }
    } catch (error) {
      // console.error("Error fetching flash call history:", error);
      set({
        fcTableError:
          error instanceof Error ? error.message : "An unknown error occurred",
        isFCTableLoading: false,
      });
    }
  },
  fetchSmsOtpTable: async ()=>{

    const response = await api.get("/flash-call/history");
    console.log(response)

    try{
      set({isSmsTableLoading: true, smsTableError: null })
      if(response.data.status ===  "success"){
        set({ smsTable: response.data.data, isSmsTableLoading: false });
      }
      else{
        throw new Error(response.data.msg)
      }
    }catch(error){
      // console.error("Error fetching SMS OTP history:", error);
      set({
        smsTableError:
          error instanceof Error? error.message : "An unknown error occurred",
        isSmsTableLoading: false,
      });
    }

  },
  fetchVoiceOtpTable: async ()=>{

    const response = await api.get("/voice-otp/history");
    console.log("Voice Table",response)

    try{
      set({isVoiceTableLoading: true, voiceTableError: null })
      if(response.data.status ===  "success"){
        set({ voiceTable: response.data.data, isVoiceTableLoading: false });
      }
      else{
        throw new Error(response.data.msg)
      }
    }catch(error){
      // console.error("Error fetching SMS OTP history:", error);
      set({
        voiceTableError:
          error instanceof Error? error.message : "An unknown error occurred",
          isVoiceTableLoading: false,
      });
    }

  },
  fetchSmsMetrics: async () => {
    try {
      set({ isLoadingSMSMetrics: true, errorSMSMetrics: null });

      const response = await api.get("/sms/otp/metric/perc");

      if (response.data.msg === "fetched") {
        set({
          metrics: response.data.data,
          isLoadingSMSMetrics: false,
        });
      } else {
        throw new Error("Failed to fetch SMS metrics");
      }
    } catch (error) {
      console.error("Error fetching SMS metrics:", error);
      set({
        errorSMSMetrics:
          error instanceof Error ? error.message : "An unknown error occurred",
        isLoadingSMSMetrics: false,
        metrics: null,
      });
    }
  },
  
  fetchVoiceMetrics: async ()=>{
    const response = await api.get('/voice-otp/metric/perc');
    // console.log(response)
    // console.log(span)
    console.log("Voice index",response.data.data)
    try{
      set({ isLoadingVoiceMetrics: true, errorVoiceMetrics: null });
      if(response.data.msg === "fetched"){
        set({
          voiceMetrics: response.data.data,
          isLoadingVoiceMetrics: false,
        });
      }
      else{
        throw new Error(response.data.msg)
      }

    }catch(error){
      set({ isLoadingVoiceMetrics: false, errorVoiceMetrics:response.data.msg})

    }
  },
  fetchFlashCallMetrics: async ()=>{
    const response = await api.get('/flash-call/otp/metric/perc');
    try{
      set({ isLoadingFlashCallMetrics: true, errorFlashCallMetrics: null });
      if(response.data.msg === "fetched"){
        set({
          flashCallMetrics: response.data.data,
          isLoadingFlashCallMetrics: false,
        });
      }
      else{
        throw new Error(response.data.msg)
      }

    }catch(error){
      set({ isLoadingFlashCallMetrics: false, errorFlashCallMetrics:response.data.msg})

    }
  },
  fetchMonthSMSMetrics: async (span: number) => {
    try {
      set({ loadingSMSMetric: true, errorSMSMetric: null });
      const data  = await api.get(
        `/sms/otp/metric/perc?span=${span}`
      );
      console.log("DATA",data.data.data.percentages)
      console.log("Percentage delivered",data.data.data.percentages.delivered)

      set({ data: data.data.data, loadingSMSMetric: false });
    } catch (error) {
      set({
        errorSMSMetric:
          error instanceof Error ? error.message : "An unknown error occurred",
        loadingSMSMetric: false,
      });
    }
  },
  fetchMonthVoiceMetrics: async (span: number) => {
    try {
      set({ loadingVoiceMetric: true, errorVoiceMetric: null });
      const data  = await api.get(
        `/voice-otp/metric/perc?span=${span}`
      );
      console.log("Voice Month performance",data.data.data.percentages)
      console.log("Percentage",data.data.data.percentages)

      set({ voiceData: data.data.data, loadingVoiceMetric: false });
    } catch (error) {
      set({
        errorVoiceMetric:
          error instanceof Error ? error.message : "An unknown error occurred",
          loadingVoiceMetric: false,
      });
    }
  },
  fetchMonthFlashCallMetrics: async (span: number) => {
    const response = await api.get(`/flash-call/otp/metric/perc?span=${span}`)
    try{
      set({ loadingFlashCallMetric: true, errorFlashCallMetric: null });
      if(response.data.msg === "fetched"){
        set({
          flashCallData: response.data.data,
          loadingFlashCallMetric: false,
        });
      }
      else{
        throw new Error(response.data.msg)
      }

    }catch(error){
      set({ loadingFlashCallMetric: false, errorFlashCallMetric:response.data.msg})
    }
  }
}));
