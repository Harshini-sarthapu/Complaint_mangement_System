import api from './api';

export const complaintService = {
    // Create new complaint
    create: async (complaintData) => {
        const formData = new FormData();
        Object.keys(complaintData).forEach(key => {
            if (complaintData[key] !== null && complaintData[key] !== undefined) {
                formData.append(key, complaintData[key]);
            }
        });

        const response = await api.post('/complaints', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // Get user's complaints
    getMyComplaints: async (params = {}) => {
        const response = await api.get('/complaints', { params });
        return response.data;
    },

    // Get single complaint
    getById: async (id) => {
        const response = await api.get(`/complaints/${id}`);
        return response.data;
    },

    // Get user stats
    getStats: async () => {
        const response = await api.get('/complaints/stats');
        return response.data;
    }
};

export default complaintService;
