import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import api from "@/services/api";
import toast from "react-hot-toast";
import { redirect } from "next/navigation";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  type: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  tokenExpiry: number | null;
  isLoading: boolean;
  error: string | null;
  pendingEmail: string | null;
  phoneNumber: string | null;
  login: (email: string, password: string) => Promise<{ success: boolean }>;
  signup: (signupData: {
    email: string;
    first_name: string;
    last_name: string;
    type?: string;
  }) => Promise<{ success: boolean }>;
  // getPendingEmail: () => Promise<string | null>;
  getPhoneNumber: () => Promise<string | null>;
  isAuthenticated: () => boolean;
  checkTokenValidity: () => boolean;
  fetchPendingEmail: () => Promise<void>;
  setPendingEmail: (email: string) => void;
  forgotpassword: (email: string) => Promise<{
    success: boolean;
    data: {
      message: string;
    };
  }>;
  resetpassword: (
    token: string,
    password: string
  ) => Promise<{
    success: boolean;
    data: {
      message: string;
    };
  }>;
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      tokenExpiry: null,
      isLoading: false,
      error: null,
      pendingEmail: null,
      phoneNumber: null,

      login: async (
        email: string,
        password: string
      ): Promise<{ success: boolean }> => {
        set({ isLoading: true, error: null });

        const response = await api.post("/login", { email, password });
        const data = response.data;
        console.log("login response", response);
        try {
       

          if (data.next === "confirm") {
            set({ isLoading: false, error: data.msg });
            redirect("/success");
            return { success: false };
          }

          if (data.status === "error") {
            const errorMessage = data.msg ;
            set({ isLoading: false, error: errorMessage });
            toast.error(errorMessage);
            // console.log("error login store",errorMessage)
            return { success: false };
          }

          if (data.status === "success") {
            set({
              user: data.user,
              token: data.token, // Assuming the API returns a token
              tokenExpiry: Date.now() + 24 * 60 * 60 * 1000, // Set expiry to 24 hours from now
              isLoading: false,
              error: null,
            });
            toast.success("Login successful!");
            return { success: true };
          }

          return { success: false };
        } catch (error: any) {
         
          set({ isLoading: false, error: data.msg });
          toast.error(data.msg);
          console.log("error login2 store", data.msg)
          return { success: false };
        }
      },
      signup: async (signupData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await api.post(`/register`, signupData);
          console.log(response);

          if (response.data.status === "success") {
            toast.success(response.data.msg);
            set({ isLoading: false });
            return { success: true };
          } else {
            const errorMessage = response.data.msg;
            toast.error(response.data.msg);
            set({ isLoading: false, error: errorMessage });

            return { success: false };
          }
        } catch (error: any) {
          const errorMessage =
            error.response?.data?.msg ||
            "An unexpected error occurred during signup";
          set({ isLoading: false, error: errorMessage });
          toast.error(errorMessage);
          return { success: false };
        }
      },
      // getPendingEmail: async () => {
      //   try {
      //     const response = await api.get("/pending/email");
      //     console.log(response.data.data);
      //     if (response.data.status === 200) {
      //       set({ pendingEmail: response.data.data });
      //       return response.data.data;
      //     }
      //     return null;
      //   } catch (error) {
      //     console.error("Error fetching pending email:", error);
      //     return null;
      //   }
      // },
      fetchPendingEmail: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.get("/pending/email");
          set({ pendingEmail: response.data.email, isLoading: false });
        } catch (error) {
          console.error("Failed to fetch pending email:", error);
          set({
            error: "Failed to fetch pending email",
            isLoading: false,
          });
        }
      },

      setPendingEmail: (email: string) => {
        set({ pendingEmail: email });
      },
      getPhoneNumber: async () => {
        try {
          const response = await api.get("/pending/phone");
          console.log(response.data.data);
          if (response.data.status === 200) {
            set({ phoneNumber: response.data.data });
            return response.data.data;
          }
          return null;
        } catch (error) {
          console.error("Error fetching pending phone number:", error);
          return null;
        }
      },

      forgotpassword: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post("/password/forgot", { email });
          // console.log(response);

          set({ isLoading: false, error: null });

          return {
            success: true,
            data: {
              message:
                response.data.msg ||
                "Reset link sent to your mailbox. It expires in 30 mins",
            },
          };
        } catch (error: any) {
          set({
            isLoading: false,
            error:
              error.response?.data?.msg ||
              "An error occurred while processing your request",
          });

          return {
            success: false,
            data: {
              message:
                error.response?.data?.msg ||
                "An error occurred. Please try again later.",
            },
          };
        }
      },
      resetpassword: async (token: string, password: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await api.post("/password/reset", {
            token,
            password,
          });

          console.log("Reset password response:", response);

          set({ isLoading: false, error: null });

          return {
            success: true,
            data: {
              message:
                response.data.msg || "Password reset successful. Kindly login.",
            },
          };
        } catch (error: any) {
          console.error("Reset password error:", error);

          set({
            isLoading: false,
            error:
              error.response?.data?.msg ||
              "An error occurred while processing your request",
          });

          return {
            success: false,
            data: {
              message:
                error.response?.data?.msg ||
                "Failed to reset password. Please try again.",
            },
          };
        }
      },

      isAuthenticated: () => {
        return get().checkTokenValidity();
      },

      checkTokenValidity: () => {
        const { token, tokenExpiry } = get();
        if (!token || !tokenExpiry) return false;
        const isExpired = Date.now() > tokenExpiry;
        if (isExpired) {
          set({ user: null, token: null, tokenExpiry: null });
          return false;
        }
        return true;
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        tokenExpiry: state.tokenExpiry,
      }),
    }
  )
);

export default useAuthStore;
