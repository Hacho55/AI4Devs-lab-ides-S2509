import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Don't redirect to login since we removed authentication
    }
    return Promise.reject(error);
  }
);

export class ApiService {
  // Candidate endpoints
  static async getCandidates(params: any = {}) {
    try {
      const response = await api.get('/candidates', { params });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to fetch candidates');
      }
      return response.data.data;
    } catch (error: any) {
      console.error('API Error:', error);
      if (error.response) {
        throw new Error(error.response.data?.message || 'Failed to fetch candidates');
      } else if (error.request) {
        throw new Error('Network error: Could not connect to server');
      } else {
        throw new Error(error.message || 'Failed to fetch candidates');
      }
    }
  }

  static async getCandidateById(id: number) {
    const response = await api.get(`/candidates/${id}`);
    return response.data.data;
  }

  static async createCandidate(candidate: any) {
    const response = await api.post('/candidates', candidate);
    return response.data.data;
  }

  static async updateCandidate(id: number, candidate: any) {
    const response = await api.put(`/candidates/${id}`, candidate);
    return response.data.data;
  }

  static async deleteCandidate(id: number) {
    const response = await api.delete(`/candidates/${id}`);
    return response.data;
  }

  // File endpoints
  static async uploadResume(candidateId: number, file: File) {
    const formData = new FormData();
    formData.append('resume', file);
    
    const response = await api.post(`/candidates/${candidateId}/resume`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  }

  static async downloadResume(candidateId: number) {
    const response = await api.get(`/candidates/${candidateId}/resume`, {
      responseType: 'blob',
    });
    return response.data;
  }

  // Auth endpoints (kept for compatibility but not used)
  static async login(credentials: { email: string; password: string }) {
    const response = await api.post('/auth/login', credentials);
    return response.data.data;
  }
}

export default api;