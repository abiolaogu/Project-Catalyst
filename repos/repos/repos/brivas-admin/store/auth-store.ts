import type { StateCreator } from "zustand";
import type { ApiResponse, LoginCredentials, CreateAdminRequest } from "@/types/api";
import api, { tokenManager } from "@/lib/api";

export interface AuthSlice {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;

  login: (credentials: LoginCredentials) => Promise<void>;
  createAdmin: (adminData: CreateAdminRequest) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => void;
  clearError: () => void;
}

// Slice creator
export const createAuthSlice: StateCreator<AuthSlice, [], [], AuthSlice> = (set, get) => ({
  isAuthenticated: false,
  isLoading: false,
  error: null,
  token: null,

  login: async (credentials: LoginCredentials) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.post("/login", credentials);
      const data = response.data;

      if (data.status === "success" && data.token) {
        const token = data.token;

        // Save token in localStorage & cookie
        tokenManager.setToken(token);
        document.cookie = `token=${token}; path=/; max-age=${
          60 * 60 * 24 * 7
        }; secure; samesite=lax`;

        set({
          isAuthenticated: true,
          isLoading: false,
          token,
          error: null,
        });
      } else {
        throw new Error(data.msg || "Login failed");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.msg || error.message || "Login failed";

      set({
        error: errorMessage,
        isLoading: false,
        isAuthenticated: false,
        token: null,
      });
      throw error;
    }
  },

  createAdmin: async (adminData: CreateAdminRequest) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.post<ApiResponse>("/admin/create", adminData);
      const data = response.data;

      if (data.status !== "success") {
        throw new Error(data.msg || "Failed to create admin");
      }

      set({ isLoading: false });
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.msg ||
        error.message ||
        "Failed to create admin";
      set({
        error: errorMessage,
        isLoading: false,
      });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });

    try {
      await api.get("/logout");
    } catch (error: any) {
      console.error("Server logout failed:", error);
    } finally {
      // Clear localStorage + cookie
      tokenManager.removeToken();
      document.cookie =
        "token=; path=/; max-age=0; secure; samesite=strict";

      set({
        isAuthenticated: false,
        isLoading: false,
        token: null,
        error: null,
      });
    }
  },

  checkAuth: () => {
    const token = tokenManager.getToken();
    const hasCookie = typeof document !== "undefined"
      ? document.cookie.includes("token=")
      : false;

    if (token && hasCookie) {
      set({
        isAuthenticated: true,
        token,
      });
    } else {
      set({
        isAuthenticated: false,
        token: null,
      });
    }
  },

  clearError: () => set({ error: null }),
});
