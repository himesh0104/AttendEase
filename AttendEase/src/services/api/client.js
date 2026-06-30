import axios from 'axios';
import { API_CONFIG } from '@/config/apiConfig';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Type': 'web',
  },
  withCredentials: true // Enable sending cookies with requests
});

// Add request interceptor for authentication
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // All service calls use absolute paths relative to API_CONFIG.BASE_URL
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`, {
      headers: config.headers,
      data: config.data
    });
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`[API] Response from ${response.config.url}:`, response.data);
    return response;
  },
  (error) => {
    console.error('[API] Response error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      throw new Error('API endpoint not found. Please check the server configuration.');
    } else if (error.response?.status === 401) {
      // Handle unauthorized access gracefully without hard reloading
      localStorage.removeItem('token');
      // Dispatch a custom event to notify the app instead of forcing a hard redirect
      window.dispatchEvent(new Event('auth:unauthorized'));
      throw new Error('Session expired. Please login again.');
    }
    
    throw new Error(error.response?.data?.message || error.message || 'An error occurred');
  }
);

export default api;
