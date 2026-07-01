import axios from 'axios';

// Create a configured instance pointing to your MAMP backend server
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Automatically injects your fresh auth token into every call
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            // Cleans up any misplaced quote strings and appends standard Bearer syntax
            const cleanToken = token.replace(/^["']|["']$/g, '');
            config.headers['Authorization'] = `Bearer ${cleanToken}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Explicit Dedicated Auth Endpoint Callouts
export const loginUser = async (credentials) => {
    // Uses direct axios since login does not have an active session token yet
    const response = await axios.post('http://localhost:5000/api/users/login', credentials);
    return response.data;
};

export default api;