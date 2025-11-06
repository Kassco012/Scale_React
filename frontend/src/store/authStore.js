import { create } from 'zustand';
import { authService } from '../services';

export const useAuthStore = create((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,

    // Вход в систему
    login: async (username, password) => {
        set({ isLoading: true });

        try {
            const response = await authService.login({ username, password });

            if (response.success) {
                const { user, accessToken, refreshToken } = response.data;

                // Сохранение токенов
                localStorage.setItem('accessToken', accessToken);
                localStorage.setItem('refreshToken', refreshToken);

                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false
                });

                return { success: true };
            } else {
                set({ isLoading: false });
                return { success: false, error: response.message };
            }
        } catch (error) {
            set({ isLoading: false });
            return {
                success: false,
                error: error.response?.data?.message || 'Ошибка входа'
            };
        }
    },

    // Выход из системы
    logout: async () => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Очистка токенов и состояния
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');

            set({
                user: null,
                isAuthenticated: false
            });
        }
    },

    // Проверка аутентификации
    checkAuth: async () => {
        const accessToken = localStorage.getItem('accessToken');

        if (!accessToken) {
            set({ isAuthenticated: false, user: null });
            return;
        }

        try {
            const response = await authService.getCurrentUser();

            if (response.success) {
                set({
                    user: response.data,
                    isAuthenticated: true
                });
            } else {
                set({ isAuthenticated: false, user: null });
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
            }
        } catch (error) {
            console.error('Check auth error:', error);
            set({ isAuthenticated: false, user: null });
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
        }
    },

    // Обновление данных пользователя
    updateUser: (userData) => {
        set((state) => ({
            user: { ...state.user, ...userData }
        }));
    }
}));