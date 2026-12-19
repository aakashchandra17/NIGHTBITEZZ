import axios from 'axios';

export const customerApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

export const adminApi = axios.create({
  baseURL: '/api/admin',
  withCredentials: true,
});

// Keep customer and admin bearer fallback tokens strictly separate if present
customerApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('nb_customer_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('nb_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
