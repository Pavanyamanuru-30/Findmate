import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
    },
});

api.interceptors.request.use((config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // 🔥 Force ALL requests to bypass cache
    config.headers['Pragma'] = 'no-cache';
    config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    config.headers['Expires'] = '0';
    config.params = config.params || {};
    config.params['t'] = new Date().getTime();

    return config;
});



// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
