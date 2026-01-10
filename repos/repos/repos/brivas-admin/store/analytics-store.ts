import { create } from "zustand";
import api from "@/lib/api";
import { MessageSquare, Send, Phone, Server } from "lucide-react"
import { ServiceUsageMetric, TopMetrics } from "@/types/api";

// User growth and Engagements types

interface ActiveUser {
  first_name: string;
  last_name: string;
  amountTransacted: string;
}

//Service Usage Metrics types

interface DeliveryDataPoint {
  date: string;
  count: number;
}

interface DeliveryLineGraph {
  "SMS OTP": DeliveryDataPoint[];
  "SELF HOSTED": DeliveryDataPoint[];
  "bulk SMS": DeliveryDataPoint[];
}

interface DeliveryBarGraph {
  "SMS OTP": number;
  "SELF HOSTED": number;
  "bulk SMS": number;
   [key: string]: number
}

// Revenue and Credits types

interface Buyer {
  id: any;
  first_name: string;
  last_name: string;
  amountTransacted: number;
}

interface CreditGraphDataPoint {
  date: string;
  total: number;
}

interface CreditBarData {
  bulk_sms: number;
  sms_otp: number;
  sms_content: number;
}

interface CreditGraphResponse {
  status: string;
  data: CreditGraphDataPoint[];
  message: string;
}

interface CreditBarResponse {
  status: string;
  data: CreditBarData;
  message: string;
}

interface SenderData {
  from: string
  total: number
}

interface SenderIdData {
  mostUsed: SenderData[]
  totalApproved: number
}

export interface AnalyticsState {
  // User growth analytics
  isUserGELoading: boolean;
  geError: string | null;

  usersOverTime: number;
  activeUsers: ActiveUser[];

  getUserGandE: () => Promise<void>;

  //Service Usage analytics
  isLoadingDelivery: boolean;
  deliveryError: string | null;

  totalDeliveryRate: number;
  deliveryLineGraph: DeliveryLineGraph | null;
  deliveryBarGraph: DeliveryBarGraph | [];

  isLoading: boolean
  error: string | null
  serviceUsageMetrics: ServiceUsageMetric[]

   

  getServiceMetrics: () => Promise<void>;


  // Sender id analytics 
  senderIdData: SenderIdData | null
  isLoadingSenderId: boolean
  senderIdError: string | null
  getSenderIdMetrics: () => Promise<void>

  // Revenue and Credit analytics

  isLoadingCreditsGraph: boolean;
  isLoadingCreditsBar: boolean;
  isRevenueLoading: boolean;
  revenueError: string | null;
  creditsGraphError: string | null;
  creditsBarError: string | null;

  totalRevenue: number;
  topRevenueBuyers: Buyer[];
  creditsGraphData: CreditGraphDataPoint[];
  creditsBarData: CreditBarData | null;

  fetchServiceUsageMetrics: () => Promise<void>
  getRevenueCredit: () => Promise<void>;
  getCreditsGraph: (period?: number) => Promise<void>;
  getCreditsBar: () => Promise<void>;
}

const serviceMapping: Record<string, { name: string; icon: React.ComponentType<any>; color: string }> = {
  "sms-otp": { name: "SMS OTP", icon: MessageSquare, color: "#3b82f6" },
  "bulk-sms": { name: "Bulk SMS", icon: Send, color: "#10b981" },
  "flash-call": { name: "Flash Call", icon: Phone, color: "#f59e0b" },
  "self-hosted": { name: "Self Hosted", icon: Server, color: "#8b5cf6" },
}

