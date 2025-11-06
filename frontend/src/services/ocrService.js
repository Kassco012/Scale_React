import api from './api';

export const ocrService = {
    recognize: async (imageData) => {
        const response = await api.post('/ocr/recognize', imageData);
        return response.data;
    },
};
