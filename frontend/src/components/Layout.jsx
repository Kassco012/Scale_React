import { useState, useEffect } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { LogOut, User, Home, Scale, Camera, History, FileText } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Layout() {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const [selectedLanguage, setSelectedLanguage] = useState('ru');
    const [currentTime, setCurrentTime] = useState(new Date());

    const languages = {
        ru: { name: 'Русский', flag: '🇷🇺' },
        en: { name: 'English', flag: '🇺🇸' },
        kz: { name: 'Қазақша', flag: '🇰🇿' },
    };

    // Обновление времени каждую секунду
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleLanguageChange = (lang) => {
        setSelectedLanguage(lang);
        localStorage.setItem('language', lang);
        // Здесь можно добавить логику для i18n
    };

    const handleLogout = async () => {
        if (window.confirm('Вы уверены, что хотите выйти?')) {
            await logout();
            navigate('/login');
        }
    };

    const navigationLinks = [
        { path: '/', icon: Home, label: 'Главная' },
        { path: '/weighing', icon: Scale, label: 'Взвешивание' },
        { path: '/cameras', icon: Camera, label: 'Камеры' },
        { path: '/history', icon: History, label: 'История' },
        { path: '/reports', icon: FileText, label: 'Отчеты' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow-md border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-lg">KM</span>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">
                                    Kaz Minerals
                                </h1>
                                <p className="text-xs text-gray-500">Система учета автовесов</p>
                            </div>
                        </Link>

                        {/* Navigation */}
                        <nav className="hidden md:flex items-center gap-1">
                            {navigationLinks.map((link) => {
                                const Icon = link.icon;
                                return (
                                    <Link
                                        key={link.path}
                                        to={link.path}
                                        className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors font-medium"
                                    >
                                        <Icon className="h-4 w-4" />
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Right side controls */}
                        <div className="flex items-center gap-4">
                            {/* User info */}
                            {user && (
                                <div className="flex items-center gap-2 text-sm bg-gray-100 px-3 py-2 rounded-lg">
                                    <User className="w-4 h-4 text-gray-600" />
                                    <span className="text-gray-700 font-medium">{user.fullName || user.username}</span>
                                </div>
                            )}

                            {/* Language selector */}
                            <select
                                value={selectedLanguage}
                                onChange={(e) => handleLanguageChange(e.target.value)}
                                className="appearance-none bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                            >
                                {Object.entries(languages).map(([code, lang]) => (
                                    <option key={code} value={code}>
                                        {lang.flag} {lang.name}
                                    </option>
                                ))}
                            </select>

                            {/* Logout button */}
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-gray-600 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors font-medium"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Выход</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Date and time display */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
                    <div className="flex items-center justify-between text-white">
                        <p className="text-sm font-medium">
                            {currentTime.toLocaleDateString('ru-RU', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </p>
                        <p className="text-sm font-mono font-bold">
                            {currentTime.toLocaleTimeString('ru-RU')}
                        </p>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Outlet />
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-2 text-sm text-gray-600">
                        <p>© 2025 Kaz Minerals Management v1.0.0</p>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-blue-600 transition-colors">
                                Техподдержка
                            </a>
                            <a href="#" className="hover:text-blue-600 transition-colors">
                                Документация
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}