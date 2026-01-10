// import type { StateCreator } from "zustand"
// import type { ApiResponse, ForwardTransactionRequest, ServiceUsageMetric, TopMetrics } from "../types/api"
// import api from "@/lib/api"

// export interface DashboardSlice {
//   // State
//   topMetrics: TopMetrics | null
//   serviceUsageMetrics: ServiceUsageMetric | null
//   isLoading: boolean
//   error: string | null

//   // Actions
//   fetchTopMetrics: () => Promise<void>
//   fetchServiceUsageMetrics: () => Promise<void>
//   forwardTransactions: (data: ForwardTransactionRequest) => Promise<void>
//   clearError: () => void
// }

// export const createDashboardSlice: StateCreator<DashboardSlice> = (set, get) => ({
//   // Initial state
//   topMetrics: null,
//   serviceUsageMetrics: null,
//   isLoading: false,
//   error: null,

//   // Actions
//   fetchTopMetrics: async () => {
//     set({ isLoading: true, error: null })

//     try {
//       // const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/user/metric`, {
//       //   method: "GET",
//       //   credentials: "include",
//       // })
      
//       // if (!response.ok) {
//         //   throw new Error("Failed to fetch top metrics")
//         // }
        
//         // const json: ApiResponse<TopMetrics> = await response.json()
//         // const data = json.data ?? (json as unknown as TopMetrics)
//       const response = await api.get<ApiResponse>("/user/metric")

//       // handle the nested response structure
//       const data = response.data.data || (response.data as unknown as TopMetrics)

//       set({ topMetrics: data as TopMetrics, isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to fetch top metrics",
//         isLoading: false,
//       })
//     }
//   },

//   fetchServiceUsageMetrics: async () => {
//     set({ isLoading: true, error: null })

//     try {
//       // const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/services/metric`, {
//       //   method: "GET",
//       //   credentials: "include",
//       // })

//       // if (!response.ok) {
//       //   throw new Error("Failed to fetch service usage metrics")
//       // }

//       // const json: ApiResponse<ServiceUsageMetric> = await response.json()
//       // const data = json.data ?? (json as unknown as ServiceUsageMetric)
//       const response = await api.get<ApiResponse>("/services/metric")
//       const data = response.data as ServiceUsageMetric
//       set({ serviceUsageMetrics: data, isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to fetch service usage metrics",
//         isLoading: false,
//       })
//     }
//   },

//   forwardTransactions: async (transactionData: ForwardTransactionRequest) => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/service/trx/forward`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         credentials: "include",
//         body: JSON.stringify(transactionData),
//       })

//       if (!response.ok) {
//         throw new Error("Failed to forward transactions")
//       }

//       set({ isLoading: false })
//     } catch (error) {
//       set({
//         error: error instanceof Error ? error.message : "Failed to forward transactions",
//         isLoading: false,
//       })
//       throw error
//     }
//   },

//   clearError: () => set({ error: null }),
// })


//dashboard-store.ts connecting to frontend
// import type { StateCreator } from "zustand"
// import type { ApiResponse, ForwardTransactionRequest, ServiceUsageMetric, TopMetrics } from "../types/api"
// import api from "@/lib/api"

// // New interfaces for the additional endpoints
// export interface DeliveryAnalytics {
//   total_deliv_rate: number
//   lineGraph: {
//     [serviceName: string]: Array<{
//       date: string
//       count: number
//     }>
//   }
//   barGraph: {
//     [serviceName: string]: number
//   }
// }

// export interface SenderIdAnalytics {
//   mostUsed: Array<{
//     from: string
//     total: number
//   }>
//   totalApproved: number
// }



// export interface DashboardSlice {
//   // State
//   topMetrics: TopMetrics | null
//   serviceUsageMetrics: ServiceUsageMetric[] | null
//   deliveryAnalytics: DeliveryAnalytics | null
//   senderIdAnalytics: SenderIdAnalytics | null
//   isLoading: boolean
//   error: string | null

