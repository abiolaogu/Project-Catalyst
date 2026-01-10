import type { StateCreator } from "zustand";
import type { ApiResponse } from "../types/api";
import api from "@/lib/api";

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  username: string | null;
  email: string;
  phone_number: string | null;
  business: {
    name: string;
    type: string;
    email: string;
    address: string;
  };
  status?: "Active" | "Away" | "Inactive"; // Optional since not in API response
  dateJoined?: string; // Optional since not in API response
}

export interface UsersResponse {
  users: User[];
  totalUsers: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface UserMetrics {
  totalRegisteredUsers: number;
  activeUsers: number;
  activeUsersPeriod?: string; // e.g., "7 Days"
}

export interface UsersSlice  {
  // State
  users: User[];
  selectedUser: User | null; // Add selected user state
  userMetrics: UserMetrics | null;
  totalUsers: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  isLoading: boolean;
  isLoadingUser: boolean; // Separate loading state for single user
  isResettingPassword: boolean; // New loading state for password reset
  error: string | null;
  searchQuery: string;
  statusFilter: "All" | "Active" | "Away" | "Inactive";

  // Actions
  fetchUsers: (page?: number, limit?: number) => Promise<any>;
  fetchUserById: (userId: string) => Promise<void>; // New action
  fetchUserMetrics: () => Promise<void>;
  searchUsers: (query: string) => void;
  filterUsersByStatus: (status: "All" | "Active" | "Away" | "Inactive") => void;
  setCurrentPage: (page: number) => void;
  setSelectedUser: (user: User | null) => void; // New action
  updateUserStatus: (
    userId: string,
    status: "Active" | "Away" | "Inactive"
  ) => Promise<void>;
 resetUserPassword: (
  userId: string
) => Promise<{ status: string; message: string }>;

