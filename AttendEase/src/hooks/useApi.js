import { useState, useCallback } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api.config';

const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const request = useCallback(async (endpoint, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios({
        url: `${API_CONFIG.BASE_URL}${endpoint}`,
        ...options,
        headers: {
          ...API_CONFIG.HEADERS,
          ...options.headers,
        },
      });

      setData(response.data);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'An error occurred';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const get = useCallback((endpoint, options = {}) => {
    return request(endpoint, { ...options, method: 'GET' });
  }, [request]);

  const post = useCallback((endpoint, data, options = {}) => {
    return request(endpoint, { ...options, method: 'POST', data });
  }, [request]);

  const put = useCallback((endpoint, data, options = {}) => {
    return request(endpoint, { ...options, method: 'PUT', data });
  }, [request]);

  const del = useCallback((endpoint, options = {}) => {
    return request(endpoint, { ...options, method: 'DELETE' });
  }, [request]);

  return {
    loading,
    error,
    data,
    get,
    post,
    put,
    delete: del,
  };
};

export default useApi; 