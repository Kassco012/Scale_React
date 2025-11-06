import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

const LoginPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);

    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            console.log('Попытка входа с данными:', formData); // Отладка

            const result = await login(formData.username, formData.password);

            console.log('Результат входа:', result); // Отладка

            if (result.success) {
                toast.success('Вход выполнен успешно!');

                // Добавляем небольшую задержку перед редиректом
                setTimeout(() => {
                    navigate('/');
                }, 100);
            } else {
                console.error('Ошибка входа:', result.error); // Отладка
                toast.error(result.error || 'Неверные учетные данные');
            }
        } catch (error) {
            console.error('Исключение при входе:', error); // Отладка
            toast.error(`Ошибка при входе: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="max-w-md w-full space-y-8 p-10 bg-white rounded-2xl shadow-2xl">
                {/* Логотип */}
                <div className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-4xl text-white">⚖️</span>
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">
                        Система учета автовесов
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Kaz Minerals
                    </p>
                </div>

                {/* Форма входа */}
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {/* Username */}
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                                Имя пользователя
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                autoComplete="username"
                                required
                                value={formData.username}
                                onChange={handleChange}
                                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Введите имя пользователя"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                Пароль
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Введите пароль"
                            />
                        </div>
                    </div>

                    {/* Кнопка входа */}
                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isLoading ? (
                                <span className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Вход...
                                </span>
                            ) : (
                                'Войти в систему'
                            )}
                        </button>
                    </div>

                    {/* Информация по умолчанию */}
                    <div className="text-center">
                        <p className="text-xs text-gray-500">
                            По умолчанию: admin / admin123
                        </p>
                    </div>
                </form>

                {/* Footer */}
                <div className="text-center">
                    <p className="text-xs text-gray-400">
                        © 2025 Kaz Minerals Management
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;