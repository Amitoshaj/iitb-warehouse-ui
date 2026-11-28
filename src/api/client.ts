import axios from 'axios';

// Respect various standard environment variable configurations for API URL
const getBaseUrl = (): string => {
  // 1. Check window-injected or process.env variables (if configured)
  const env = (import.meta as any).env || {};
  const processEnv = typeof process !== 'undefined' ? process.env : {};

  const url =
    env.VITE_API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    env.API_BASE_URL ||
    processEnv.VITE_API_BASE_URL ||
    processEnv.REACT_APP_API_BASE_URL ||
    processEnv.API_BASE_URL ||
    'http://127.0.0.1:8000';

  // Strip trailing slash if present
  return url.replace(/\/+$/, '');
};

export const API_BASE_URL = getBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Automatically inject Authorization token if user is logged in
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('iitb_wms_token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth token expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized on a protected endpoint, clean up token
      if (!error.config.url.includes('/api/auth/login/')) {
        localStorage.removeItem('iitb_wms_token');
        localStorage.removeItem('iitb_wms_user');
      }
    }
    return Promise.reject(error);
  }
);
