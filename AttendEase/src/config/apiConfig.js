const FALLBACK_BASE_URL = "https://attend-ease-cila.vercel.app/api";

export const API_CONFIG = {
  BASE_URL: typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL
    : FALLBACK_BASE_URL
};


