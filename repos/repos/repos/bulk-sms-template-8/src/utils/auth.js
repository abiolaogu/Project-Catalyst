import Cookies from "js-cookie";

export const auth = {
  setAuth: (token, userData = null, expiresIn = null) => {
    // Set the token in a cookie
    Cookies.set("token", token, {
      expires: expiresIn ? expiresIn / 86400 : undefined,
      path:"/"
    }); // Convert seconds to days
    sessionStorage.setItem("token", token);
    // Debug: Log when token is set
    console.log("Auth - Token Set:", token);

    if (userData) {
      // Set user data in a cookie
      Cookies.set("userData", JSON.stringify(userData), {
        expires: expiresIn ? expiresIn / 86400 : undefined,
      });

      // Debug: Log user data
      console.log("Auth - User Data Set:", userData);
    }

    if (expiresIn) {
      const expirationTime = new Date().getTime() + expiresIn * 1000;
      Cookies.set("tokenExpiration", expirationTime.toString(), {
        expires: expiresIn / 86400,
      });

      // Debug: Log token expiration
      console.log("Auth - Token Expiration Set:", expirationTime);
    }
  },

  getToken: () => {
    return Cookies.get("token");
  },

  getUserData: () => {
    const userData = Cookies.get("userData");
    return userData ? JSON.parse(userData) : null;
  },

  isAuthenticated: () => {
    const token = Cookies.get("token");
    const expiration = Cookies.get("tokenExpiration");

    if (!token) return false;

    if (expiration) {
      const now = new Date().getTime();
      if (now > parseInt(expiration)) {
        auth.logout();
        return false;
      }
    }

    return true;
  },

  logout: () => {
    Cookies.remove("token");
    Cookies.remove("userData");
    Cookies.remove("tokenExpiration");

    // Debug: Log logout action
    console.log("Auth - User Logged Out");
  },
};

// Use Vite env variable for base URL
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const api = {
  fetch: async (url, options = {}) => {
    // Determine if the URL is absolute or relative
    const fullUrl = url.startsWith("http") ? url : `${BASE_URL}${url}`;

    const headers = {
      ...options.headers,
      "Content-Type": "application/json",
    };

    // Remove Content-Type for FormData to let browser set it automatically
    if (options.body instanceof FormData) {
      delete headers["Content-Type"];
    }

    // Only add Authorization header if token exists
    const token = Cookies.get("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(fullUrl, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          Cookies.remove("token");
          window.location.href = "/signin";
          throw new Error("Session expired. Please login again.");
        }

        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Request failed with status ${response.status}`
        );
      }

      return response;
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  },

  get: async (url, options = {}) => {
    try {
      const response = await api.fetch(url, { ...options, method: "GET" });
      return response;
    } catch (error) {
      throw error;
    }
  },

  post: (url, data, options = {}) => {
    const config = {
      ...options,
      method: "POST",
    };

    // If rawBody is true, use the data as-is (for FormData)
    if (options.rawBody) {
      config.body = data;
    } else {
      config.body = JSON.stringify(data);
    }

    return api.fetch(url, config);
  },

  put: (url, data, options = {}) => {
    const config = {
      ...options,
      method: "PUT",
    };

    // If rawBody is true, use the data as-is (for FormData)
    if (options.rawBody) {
      config.body = data;
    } else {
      config.body = JSON.stringify(data);
    }

    return api.fetch(url, config);
  },

  getResellerTemplate: async () => {
    try {
      const response = await api.get("/reseller-template");
      const data = await response.json();
      return data.template;
    } catch (error) {
      console.error("Failed to fetch reseller template:", error);
      throw error;
    }
  },
};