//   // Actions
//   fetchTopMetrics: () => Promise<void>
//   fetchServiceUsageMetrics: () => Promise<void>
//   fetchDeliveryAnalytics: () => Promise<void>
//   fetchSenderIdAnalytics: () => Promise<void>
//   forwardTransactions: (data: ForwardTransactionRequest) => Promise<void>
//   clearError: () => void
// }

// export const createDashboardSlice: StateCreator<DashboardSlice> = (set, get) => ({
//   // Initial state
//   topMetrics: null,
//   serviceUsageMetrics: null,
//    deliveryAnalytics: null,
//   senderIdAnalytics: null,
//   isLoading: false,
//   error: null,

//   // Actions
//   fetchTopMetrics: async () => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await api.get<ApiResponse<TopMetrics>>("/user/metric")
      
//       // Handle different response structures
//       let data: TopMetrics;
      
//       if (response.data.status === "success" && response.data.data) {
//         data = response.data.data;
//       } else {
//         data = response.data as unknown as TopMetrics;
//       }

//       set({ topMetrics: data, isLoading: false })
//     } catch (error: any) {
//       const errorMessage = error?.response?.data?.msg || 
//                           error?.response?.data?.message || 
//                           error?.message || 
//                           "Failed to fetch top metrics"
      
//       set({
//         error: errorMessage,
//         isLoading: false,
//       })
//     }
//   },

//   fetchServiceUsageMetrics: async () => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await api.get<ApiResponse<ServiceUsageMetric[]>>("/services/metric")
      
//       // Handle different response structures
//       let data: ServiceUsageMetric[];
      
//       if (response.data.status === "success" && response.data.data) {
//         data = response.data.data;
//       } else if (Array.isArray(response.data)) {
//         data = response.data;
//       } else {
//         data = response.data as unknown as ServiceUsageMetric[];
//       }
      

//       set({ serviceUsageMetrics: data, isLoading: false })
//     } catch (error: any) {
//       const errorMessage = error?.response?.data?.msg || 
//                           error?.response?.data?.message || 
//                           error?.message || 
//                           "Failed to fetch service usage metrics"
      
//       set({
//         error: errorMessage,
//         isLoading: false,
//       })
//     }
//   },
  
  
//   fetchDeliveryAnalytics: async () => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await api.get<ApiResponse<DeliveryAnalytics>>("/analytics/delivery")
//       console.log("Delivery Analytics Response:", response.data)
      
//       let data: DeliveryAnalytics;
      
//       if (response.data.status === "success" && response.data.data) {
//         data = response.data.data;
//       } else {
//         data = response.data as unknown as DeliveryAnalytics;
//       }

//       set({ deliveryAnalytics: data, isLoading: false })
//     } catch (error: any) {
//       const errorMessage = error?.response?.data?.msg || 
//                           error?.response?.data?.message || 
//                           error?.message || 
//                           "Failed to fetch delivery analytics"
      
//       set({
//         error: errorMessage,
//         isLoading: false,
//       })
//     }
//   },

//   fetchSenderIdAnalytics: async () => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await api.get<ApiResponse<SenderIdAnalytics>>("/analytics/senderId")
      
//       let data: SenderIdAnalytics;
      
//       if (response.data.status === "success" && response.data.data) {
//         data = response.data.data;
//       } else {
//         data = response.data as unknown as SenderIdAnalytics;
//       }

//       set({ senderIdAnalytics: data, isLoading: false })
//     } catch (error: any) {
//       const errorMessage = error?.response?.data?.msg || 
//                           error?.response?.data?.message || 
//                           error?.message || 
//                           "Failed to fetch sender ID analytics"
      
//       set({
//         error: errorMessage,
//         isLoading: false,
//       })
//     }
//   },

//   forwardTransactions: async (transactionData: ForwardTransactionRequest) => {
//     set({ isLoading: true, error: null })

//     try {
//       const response = await api.post<ApiResponse>("/service/trx/forward", transactionData)
      
//       if (response.data.status !== "success") {
//         throw new Error("Failed to forward transactions")
//       }

