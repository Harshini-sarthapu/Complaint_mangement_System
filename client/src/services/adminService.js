import api from './api';

export const adminService = {
    // Get dashboard stats
    getStats: async () => {
        const response = await api.get('/admin/stats');
        return response.data;
    },

    // Get all complaints with filters
    getAllComplaints: async (params = {}) => {
        const response = await api.get('/admin/complaints', { params });
        return response.data;
    },

    // Get single complaint
    getComplaintById: async (id) => {
        const response = await api.get(`/admin/complaints/${id}`);
        return response.data;
    },

    // Update complaint
    updateComplaint: async (id, updateData) => {
        const response = await api.put(`/admin/complaints/${id}`, updateData);
        return response.data;
    }
};

export default adminService;
