import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = false;
api.interceptors.response.use((r) => r, async (error) => {
  if (error.response?.status === 401 && !refreshing && localStorage.getItem('refreshToken')) {
    refreshing = true;
    try {
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'}/auth/refresh`, { refreshToken: localStorage.getItem('refreshToken') });
      localStorage.setItem('token', data.data.token);
      error.config.headers.Authorization = `Bearer ${data.data.token}`;
      return api.request(error.config);
    } catch (_) { localStorage.clear(); window.location.href = '/'; }
    finally { refreshing = false; }
  }
  return Promise.reject(error);
});

export default api;
