import api from './api';

export const reportService = {
    getAll: async () => {
        const response = await api.get('/reports');
        return response.data;
    },
    getByDateRange: async (start, end) => {
        const response = await api.get('/reports', { params: { start, end } });
        return response.data;
    },
};
