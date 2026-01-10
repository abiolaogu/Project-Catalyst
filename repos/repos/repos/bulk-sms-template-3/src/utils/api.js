import Cookies from "js-cookie";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const api = {
  fetch: async (url, options = {}) => {
    // Determine if the URL is absolute or relative
    const fullUrl = url.startsWith("http") ? url : `${BASE_URL}${url}`;

    const headers = {
      ...options.headers,
      "Content-Type": "application/json",
      Cookies: Cookies.get("token"),
    };

    // Remove Content-Type for FormData to let browser set it automatically
    if (options.body instanceof FormData) {
      delete headers["Content-Type"];
    }

    // Only add Authorization header if token exists
    const token = Cookies.get("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      headers.Cookies = `token=${token}`;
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
