import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor - add auth token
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

// Response interceptor - handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Get stored user to determine which login page to redirect to
            const storedUser = localStorage.getItem('user');
            let redirectPath = '/login';

            if (storedUser) {
                try {
                    const user = JSON.parse(storedUser);
                    redirectPath = user.role === 'admin' ? '/login/admin' : '/login/student';
                } catch (e) {
                    // If parsing fails, use default login
                    redirectPath = '/login';
                }
            }

            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = redirectPath;
        }
        return Promise.reject(error);
    }
);

export default api;
