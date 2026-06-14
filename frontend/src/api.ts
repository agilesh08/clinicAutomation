import axios from 'axios';

// Use environment variable with fallback for development
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

console.log('Initializing API with baseURL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
