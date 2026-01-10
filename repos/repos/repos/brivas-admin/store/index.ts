// "use client";
// import { create } from "zustand";
// import { shallow } from "zustand/shallow";
// import { useShallow } from "zustand/react/shallow";
// import { devtools } from "zustand/middleware";
// import { type AuthSlice, createAuthSlice } from "./auth-store";
// import { type OverviewSlice, createOverviewSlice } from "./overview-store";
// // import { UsersSlice } from "../store/user-store";
// import { type SenderIdsSlice, createSenderIdsSlice } from "./sender-id-store";
// import { type DashboardSlice, createDashboardSlice } from "./dashboard-store";
// import { createUserManagementSlice } from "../store/user-store"

// // Combined store type
// export type BrivasAdminStore = AuthSlice &
//   OverviewSlice &
//   // UsersSlice &
//   SenderIdsSlice &
//   DashboardSlice;
//   createUserManagementSlice;  


// // Create the combined store
// export const useBrivasAdminStore = create<BrivasAdminStore>()(
//   devtools(
//     (...args) => ({
//       ...createAuthSlice(...args),
//       ...createOverviewSlice(...args),
//       ...createSenderIdsSlice(...args),
//       ...createDashboardSlice(...args),
//        ...createUserManagementSlice(...args),  
//     }),
//     {
//       name: "brivas-admin-store",
//     }
//   )
// );

// // Selector hooks for better performance, now using shallow comparison
// export const useAuth = () =>
//   useBrivasAdminStore(
//     useShallow((state) => ({
//       isAuthenticated: state.isAuthenticated,
//       isLoading: state.isLoading,
//       error: state.error,
//       login: state.login,
//       createAdmin: state.createAdmin,
//       logout: state.logout,
//       clearError: state.clearError,
//     }))

//     // shallow
//   );

// export const useOverview = () =>
//   useBrivasAdminStore(
//     useShallow((state) => ({
//       metrics: state.metrics,
//       graphData: state.graphData,
//       isLoading: state.isLoading,
//       error: state.error,
//       fetchOverview: state.fetchOverview,
//       fetchOverviewGraph: state.fetchOverviewGraph,
//       clearError: state.clearError,
//     }))
//     // shallow
//   );

// export const useUsers = () =>
//   useBrivasAdminStore(
//     useShallow((state) => ({
//       users: state.users,
//       selectedUser: state.selectedUser,
//       userMetrics: state.userMetrics,
//       userGraphData: state.userGraphData,
//       userSenderIdOverview: state.userSenderIdOverview,
//       currentPage: state.currentPage,
//       total: state.total,
//       perPage: state.perPage,
//       totalPages: state.totalPages,
//       isLoading: state.isLoading,
//       error: state.error,
//       fetchUsers: state.fetchUsers,
//       fetchUserById: state.fetchUserById,
//       fetchUserMetrics: state.fetchUserMetrics,
//       fetchUserGraphData: state.fetchUserGraphData,
//       fetchUserSenderIdOverview: state.fetchUserSenderIdOverview,
//       createUser: state.createUser,
//       setSelectedUser: state.setSelectedUser,
//       clearError: state.clearError,
//     }))
//     // shallow
//   );

// export const useSenderIds = () =>
//   useBrivasAdminStore(
//     useShallow((state) => ({
//       senderIds: state.senderIds,
//       senderIdMetrics: state.senderIdMetrics,
//       senderIdDetail: state.senderIdDetail,
//       isLoading: state.isLoading,
//       error: state.error,
//       fetchSenderIds: state.fetchSenderIds,
//       fetchSenderIdMetrics: state.fetchSenderIdMetrics,
//       fetchSenderIdDetail: state.fetchSenderIdDetail,
//       validateSenderId: state.validateSenderId,
//       clearError: state.clearError,
//     }))
//     // shallow
//   );

