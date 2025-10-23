import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.access_token);
    return data;
  },
  register: async (email: string, password: string, name: string) => {
    const { data } = await api.post('/auth/register', { email, password, name });
    return data;
  },
  logout: () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  },
};

export const gamificationService = {
  getProgress: async () => {
    const { data } = await api.get('/gamification/progress');
    return data;
  },
  registerAction: async (type: string, metadata?: any) => {
    const { data } = await api.post('/gamification/action', { type, metadata });
    return data;
  },
  getRanking: async (period: string = 'all') => {
    const { data } = await api.get(`/gamification/ranking?period=${period}`);
    return data;
  },
};
