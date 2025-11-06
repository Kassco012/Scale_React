// Унифицированный способ получать переменные окружения
const isVite = typeof import.meta !== 'undefined' && import.meta.env;

export const ENV = {
    API_URL: isVite
        ? import.meta.env.VITE_API_URL
        : process.env.REACT_APP_API_URL,
    SOCKET_URL: isVite
        ? import.meta.env.VITE_SOCKET_URL
        : process.env.REACT_APP_SOCKET_URL,
};