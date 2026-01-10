import { create } from "zustand";
import api from "@/services/api";
import toast from "react-hot-toast";

// Define the service interface based on the API response
export interface Smsservice {
  id: number;
  serviceName: string;
  accountId: string;
  serviceId: string;
  serviceCode: string;
  operator: string;
  smsCallbackUrl: string | null;
  ussdCallbackUrl: string | null;
  subscriptionCallbackUrl: string;
  unsubscriptionCallbackUrl: string;
  contentDeliveryCallbackUrl: string;
  pricePoint: number;
  hostingType: string;
  serviceType: string;
}
export interface Ussdservice {
  id: number;
  serviceName: string;
  accountId: string;
  serviceId: string;
  serviceCode: string;
  operator: string;
  smsCallbackUrl: string | null;
  ussdCallbackUrl: string | null;
  subscriptionCallbackUrl: string;
  unsubscriptionCallbackUrl: string;
  contentDeliveryCallbackUrl: string;
  pricePoint: number;
  hostingType: string;
  serviceType: string;
}

//Logs and monitoring
export interface SMSHistoryItem {
  id: number;
  accountId: string;
  to: string;
  msg: string;
  serviceName: string;
  serviceCode: string;
  operator: string;
  serviceType: string;
  date: string;
}

interface SMSHistoryResponse {
  status: string;
  data: SMSHistoryItem[];
  msg: string;
}

interface SMSHistoryState {
  history: SMSHistoryItem[];
  isLoading: boolean;
  error: string | null;
  fetchHistory: (params: {
    type: string;
    start: string;
    stop: string;
    page: number;
  }) => Promise<void>;
}

interface ServiceState {
  smsServices: Smsservice[];
  ussdServices: Ussdservice[];
  isLoading: boolean;
  smserror: string | null;
  ussderror: string | null;
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;

  // Actions
  // fetchServices: () => Promise<void>
  fetchSmsServices: () => Promise<void>;
  fetchUssdServices: () => Promise<void>;
  createSmsService: (serviceData: Partial<Smsservice>) => Promise<void>;
  updateSmsService: (serviceData: Partial<Smsservice>) => Promise<void>;
  deleteSmsService: (service_id: number) => Promise<void>;

  createUssdService: (serviceData: Partial<Ussdservice>) => Promise<void>;
  updateUssdService: (serviceData: Partial<Ussdservice>) => Promise<void>;
  deleteUssdService: (service_id: number) => Promise<void>;
  setCurrentPage: (page: number) => void;
}

