import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
    console.error('API Response Error:', errorMessage);
    return Promise.reject(error);
  }
);

export const opportunityAPI = {
  // Create opportunity
  create: (data) => api.post('/opportunity', data),
  
  // Get all opportunities
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.pipeline_status) params.append('pipeline_status', filters.pipeline_status);
    if (filters.approval_status) params.append('approval_status', filters.approval_status);
    return api.get(`/opportunity?${params}`);
  },
  
  // Get opportunity by ID
  getById: (id) => api.get(`/opportunity/${id}`),
  
  // Update opportunity
  update: (id, data) => api.put(`/opportunity/${id}`, data),
  
  // Override approval
  overrideApproval: (id, data) => api.put(`/opportunity/${id}/override`, data),
  
  // Get audit logs
  getAuditLogs: (opportunityId = null) => {
    const params = opportunityId ? `?opportunityId=${opportunityId}` : '';
    return api.get(`/opportunity/audit${params}`);
  },
  
  // Get AI processing logs
  getAILogs: () => api.get('/ai/processing-logs'),
  
  // Evaluate opportunity with detailed logs
  evaluateWithDetails: (data) => api.post('/ai/evaluate', data)
};

export default api;