//       set({ isLoading: false })
//     } catch (error: any) {
//       const errorMessage = error?.response?.data?.msg || 
//                           error?.response?.data?.message || 
//                           error?.message || 
//                           "Failed to forward transactions"
      
//       set({
//         error: errorMessage,
//         isLoading: false,
//       })
//       throw error
//     }
//   },

//   clearError: () => set({ error: null }),
// })


// store/dashboard.ts
// 

// import type { StateCreator } from "zustand"
// import type {
//   ApiResponse,
//   ForwardTransactionRequest,
//   ServiceUsageMetric,
//   TopMetrics,
// } from "../types/api"
// import api from "@/lib/api"

// interface DeliveryDataPoint {
//   date: string;
//   count: number;
// }

// interface DeliveryLineGraph {
//   "SMS OTP": DeliveryDataPoint[];
//   "SELF HOSTED": DeliveryDataPoint[];
//   "bulk SMS": DeliveryDataPoint[];
// }

// interface DeliveryBarGraph {
//   "SMS OTP": number;
//   "SELF HOSTED": number;
//   "bulk SMS": number;
//    [key: string]: number
// }

// interface SenderData {
//   from: string
//   total: number
// }

// interface SenderIdData {
//   mostUsed: SenderData[]
//   totalApproved: number
// }

// export interface DashboardSlice {
//   // State
//   topMetrics: TopMetrics | null
//   serviceUsageMetrics: ServiceUsageMetric[] | null
//   isLoading: boolean
//   error: string | null

//   // Service Usage analytics
//   isLoadingDelivery: boolean;
//   deliveryError: string | null;
//   totalDeliveryRate: number;
//   deliveryLineGraph: DeliveryLineGraph | null;
//   deliveryBarGraph: DeliveryBarGraph | [];

//   // Sender id analytics 
//   senderIdData: SenderIdData | null
//   isLoadingSenderId: boolean
//   senderIdError: string | null

//   // Actions
//   fetchTopMetrics: () => Promise<void>
//   fetchServiceUsageMetrics: () => Promise<void>
//   forwardTransactions: (data: ForwardTransactionRequest) => Promise<void>
//   clearError: () => void
  
//   // New actions
//   getServiceMetrics: () => Promise<void>;
//   getSenderIdMetrics: () => Promise<void>;
// }

// export const createDashboardSlice: StateCreator<DashboardSlice> = (set, get) => ({
//   // Initial state
//   topMetrics: null,
//   serviceUsageMetrics: null,
//   isLoading: false,
//   error: null,

//   // Service Usage analytics initials
//   isLoadingDelivery: false,
//   deliveryError: null,
//   totalDeliveryRate: 0,
//   deliveryLineGraph: null,
//   deliveryBarGraph: [],

//   // Sender id analytics
//   senderIdData: null,
//   isLoadingSenderId: false,
//   senderIdError: null,

//   // Fetch Top Metrics
//   fetchTopMetrics: async () => {
//     set({ isLoading: true, error: null })
//     try {
//       const response = await api.get<ApiResponse<TopMetrics>>("/user/metric")
//       console.log("TopMetrics raw response:", response.data)

//       let data: TopMetrics
//       if (response.data.status === "success" && response.data.data) {
//         data = response.data.data
//       } else {
//         data = response.data as unknown as TopMetrics
//       }

//       set({ topMetrics: data, isLoading: false })
//     } catch (error: any) {
//       console.error("TopMetrics fetch error:", error)
//       set({
//         error:
//           error?.response?.data?.msg ||
//           error?.response?.data?.message ||
//           error?.message ||
//           "Failed to fetch top metrics",
//         isLoading: false,
//       })
//     }
//   },

//   // Fetch Service Usage Metrics
//   fetchServiceUsageMetrics: async () => {
//     set({ isLoading: true, error: null })
//     try {
//       const response = await api.get<ApiResponse<ServiceUsageMetric[]>>("/services/metric")
//       console.log("ServiceUsageMetrics raw response:", response.data)