export const createAnalyticsStore = create<AnalyticsState>((set, get) => ({
  // User growth analytics initials
  isUserGELoading: false,
  geError: null,
  usersOverTime: 0,
  activeUsers: [],
   serviceUsageMetrics: [],
     isLoading: false,
  error: null,

  //Service Usage analytics initials

  isLoadingDelivery: false,
  deliveryError: null,
  totalDeliveryRate: 0,
  deliveryLineGraph: null,
  deliveryBarGraph: [],

  //Sender id 

   senderIdData: null,
  isLoadingSenderId: false,
  senderIdError: null,

  //Revenue and Credit analytics

  isRevenueLoading: false,
  revenueError: null,
  totalRevenue: 0,

  isLoadingCreditsGraph: false,
  isLoadingCreditsBar: false,
  creditsGraphError: null,
  creditsBarError: null,
  creditsBarData: null,
  creditsGraphData: [],
  topRevenueBuyers: [],



  getUserGandE: async () => {
    set({ isUserGELoading: true });
    const response = await api.get("/analytics/user");
    console.log("User growth and engagement", response);
    try {
      if ((response.data.status = "success")) {
        const { activeUsers, usersOverTime } = response.data.data;
        // const usersOvertime = response.data.usersOverTime;
        // const activeUsers = response.data.activeUsers;

        set({
          usersOverTime: usersOverTime,
          activeUsers,
          isUserGELoading: false,
        });
      } else {
        throw new Error(response.data.message || "Request failed");
      }
    } catch (error: any) {
      console.error("Failed to fetch analytics data:", error);
      const errorMessage = error.response?.data?.message || error?.message;

      set({ geError: errorMessage, isUserGELoading: false });
    }
  },
  getServiceMetrics: async () => {
    set({ isLoadingDelivery: true });

    const response = await api.get("/analytics/delivery");

    console.log("Service usage", response);

    try {
      if ((response.data.status = "success")) {
        const { total_deliv_rate, lineGraph, barGraph } = response.data.data;

        set({
          totalDeliveryRate: total_deliv_rate,
          deliveryLineGraph: lineGraph,
          deliveryBarGraph: barGraph,
          isLoadingDelivery: false,
        });
      } else {
        throw new Error(response.data.message || "Request failed");
      }
    } catch (error: any) {
      console.error("Failed to fetch Sercice Usage Metrics", error);

      const errorMessage = error?.response?.data?.message || error?.message;

      set({ deliveryError: errorMessage, isLoadingDelivery: false });
    }
  },
  
  
  getSenderIdMetrics: async () => {
    set({ isLoadingSenderId: true, senderIdError: null })

    try {
     
      const response = await api.get("/analytics/senderId")

      console.log("Sender ID metrics response:", response)

      if (response.data.status === "success") {
        const { mostUsed, totalApproved } = response.data.data

        set({
          senderIdData: { mostUsed, totalApproved },
          isLoadingSenderId: false,
        })
      
      } else {
        throw new Error(response.data.message || "Request failed")
      }
    } catch (error: any) {


      const errorMessage = error?.response?.data?.message || error?.message || "Failed to fetch sender ID data"

      set({
        senderIdError: errorMessage,
        isLoadingSenderId: false,
      })
    }
  },

  getRevenueCredit: async () => {
    set({ isRevenueLoading: true });
    const response = await api.get("/analytics/credits");

    console.log("Revenue and Credit top", response);

    try {
      if ((response.data.status = "success")) {
        const { total_purchased, top_buyers } = response.data.data;

        set({
          topRevenueBuyers: top_buyers,
          totalRevenue: total_purchased,
          isRevenueLoading: false,
        });
      } else {
        throw new Error(
          response.data.message || "Failed to get Revenue and Credit"
        );
      }
    } catch (error: any) {
      console.error("Failed to fetch Revenue and Credit", error);

      const errorMessage = error?.response?.data?.message || error?.message;

      set({ deliveryError: errorMessage, isLoadingDelivery: false });
    }
  },
  getCreditsGraph: async (period: number = 100) => {
    set({ isLoadingCreditsGraph: true, creditsGraphError: null });

    try {
      const response = await api.get(
       ` /analytics/credits/graph?period=${period}`
      );

       console.log("Revenue and Credit graph", response);


      if (response.data.status === "success") {
        const creditsGraphData = response.data.data;

        set({
          creditsGraphData,
          isLoadingCreditsGraph: false,
        });
      } else {
        throw new Error(response.data.message || "Request failed");
      }
    } catch (error: any) {
      console.error("Failed to fetch credits graph data:", error);

      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch credits graph data";

      set({
        creditsGraphError: errorMessage,
        isLoadingCreditsGraph: false,
      });
    }
  },

  getCreditsBar: async () => {
    set({ isLoadingCreditsBar: true, creditsBarError: null });

    try {
      const response = await api.get("/analytics/credits/bar");
       console.log("Revenue and Credit BAR", response);

      if (response.data.status === "success") {
        const creditsBarData = response.data.data;

        set({
          creditsBarData,
          isLoadingCreditsBar: false,
        });
      } else {
        throw new Error(response.data.message || "Request failed");
      }
    } catch (error: any) {
      console.error("Failed to fetch credits bar data:", error);

      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch credits bar data";

      set({
        creditsBarError: errorMessage,
        isLoadingCreditsBar: false,
      });
    }
  },
  fetchServiceUsageMetrics: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get("/services/metric")
      const apiResponse = await response.data
      console.log("fetch Service Usage Metrics ",apiResponse)

      if (apiResponse.status === "success" && apiResponse.data) {
        // Transform API data to ServiceUsageMetric array
        const transformedData: ServiceUsageMetric[] = Object.entries(apiResponse.data).map(([key, value]) => {
          const serviceInfo = serviceMapping[key] || {
            name: key.replace("-", " ").toUpperCase(),
            icon: Server,
            color: "#6b7280",
          }

          return {
            name: serviceInfo.name,
             percentage: String(value),
            icon: serviceInfo.icon,
            color: serviceInfo.color,
            
          }
        })

        set({ serviceUsageMetrics: transformedData, isLoading: false })
      } else {
        throw new Error("Invalid API response format")
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to fetch service usage metrics",
        isLoading: false,
      })
    }
  },
}));
