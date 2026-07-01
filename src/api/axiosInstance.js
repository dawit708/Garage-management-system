import axios from 'axios';

// Create an instance pointing to your backend
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Automatically injects 'adminToken' if it exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    } else {
      console.warn("⚠️ No token found in localStorage while trying to send request!");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;