//       let data: ServiceUsageMetric[]
//       if (response.data.status === "success" && response.data.data) {
//         data = response.data.data
//       } else if (Array.isArray(response.data)) {
//         data = response.data
//       } else {
//         data = response.data as unknown as ServiceUsageMetric[]
//       }

//       set({ serviceUsageMetrics: data, isLoading: false })
//     } catch (error: any) {
//       console.error("ServiceUsageMetrics fetch error:", error)
//       set({
//         error:
//           error?.response?.data?.msg ||
//           error?.response?.data?.message ||
//           error?.message ||
//           "Failed to fetch service usage metrics",
//         isLoading: false,
//       })
//     }
//   },

//   // Forward Transactions
//   forwardTransactions: async (transactionData: ForwardTransactionRequest) => {
//     set({ isLoading: true, error: null })
//     try {
//       const response = await api.post<ApiResponse>("/service/trx/forward", transactionData)
//       console.log("ForwardTransactions response:", response.data)

//       if (response.data.status !== "success") {
//         throw new Error("Failed to forward transactions")
//       }

//       set({ isLoading: false })
//     } catch (error: any) {
//       console.error("ForwardTransactions error:", error)
//       set({
//         error:
//           error?.response?.data?.msg ||
//           error?.response?.data?.message ||
//           error?.message ||
//           "Failed to forward transactions",
//         isLoading: false,
//       })
//       throw error
//     }
//   },

//   // Clear Error
//   clearError: () => set({ error: null }),

//   // Get Service Metrics
//   getServiceMetrics: async () => {
//     set({ isLoadingDelivery: true });

//     const response = await api.get("/analytics/delivery");
//     console.log("Fetching service usage metrics delivery...");
//     // console.log("analytics delivery response:", response);
  

//     try {
//       if ((response.data.status = "success")) {
//         const { total_deliv_rate, lineGraph, barGraph } = response.data.data;

//         set({
//           totalDeliveryRate: total_deliv_rate,
//           deliveryLineGraph: lineGraph,
//           deliveryBarGraph: barGraph,
//           isLoadingDelivery: false,
//         });
//       } else {
//         throw new Error(response.data.message || "Request failed");
//       }
//     } catch (error: any) {
//       console.error("Failed to fetch Service Usage Metrics", error);

//       const errorMessage = error?.response?.data?.message || error?.message;

//       set({ deliveryError: errorMessage, isLoadingDelivery: false });
//     }
//   },
  
//   // Get Sender ID Metrics
//   getSenderIdMetrics: async () => {
//     set({ isLoadingSenderId: true, senderIdError: null })

//     try {
//       const response = await api.get("/analytics/senderId")
//       console.log("Fetching sender ID metrics...")

//       console.log("Sender ID metrics response:", response)

//       if (response.data.status === "success") {
//         const { mostUsed, totalApproved } = response.data.data

//         set({
//           senderIdData: { mostUsed, totalApproved },
//           isLoadingSenderId: false,
//         })
      
//       } else {
//         throw new Error(response.data.message || "Request failed")
//       }
//     } catch (error: any) {
//       const errorMessage = error?.response?.data?.message || error?.message || "Failed to fetch sender ID data"

//       set({
//         senderIdError: errorMessage,
//         isLoadingSenderId: false,
//       })
//     }
//   },
// })

import type { StateCreator } from "zustand"
import type {
  ApiResponse,
  ForwardTransactionRequest,
  ServiceUsageMetric,
  TopMetrics,
} from "../types/api"
import api from "@/lib/api"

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

interface SenderData {
  from: string
  total: number
}

interface SenderIdData {
  mostUsed: SenderData[]
  totalApproved: number
}

export interface DashboardSlice {
  // State
  topMetrics: TopMetrics | null
  serviceUsageMetrics: ServiceUsageMetric[] | null
  isLoading: boolean
  error: string | null

  // Service Usage analytics
  isLoadingDelivery: boolean;
  deliveryError: string | null;
  totalDeliveryRate: number;
  deliveryLineGraph: DeliveryLineGraph | null;
  deliveryBarGraph: DeliveryBarGraph | [];

