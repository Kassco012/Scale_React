import api from './api';

export const cameraService = {
    getAll: async () => {
        const response = await api.get('/cameras');
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`/cameras/${id}`);
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/cameras', data);
        return response.data;
    },
    update: async (id, data) => {
        const response = await api.put(`/cameras/${id}`, data);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/cameras/${id}`);
        return response.data;
    },
};