export const useServiceStore = create<ServiceState>((set, get) => ({
  smsServices: [],
  ussdServices: [],
  isLoading: false,
  smserror: null,
  ussderror: null,
  currentPage: 1,
  totalPages: 1,
  itemsPerPage: 5,

  fetchSmsServices: async () => {
    const response = await api.get("/service/fetch?serviceType=sms-mo");
    console.log("Full response", response);

    if (response.status === 200) {
      const smsServices = response.data.data;
      console.log("SMS Services fetched successfully:", smsServices);

      set({ isLoading: true, smserror: null });

      const { itemsPerPage } = get();
      const totalPages = Math.ceil(smsServices.length / itemsPerPage);

      set({
        smsServices,
        isLoading: false,
        totalPages,
      });
    } else {
      toast.error(response.data.msg);
      set({
        isLoading: false,
        smserror: response.data.msg,
        smsServices: [],
      });
    }
  },

  fetchUssdServices: async () => {
    const response = await api.get("/service/fetch?serviceType=ussd");
    // console.log("Full response",response.data)

    if (response.status === 200) {
      const ussdServices = response.data.data;
      set({ isLoading: true, smserror: null });
      // console.log("SMS Services fetched successfully:", smsServices);

      const { itemsPerPage } = get();
      const totalPages = Math.ceil(ussdServices.length / itemsPerPage);

      set({
        ussdServices,
        isLoading: false,
        totalPages,
      });
    } else {
      // console.error("Error fetching services:", error)
      toast.error(response.data.msg);
      set({
        isLoading: false,
        ussderror: response.data.msg,
        ussdServices: [],
      });
    }
  },

  createSmsService: async (serviceData) => {
    const response = await api.post("/service/create", serviceData);
    console.log("Create SMSMT endpoint, ENDPOINT: /service/create", response);
    console.log("SMSMT Data passed to the endpoint", serviceData);
    try {
      set({ isLoading: true, smserror: null });
      console.log("Service created successfully:", response.data);

      // // Refresh the services list after creating
      // console.log("Fetching updated services list...");
      await get().fetchSmsServices();

      return response.data;
    } catch (error) {
      console.error("Error creating SMSMT service:", error);
      console.log("Error SMSMT response", response.data);
      toast.error(response.data.msg);
      set({
        isLoading: false,
        smserror:
          error instanceof Error ? error.message : "Failed to create service",
      });
      throw error;
    }
  },

  createUssdService: async (serviceData) => {
    const response = await api.post("/service/create", serviceData);
    try {
      set({ isLoading: true, ussderror: null });
      console.log(
        "USSD created successfully, ENDPOINT: /service/create :",
        response.data
      );
      console.log("USSD Data passed to the endpoint", serviceData);

      // // Refresh the services list after creating
      // console.log("Fetching updated services list...");
      await get().fetchUssdServices();

      return response.data;
    } catch (error) {
      console.error("Error creating service:", error);
      console.log("Error response", response.data);
      toast.error(response.data.msg);
      set({
        isLoading: false,
        ussderror:
          error instanceof Error ? error.message : "Failed to create service",
      });
      throw error;
    }
  },

  updateSmsService: async (serviceData) => {
    const response = await api.put("/service/update", {
      ...serviceData,
    });
    try {
      set({ isLoading: true, smserror: null });

      // console.log("Update response:", response);
      // console.log("Update response error:", response.data.msg);

      // Refresh the services list after updating
      await get().fetchSmsServices();

      return response.data;
    } catch (error) {
      // console.error("Error updating service:", error);
      toast.error(response.data.msg);
      set({
        isLoading: false,
        smserror:
          error instanceof Error ? error.message : "Failed to update service",
      });
      throw error;
    }
  },
  updateUssdService: async (serviceData) => {
    const response = await api.put("/service/update", {
      ...serviceData,
    });
    try {
      set({ isLoading: true, ussderror: null });

      // console.log("Update response:", response);
      // console.log("Update response error:", response.data.msg);

      // Refresh the services list after updating
      await get().fetchUssdServices();

      return response.data;
    } catch (error) {
      console.error("Error updating service:", error);
      toast.error(response.data.msg);
      set({
        isLoading: false,
        ussderror:
          error instanceof Error ? error.message : "Failed to update service",
      });
      throw error;
    }
  },

  deleteSmsService: async (service_id) => {
    const response = await api.delete(`/service/delete`, {
      data: { service_id },
    });
    console.log("Delete response", response);
    console.log("paaed data", service_id);
    try {
      set({ isLoading: true, smserror: null });
      console.log("Deleting service", response);

      // Refresh the services list after deleting
      await get().fetchSmsServices();
    } catch (error) {
      console.error("Error deleting service:", error);
      toast.error(response.data.msg);
      set({
        isLoading: false,
        smserror:
          error instanceof Error ? error.message : "Failed to delete service",
      });
      throw error;
    }
  },
  deleteUssdService: async (service_id) => {
    const response = await api.delete(`/service/delete`, {
      data: { service_id },
    });
    try {
      set({ isLoading: true, ussderror: null });
      console.log("Deleting service", response);

      // Refresh the services list after deleting
      await get().fetchUssdServices();
    } catch (error) {
      console.error("Error deleting service:", error);
      toast.error(response.data.msg);
      set({
        isLoading: false,
        ussderror:
          error instanceof Error ? error.message : "Failed to delete service",
      });
      throw error;
    }
  },

  setCurrentPage: (page) => {
    set({ currentPage: page });
  },
}));

const useSMSHistoryStore = create<SMSHistoryState>((set) => ({
  history: [],
  isLoading: false,
  error: null,
  fetchHistory: async (params) => {
    try {
      set({ isLoading: true, error: null });

      const { type, start, stop, page } = params;
      const queryParams = new URLSearchParams({
        type,
        start,
        stop,
        page: page.toString(),
      }).toString();
      // console.log("Query Params: ", queryParams);

      const response = await api.get(`/service/history?${queryParams}`);
      console.log(queryParams);
      console.log("history data", response);
      // console.log("SMS History", response);
      // console.log("SMS History DATA", response.data);
      // console.log("SMS History DATA status", response.data.status);

      if (response.data.status === "error") {
        throw new Error("Failed to fetch SMS history");
      }

      const data: SMSHistoryResponse = await response.data.data;
      // console.log("Table data", data);

      if (data.status === "success") {
        set({ history: data.data, isLoading: false });
      } else {
        throw new Error(data.msg);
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

export default useSMSHistoryStore;