  deleteUser: (userId: string) => Promise<void>;
  exportUsersCSV: () => Promise<void>;
  // clearError: () => void;
  resetFilters: () => void;
}

export const createUserManagementSlice: StateCreator<UsersSlice > = (
  set,
  get
) => ({
  // Initial state
  users: [],
  selectedUser: null,
  userMetrics: null,
  totalUsers: 0,
  totalPages: 0,
  currentPage: 1,
  hasNextPage: false,
  hasPreviousPage: false,
  isLoading: false,
  isLoadingUser: false,
  isResettingPassword: false, // Initialize password reset loading state
  error: null,
  searchQuery: "",
  statusFilter: "All",

  // Actions
  fetchUsers: async (page = 1, limit = 10) => {
    // Ensure page is a valid number and default to 1 if invalid
    const validPage = page && !isNaN(page) && page > 0 ? Math.floor(page) : 1;
    const validLimit =
      limit && !isNaN(limit) && limit > 0 ? Math.floor(limit) : 10;

    // console.log("Fetching users with params:", { validPage, validLimit, originalPage: page, originalLimit: limit });

    set({ isLoading: true, error: null });

    try {
      const { searchQuery, statusFilter } = get();

      console.log("Current filters:", { searchQuery, statusFilter });

      // Build query parameters correctly with validated values
      const params = new URLSearchParams({
        page: validPage.toString(),
        limit: validLimit.toString(),
      });

      if (searchQuery.trim()) {
        params.append("search", searchQuery.trim());
      }

      if (statusFilter !== "All") {
        params.append("status", statusFilter.toLowerCase());
      }

      // Fix URL construction - add ? before params
      const queryString = params.toString();
      const url = `/user/all${queryString ? `?${queryString}` : ""}`;

      const response = await api.get<ApiResponse<UsersResponse>>(url);

      console.log("Users Response data:", response.data);

      // Handle different possible response structures
      let data: UsersResponse;

      if (response.data.status === "success" && response.data.data) {
        // If the response has nested data structure
        data = response.data.data;
        console.log("Using nested data structure:", data);
      } else if (Array.isArray(response.data)) {
        // If the response is directly an array (fallback)
        data = {
          users: response.data,
          totalUsers: response.data.length,
          totalPages: 1,
          currentPage: validPage,
          hasNextPage: false,
          hasPreviousPage: false,
        };
        console.log("Using array fallback structure:", data);
      } else {
        // If response.data itself is the UsersResponse structure
        data = response.data as unknown as UsersResponse;
        console.log("Using direct data structure:", data);
      }

      set({
        users: data.users || [],
        totalUsers: data.totalUsers || 0,
        totalPages: data.totalPages || 1,
        currentPage: data.currentPage || validPage,
        hasNextPage: data.hasNextPage || false,
        hasPreviousPage: data.hasPreviousPage || false,
        isLoading: false,
      });

      return response.data || []; // Return empty array on error
    } catch (error: any) {
      console.error("Error fetching users:", error);
      console.error("Error response:", error?.response);

      const errorMessage =
        error?.response?.data?.msg ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch users";

      console.error("Final error message:", errorMessage);

      set({
        error: errorMessage,
        isLoading: false,
      });
    }
  },

  fetchUserById: async (userId: string) => {
    if (!userId?.trim()) {
      set({ error: "Invalid user ID provided" });
      return;
    }

    set({ isLoadingUser: true, error: null });

    try {
      const response = await api.get<ApiResponse<User>>(
        `/user/all/${userId.trim()}`
      );
      const { data, status } = response.data;

      const userData: User =
        status === "success" && data
          ? data
          : (response.data as unknown as User);

      // Update selected user
      set({ selectedUser: userData, isLoadingUser: false });

      // Sync with users array if user exists
      const { users } = get();
      const existingIndex = users.findIndex((u) => u.id === userId);

      if (existingIndex !== -1) {
        const updatedUsers = [...users];
        updatedUsers[existingIndex] = userData;
        set({ users: updatedUsers });
      }
    } catch (err: any) {
      const status = err?.response?.status;
      const message =
        status === 404
          ? `User with ID ${userId} not found`
          : err?.response?.data?.msg ||
            err?.response?.data?.message ||
            err?.message ||
            "Failed to fetch user";

      set({
        error: message,
        isLoadingUser: false,
        selectedUser: null,
      });
    }
  },

  setSelectedUser: (user: User | null) => {
    console.log("Setting selected user:", user?.id || "null");
    set({ selectedUser: user });
  },

  fetchUserMetrics: async () => {
    console.log("Fetching user metrics...");

    set({ isLoading: true, error: null });

    try {
      const response = await api.get<ApiResponse<UserMetrics>>(
        "/user/all?page=null"
      );

      console.log("User metrics API response:", response);
      console.log("User metrics response data:", response.data);
      console.log("Metrics response status:", response.data.status);

      // Handle the nested response structure
      let data: UserMetrics;

      if (response.data.status === "success" && response.data.data) {
        data = response.data.data;
        console.log("Using nested metrics data:", data);
      } else {
        data = response.data as unknown as UserMetrics;
        console.log("Using direct metrics data:", data);
      }

      console.log("Final user metrics:", data);
      console.log("Total registered users:", data.totalRegisteredUsers);
      console.log("Active users:", data.activeUsers);

      set({ userMetrics: data, isLoading: false });

      console.log("User metrics state updated successfully");
    } catch (error: any) {
      console.error("Error fetching user metrics:", error);
      console.error("Metrics error response:", error?.response);
      console.error("Metrics error data:", error?.response?.data);

      const errorMessage =
        error?.response?.data?.msg ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch user metrics";

      console.error("Final metrics error message:", errorMessage);

      set({
        error: errorMessage,
        isLoading: false,
      });
    }
  },

  searchUsers: (query: string) => {
    console.log("Searching users with query:", query);

    set({ searchQuery: query, currentPage: 1 });
    // Trigger fetch with new search query
    get().fetchUsers(1);
  },

  filterUsersByStatus: (status: "All" | "Active" | "Away" | "Inactive") => {
    console.log("Filtering users by status:", status);

    set({ statusFilter: status, currentPage: 1 });
    // Trigger fetch with new filter
    get().fetchUsers(1);
  },

  setCurrentPage: (page: number) => {
    console.log("Setting current page to:", page);

    // Ensure page is a valid number and greater than 0
    const validPage = page && !isNaN(page) && page > 0 ? Math.floor(page) : 1;

    console.log("Valid page after validation:", validPage);

    if (validPage < 1) {
      console.error("Page number must be greater than 0");
      set({ error: "Page number must be greater than 0" });
      return;
    }

    const { totalPages } = get();
    console.log("Total pages available:", totalPages);

    if (totalPages > 0 && validPage > totalPages) {
      console.error(`Page number ${validPage} cannot exceed ${totalPages}`);
      set({ error: `Page number cannot exceed ${totalPages}` });
      return;
    }

    set({ currentPage: validPage });
    get().fetchUsers(validPage);
  },

  updateUserStatus: async (
    userId: string,
    status: "Active" | "Away" | "Inactive"
  ) => {
    console.log("Updating user status:", { userId, status });

    set({ isLoading: true, error: null });

    try {
      const response = await api.patch<ApiResponse>(`/users/${userId}/status`, {
        status: status.toLowerCase(),
      });

      console.log("Update user status response:", response);

      // Update the user in the local state
      const { users, selectedUser } = get();
      const updatedUsers = users.map((user) =>
        user.id === userId ? { ...user, status } : user
      );

      // Also update selected user if it matches
      const updatedSelectedUser =
        selectedUser?.id === userId
          ? { ...selectedUser, status }
          : selectedUser;

      console.log("Updated users array:", updatedUsers);

      set({
        users: updatedUsers,
        selectedUser: updatedSelectedUser,
        isLoading: false,
      });

      console.log("User status updated successfully");
    } catch (error: any) {
      console.error("Error updating user status:", error);
      console.error("Update status error response:", error?.response?.data);

      const errorMessage =
        error?.response?.data?.msg ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update user status";

      console.error("Final update status error message:", errorMessage);

      set({
        error: errorMessage,
        isLoading: false,
      });
      throw error;
    }
  },

  resetUserPassword: async (userId: string) => {
    if (!userId?.trim()) {
      set({ error: "Invalid user ID provided" });
      throw new Error("Invalid user ID provided");
    }

    console.log("Resetting password for user:", userId);

    set({ isResettingPassword: true, error: null });

    try {
      const response = await api.get(
        `/user/all/${userId.trim()}/resetPassword`
      );

      console.log("Reset password response:", response);

      // Handle different response structures
      const { data, status, message } = response.data;

      if (status === "success" || response.status === 200) {
        set({ isResettingPassword: false });
        console.log("Password reset successful");
        return {
          status: "success",
          message:
            message ||
            data?.message ||
            "Password reset instructions sent successfully",
        };
      } else {
        throw new Error(message || "Password reset failed");
      }
    } catch (error: any) {
      console.error("Error resetting password:", error);
      console.error("Reset password error response:", error?.response?.data);

      const errorMessage =
        error?.response?.data?.msg ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to reset password";

      console.error("Final reset password error message:", errorMessage);

      set({
        error: errorMessage,
        isResettingPassword: false,
      });
      throw new Error(errorMessage);
    }
  },

  deleteUser: async (userId: string) => {
    console.log("Deleting user with ID:", userId);

    set({ isLoading: true, error: null });

    try {
      console.log("Sending delete request to API for user ID:", userId);
      const response = await api.delete<ApiResponse>(
        `/user/all/${userId.trim()}/delete`
      );

      console.log("Delete user response:", response);

      // Remove the user from the local state
      const { users, totalUsers, selectedUser } = get();
      const updatedUsers = users.filter((user) => user.id !== userId);

      // Clear selected user if it's the one being deleted
      const updatedSelectedUser =
        selectedUser?.id === userId ? null : selectedUser;

      console.log("Users before deletion:", users.length);
      console.log("Users after deletion:", updatedUsers.length);
      console.log("Total users before deletion:", totalUsers);

      set({
        users: updatedUsers,
        selectedUser: updatedSelectedUser,
        totalUsers: Math.max(0, totalUsers - 1),
        isLoading: false,
      });

      // If current page is empty after deletion, go to previous page
      if (updatedUsers.length === 0 && get().currentPage > 1) {
        console.log("Current page is empty, going to previous page");
        get().setCurrentPage(get().currentPage - 1);
      }

      console.log("User deleted successfully");
    } catch (error: any) {
      console.error("Error deleting user:", error);
      console.error("Delete user error response:", error?.response?.data);

      const errorMessage =
        error?.response?.data?.msg ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete user";

      console.error("Final delete user error message:", errorMessage);

      set({
        error: errorMessage,
        isLoading: false,
      });
      throw error;
    }
  },

  exportUsersCSV: async () => {
    console.log("Exporting users to CSV...");

    set({ isLoading: true, error: null });

    try {
      const { searchQuery, statusFilter } = get();

      console.log("Export filters:", { searchQuery, statusFilter });

      // Build query parameters for export
      const params = new URLSearchParams();

      if (searchQuery.trim()) {
        params.append("search", searchQuery.trim());
      }

      if (statusFilter !== "All") {
        params.append("status", statusFilter.toLowerCase());
      }

      const queryString = params.toString();
      const url = `/users/export${queryString ? `?${queryString}` : ""}`;

      console.log("Export URL:", url);

      const response = await api.get(url, {
        responseType: "blob",
      });

      console.log("Export response:", response);

      // Create and trigger download
      const blob = new Blob([response.data], { type: "text/csv" });
      const url_blob = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const filename = `users-export-${
        new Date().toISOString().split("T")[0]
      }.csv`;

      console.log("Creating download with filename:", filename);

      link.href = url_blob;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url_blob);

      set({ isLoading: false });

      console.log("CSV export completed successfully");
    } catch (error: any) {
      console.error("Error exporting users CSV:", error);
      console.error("Export error response:", error?.response?.data);

      const errorMessage =
        error?.response?.data?.msg ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to export users";

      console.error("Final export error message:", errorMessage);

      set({
        error: errorMessage,
        isLoading: false,
      });
    }
  },

  // clearError: () => {
  //   console.log("Clearing error state");
  //   set({ error: null });
  // },

  resetFilters: () => {
    console.log("Resetting filters to default");

    set({
      searchQuery: "",
      statusFilter: "All",
      currentPage: 1,
    });

    console.log("Filters reset, fetching users with default settings");
    get().fetchUsers(1);
  },
});