// export const useDashboard = () =>
//   useBrivasAdminStore(
//     useShallow((state) => ({
//       topMetrics: state.topMetrics,
//       serviceUsageMetrics: state.serviceUsageMetrics,
//       isLoading: state.isLoading,
//       error: state.error,
//       fetchTopMetrics: state.fetchTopMetrics,
//       fetchServiceUsageMetrics: state.fetchServiceUsageMetrics,
//       forwardTransactions: state.forwardTransactions,
//       clearError: state.clearError,

//        // Add delivery analytics properties
//       // totalDeliveryRate: state.totalDeliveryRate,
//       // deliveryLineGraph: state.deliveryLineGraph,
//       // deliveryBarGraph: state.deliveryBarGraph,
//       // isLoadingDelivery: state.isLoadingDelivery,
//       // deliveryError: state.deliveryError,

//       // // Add sender ID analytics properties
//       // senderIdData: state.senderIdData,
//       // isLoadingSenderId: state.isLoadingSenderId,
//       // senderIdError: state.senderIdError,
      
//       // // Add the new action functions
//       // getServiceMetrics: state.getServiceMetrics,
//       // getSenderIdMetrics: state.getSenderIdMetrics,
//     }))
//     // shallow
//   );


// export const useUserManagement = () =>
//   useBrivasAdminStore(
//     useShallow((state) => ({
//       users: state.users,
//       userMetrics: state.userMetrics,
//       totalUsers: state.totalUsers,
//       totalPages: state.totalPages,
//       currentPage: state.currentPage,
//       hasNextPage: state.hasNextPage,
//       hasPreviousPage: state.hasPreviousPage,
//       isLoading: state.isLoading,
//       isResettingPassword: state.isResettingPassword, 
//       error: state.error,
//       searchQuery: state.searchQuery,
//       statusFilter: state.statusFilter,
//       fetchUsers: state.fetchUsers,
//       fetchUserById: state.fetchUserById,
//       fetchUserMetrics: state.fetchUserMetrics,
//       searchUsers: state.searchUsers,
//       filterUsersByStatus: state.filterUsersByStatus,
//       setCurrentPage: state.setCurrentPage,
//       updateUserStatus: state.updateUserStatus,
//       resetUserPassword: state.resetUserPassword, 
//       deleteUser: state.deleteUser,
//       exportUsersCSV: state.exportUsersCSV,
//       clearError: state.clearError,
//       resetFilters: state.resetFilters,
//     }))
//   )


"use client";
import { create } from "zustand";
import { shallow } from "zustand/shallow";
import { useShallow } from "zustand/react/shallow";
import { devtools } from "zustand/middleware";
import { type AuthSlice, createAuthSlice } from "./auth-store";
import { type OverviewSlice, createOverviewSlice } from "./overview-store";
import { UsersSlice } from "./user-store";
import { type SenderIdsSlice, createSenderIdsSlice } from "./sender-id-store";
import { type DashboardSlice, createDashboardSlice } from "./dashboard-store";
import { createUserManagementSlice } from "../store/user-store"

// Combined store type
export type BrivasAdminStore = AuthSlice &
  OverviewSlice &
  UsersSlice &
  SenderIdsSlice &
  DashboardSlice;
  createUserManagementSlice;  // ✅ added


// Create the combined store
export const useBrivasAdminStore = create<BrivasAdminStore>()(
  devtools(
    (...args) => ({
      ...createAuthSlice(...args),
      ...createOverviewSlice(...args),
      ...createSenderIdsSlice(...args),
      ...createDashboardSlice(...args),
       ...createUserManagementSlice(...args),  // ✅ added
    }),
    {
      name: "brivas-admin-store",
    }
  )
);

// Selector hooks for better performance, now using shallow comparison
export const useAuth = () =>
  useBrivasAdminStore(
    useShallow((state) => ({
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
      error: state.error,
      login: state.login,
      checkAuth: state.checkAuth,
      createAdmin: state.createAdmin,
      logout: state.logout,
      clearError: state.clearError,
    }))

    // shallow
  );

export const useOverview = () =>
  useBrivasAdminStore(
    useShallow((state) => ({
      metrics: state.metrics,
      graphData: state.graphData,
      isLoading: state.isLoading,
      error: state.error,
      fetchOverview: state.fetchOverview,
      fetchOverviewGraph: state.fetchOverviewGraph,
      clearError: state.clearError,
    }))
    // shallow
  );

