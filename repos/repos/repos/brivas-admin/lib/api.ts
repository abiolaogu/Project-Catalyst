import axios from "axios";

const isLocal = typeof window !== "undefined" && window.location.hostname === "localhost";

const API_URL = isLocal
  ? process.env.NEXT_PUBLIC_API_URL_LOCAL
  : process.env.NEXT_PUBLIC_API_URL_LIVE;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Token management utilities
export const tokenManager = {
  getToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("auth_token");
  },
  
  setToken: (token: string): void => {
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  },
  
  removeToken: (): void => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  },
};

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    // Add token to requests if it exists
    const token = tokenManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response && error.response.status === 401) {
//       // Token expired or invalid - remove it
//       tokenManager.removeToken();
//       // Optionally redirect to login
//       if (typeof window !== "undefined") {
//         window.location.href = "/";
//       }
//     }
//     return Promise.reject(error);
//   }
// );

export default api;