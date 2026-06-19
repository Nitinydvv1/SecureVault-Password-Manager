import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5050/api",

  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    // Dynamic import/retrieval of state to avoid circular dependency
    try {
      const { token } = api.getState();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // If store hasn't initialized or state function isn't bound yet
      const token = localStorage.getItem("sv_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// We will bind this method in the store to allow the interceptor to read state
api.getState = () => ({});

export default api;