export const useUsers = () =>
  useBrivasAdminStore(
    useShallow((state) => ({
      users: state.users,
      selectedUser: state.selectedUser,
      userMetrics: state.userMetrics,
      // userGraphData: state.userGraphData,
      // userSenderIdOverview: state.userSenderIdOverview,
      currentPage: state.currentPage,
      // total: state.total,
      // perPage: state.perPage,
      totalPages: state.totalPages,
      isLoading: state.isLoading,
      error: state.error,
      fetchUsers: state.fetchUsers,
      fetchUserById: state.fetchUserById,
      fetchUserMetrics: state.fetchUserMetrics,
      // fetchUserGraphData: state.fetchUserGraphData,
      // fetchUserSenderIdOverview: state.fetchUserSenderIdOverview,
      // createUser: state.createUser,
      setSelectedUser: state.setSelectedUser,
      clearError: state.clearError,
    }))
    // shallow
  );

export const useSenderIds = () =>
  useBrivasAdminStore(
    useShallow((state) => ({
      senderIds: state.senderIds,
      senderIdMetrics: state.senderIdMetrics,
      senderIdDetail: state.senderIdDetail,
      isLoading: state.isLoading,
      error: state.error,
      fetchSenderIds: state.fetchSenderIds,
      fetchSenderIdMetrics: state.fetchSenderIdMetrics,
      fetchSenderIdDetail: state.fetchSenderIdDetail,
      validateSenderId: state.validateSenderId,
      clearError: state.clearError,
    }))
    // shallow
  );

export const useDashboard = () =>
  useBrivasAdminStore(
    useShallow((state) => ({
      topMetrics: state.topMetrics,
      serviceUsageMetrics: state.serviceUsageMetrics,
      isLoading: state.isLoading,
      error: state.error,
      fetchTopMetrics: state.fetchTopMetrics,
      fetchServiceUsageMetrics: state.fetchServiceUsageMetrics,
      forwardTransactions: state.forwardTransactions,
      clearError: state.clearError,

       // Add delivery analytics properties
      // totalDeliveryRate: state.totalDeliveryRate,
      // deliveryLineGraph: state.deliveryLineGraph,
      // deliveryBarGraph: state.deliveryBarGraph,
      // isLoadingDelivery: state.isLoadingDelivery,
      // deliveryError: state.deliveryError,

      // // Add sender ID analytics properties
      // senderIdData: state.senderIdData,
      // isLoadingSenderId: state.isLoadingSenderId,
      // senderIdError: state.senderIdError,
      
      // // Add the new action functions
      // getServiceMetrics: state.getServiceMetrics,
      // getSenderIdMetrics: state.getSenderIdMetrics,
    }))
    // shallow
  );


export const useUserManagement = () =>
  useBrivasAdminStore(
    useShallow((state) => ({
      users: state.users,
      userMetrics: state.userMetrics,
      totalUsers: state.totalUsers,
      totalPages: state.totalPages,
      currentPage: state.currentPage,
      hasNextPage: state.hasNextPage,
      hasPreviousPage: state.hasPreviousPage,
      isLoading: state.isLoading,
      isResettingPassword: state.isResettingPassword, 
      error: state.error,
      searchQuery: state.searchQuery,
      statusFilter: state.statusFilter,
      fetchUsers: state.fetchUsers,
      fetchUserById: state.fetchUserById,
      fetchUserMetrics: state.fetchUserMetrics,
      searchUsers: state.searchUsers,
      filterUsersByStatus: state.filterUsersByStatus,
      setCurrentPage: state.setCurrentPage,
      updateUserStatus: state.updateUserStatus,
      resetUserPassword: state.resetUserPassword, 
      deleteUser: state.deleteUser,
      exportUsersCSV: state.exportUsersCSV,
      clearError: state.clearError,
      resetFilters: state.resetFilters,
    }))
  )