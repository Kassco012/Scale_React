import api from './api';

export const weighingService = {
    // Создать новое взвешивание
    create: async (data) => {
        const response = await api.post('/weighing', data);
        return response.data;
    },

    // Получить все взвешивания
    getAll: async (params = {}) => {
        const response = await api.get('/weighing', { params });
        return response.data;
    },

    // Получить одно взвешивание
    getById: async (id) => {
        const response = await api.get(`/weighing/${id}`);
        return response.data;
    },

    // Обновить взвешивание
    update: async (id, data) => {
        const response = await api.put(`/weighing/${id}`, data);
        return response.data;
    },

    // Установить вес тары
    setTara: async (id, weight) => {
        const response = await api.post(`/weighing/${id}/tara`, { weight });
        return response.data;
    },

    // Установить вес брутто
    setBrutto: async (id, weight) => {
        const response = await api.post(`/weighing/${id}/brutto`, { weight });
        return response.data;
    },

    // Получить машины на тарировке
    getWaitingForTara: async () => {
        const response = await api.get('/weighing/waiting/tara');
        return response.data;
    },

    // Удалить взвешивание
    delete: async (id) => {
        const response = await api.delete(`/weighing/${id}`);
        return response.data;
    }
};