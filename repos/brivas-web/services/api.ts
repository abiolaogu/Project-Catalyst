import axios from "axios";


const isLocal = typeof window !== "undefined" && window.location.hostname === "localhost";

const API_URL = isLocal
  ? process.env.NEXT_PUBLIC_API_URL_LOCAL
  : process.env.NEXT_PUBLIC_API_URL_LIVE;

// const API_URL = "http://localhost:3003";
// const API_URL = "http://stage.brivas.io/sola";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any custom headers here if needed
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Redirect to login page or handle unauthorized access
      // window.location.href = "/login"
    }
    // return Promise.reject(error);
    return error?.response ?? error;
  }
);

export default api;
