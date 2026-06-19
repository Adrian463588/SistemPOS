import axios from 'axios';
import type { GlobalFilters, Regional, Branch } from '../models/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiry / authorization errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear storage and redirect/reload if token is invalid/expired
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_profile');
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  // Authentication
  async login(username: string): Promise<{ token: string; user: any }> {
    // Note: Since all users in the seed have the password 'password123', we pass it automatically
    const response = await apiClient.post('/api/auth/login', {
      username,
      password: 'password123',
    });
    return response.data;
  },

  // Sales KPIs & Analytics
  async getKPIs(filters: GlobalFilters) {
    const response = await apiClient.get('/api/sales/kpis', { params: filters });
    return response.data;
  },

  async getRegionalContributions(filters: GlobalFilters) {
    const response = await apiClient.get('/api/sales/regional-contributions', { params: filters });
    return response.data;
  },

  async getBranchContributions(filters: GlobalFilters) {
    const response = await apiClient.get('/api/sales/branch-contributions', { params: filters });
    return response.data;
  },

  async getBranchPerformance(filters: GlobalFilters) {
    const response = await apiClient.get('/api/sales/branch-performance', { params: filters });
    return response.data;
  },

  async getStoreMaturity(filters: GlobalFilters) {
    const response = await apiClient.get('/api/sales/store-maturity', { params: filters });
    return response.data;
  },

  async getSalesTrend(filters: GlobalFilters) {
    const response = await apiClient.get('/api/sales/trend', { params: filters });
    return response.data;
  },

  async getHourlySales(branchId: string, date: string) {
    const response = await apiClient.get('/api/sales/hourly', {
      params: { branchId, date },
    });
    return response.data;
  },

  // Target Config
  async getTargets() {
    const response = await apiClient.get('/api/targets');
    return response.data;
  },

  async updateBranchTargets(branchId: string, weekday: number, weekend: number, holiday: number) {
    const response = await apiClient.put(`/api/targets/${branchId}`, {
      weekday,
      weekend,
      holiday,
    });
    return response.data;
  },

  async bulkUploadTargets(filename: string) {
    const response = await apiClient.post('/api/targets/bulk-upload', { filename });
    return response.data;
  },

  // Metadata
  async getMetaRegionals(): Promise<Regional[]> {
    const response = await apiClient.get('/api/meta/regionals');
    return response.data;
  },

  async getMetaBranches(): Promise<Branch[]> {
    const response = await apiClient.get('/api/meta/branches');
    return response.data;
  },
};
