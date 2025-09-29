const FALLBACK_BASE_URL = "https://attendease-1-falf.onrender.com/api";

export const API_CONFIG = {
  BASE_URL: typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL
    : FALLBACK_BASE_URL
};


