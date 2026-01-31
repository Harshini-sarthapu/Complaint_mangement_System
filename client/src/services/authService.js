import api from './api';

export const authService = {
    // Register new user (students only)
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    // Login user with loginType validation
    login: async (credentials) => {
        // credentials should include { email, password, loginType }
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    // Get user profile
    getProfile: async () => {
        const response = await api.get('/auth/profile');
        return response.data;
    }
};

export default authService;
