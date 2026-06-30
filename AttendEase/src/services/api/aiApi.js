import api from './client';

export const aiService = {
  chat: (message) => api.post('/ai/chat', { message }),
  copilot: (courseId) => api.get('/ai/copilot', { params: courseId ? { courseId } : {} }),
  insights: (courseId) => api.get('/ai/insights', { params: courseId ? { courseId } : {} }),
  predictions: (courseId) => api.get('/ai/predictions', { params: courseId ? { courseId } : {} }),
  recommendations: (courseId) => api.get('/ai/recommendations', { params: courseId ? { courseId } : {} }),
  report: (type = 'weekly') => api.post('/ai/report', { type }),
  search: (query) => api.post('/ai/search', { query }),
  simulate: (classesToAttend, totalUpcoming, courseId) =>
    api.post('/ai/simulate', { classesToAttend, totalUpcoming, courseId }),
  simulateBatch: (courseId) => api.post('/ai/simulate/batch', { courseId }),
  classesNeeded: (targetPct = 75, courseId) =>
    api.post('/ai/classes-needed', { targetPct, courseId }),
  getMemory: () => api.get('/ai/memory'),
  clearMemory: () => api.delete('/ai/memory'),
};
