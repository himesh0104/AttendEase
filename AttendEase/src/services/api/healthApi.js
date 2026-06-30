import api from './client';

export const healthService = {
  ping: async () => {
    const response = await api.get('/health');
    return response.data;
  }
};