  // Sender id analytics 
  senderIdData: SenderIdData | null
  isLoadingSenderId: boolean
  senderIdError: string | null

  // Actions
  fetchTopMetrics: () => Promise<void>
  fetchServiceUsageMetrics: () => Promise<void>
  forwardTransactions: (data: ForwardTransactionRequest) => Promise<void>
  clearError: () => void
  
  // New actions
  getServiceMetrics: () => Promise<void>;
  getSenderIdMetrics: () => Promise<void>;
}

export const createDashboardSlice: StateCreator<DashboardSlice> = (set, get) => ({
  // Initial state
  topMetrics: null,
  serviceUsageMetrics: null,
  isLoading: false,
  error: null,

  // Service Usage analytics initials
  isLoadingDelivery: false,
  deliveryError: null,
  totalDeliveryRate: 0,
  deliveryLineGraph: null,
  deliveryBarGraph: [],

  // Sender id analytics
  senderIdData: null,
  isLoadingSenderId: false,
  senderIdError: null,

  // Fetch Top Metrics
  fetchTopMetrics: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get<ApiResponse<TopMetrics>>("/user/metric")
      console.log("TopMetrics raw response:", response.data)

      let data: TopMetrics
      if (response.data.status === "success" && response.data.data) {
        data = response.data.data
      } else {
        data = response.data as unknown as TopMetrics
      }

      set({ topMetrics: data, isLoading: false })
    } catch (error: any) {
      console.error("TopMetrics fetch error:", error)
      set({
        error:
          error?.response?.data?.msg ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch top metrics",
        isLoading: false,
      })
    }
  },

  // Fetch Service Usage Metrics
  fetchServiceUsageMetrics: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get<ApiResponse<ServiceUsageMetric[]>>("/services/metric")
      console.log("ServiceUsageMetrics raw response:", response.data)

      let data: ServiceUsageMetric[]
      if (response.data.status === "success" && response.data.data) {
        data = response.data.data
      } else if (Array.isArray(response.data)) {
        data = response.data
      } else {
        data = response.data as unknown as ServiceUsageMetric[]
      }

      set({ serviceUsageMetrics: data, isLoading: false })
    } catch (error: any) {
      console.error("ServiceUsageMetrics fetch error:", error)
      set({
        error:
          error?.response?.data?.msg ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch service usage metrics",
        isLoading: false,
      })
    }
  },

  // Forward Transactions
  forwardTransactions: async (transactionData: ForwardTransactionRequest) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.post<ApiResponse>("/service/trx/forward", transactionData)
      console.log("ForwardTransactions response:", response.data)

      if (response.data.status !== "success") {
        throw new Error("Failed to forward transactions")
      }

      set({ isLoading: false })
    } catch (error: any) {
      console.error("ForwardTransactions error:", error)
      set({
        error:
          error?.response?.data?.msg ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to forward transactions",
        isLoading: false,
      })
      throw error
    }
  },

  // Clear Error
  clearError: () => set({ error: null }),

  // Get Service Metrics - FIXED THIS FUNCTION
  getServiceMetrics: async () => {
    set({ isLoadingDelivery: true, deliveryError: null });

    try {
      console.log("Fetching service usage metrics delivery...");
      const response = await api.get("/analytics/delivery");
      console.log("analytics delivery response:", response.data);

      // FIXED: Changed assignment (=) to comparison (===)
      if (response.data.status === "success") {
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
      console.error("Failed to fetch Service Usage Metrics", error);

      const errorMessage = error?.response?.data?.message || error?.message || "Failed to fetch delivery metrics";

      set({ 
        deliveryError: errorMessage, 
        isLoadingDelivery: false 
      });
    }
  },
  
  // Get Sender ID Metrics
  getSenderIdMetrics: async () => {
    set({ isLoadingSenderId: true, senderIdError: null })

    try {
      const response = await api.get("/analytics/senderId")
      console.log("Fetching sender ID metrics...")
      console.log("Sender ID metrics response:", response.data)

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
})