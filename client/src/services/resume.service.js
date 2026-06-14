import api from './api';

// Resume Services
export const resumeService = {
  upload: (file, onProgress) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    });
  },
  getAll: () => api.get('/resume'),
  getById: (id) => api.get(`/resume/${id}`),
  delete: (id) => api.delete(`/resume/${id}`),
};

// Analysis Services
export const analysisService = {
  create: (resumeId, jobDescription, jobTitle) =>
    api.post('/analysis', { resumeId, jobDescription, jobTitle }),
  getAll: () => api.get('/analysis'),
  getById: (id) => api.get(`/analysis/${id}`),
  delete: (id) => api.delete(`/analysis/${id}`),
  getStats: () => api.get('/analysis/stats'),
};
