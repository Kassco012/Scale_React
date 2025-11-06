import api from './api';

export const pdfService = {
    generateReport: async (filters) => {
        const response = await api.post('/pdf/report', filters, {
            responseType: 'blob', // если backend возвращает файл
        });
        return response.data;
    },
};
