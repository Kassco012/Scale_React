import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import {
    ChartBarIcon,
    DocumentChartBarIcon,
    CalendarIcon,
    ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import { reportService } from '../services';
import toast from 'react-hot-toast';

const ReportsPage = () => {
    const [dateRange, setDateRange] = useState({
        startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd')
    });

    const { data: statistics, isLoading } = useQuery({
        queryKey: ['statistics', dateRange],
        queryFn: () => reportService.getStatistics(dateRange.startDate, dateRange.endDate)
    });

    const handleDateChange = (key, value) => {
        setDateRange(prev => ({ ...prev, [key]: value }));
    };

    const handleExport = async () => {
        try {
            await reportService.exportToExcel(dateRange.startDate, dateRange.endDate);
            toast.success('Экспорт выполнен успешно!');
        } catch (error) {
            toast.error('Ошибка экспорта данных');
        }
    };

    const setQuickRange = (range) => {
        const now = new Date();
        let start, end;

        switch (range) {
            case 'today':
                start = end = format(now, 'yyyy-MM-dd');
                break;
            case 'week':
                start = format(new Date(now.setDate(now.getDate() - 7)), 'yyyy-MM-dd');
                end = format(new Date(), 'yyyy-MM-dd');
                break;
            case 'month':
                start = format(startOfMonth(new Date()), 'yyyy-MM-dd');
                end = format(endOfMonth(new Date()), 'yyyy-MM-dd');
                break;
            case 'lastMonth':
                const lastMonth = subMonths(new Date(), 1);
                start = format(startOfMonth(lastMonth), 'yyyy-MM-dd');
                end = format(endOfMonth(lastMonth), 'yyyy-MM-dd');
                break;
            default:
                return;
        }

        setDateRange({ startDate: start, endDate: end });
    };

    const stats = statistics?.data || {};

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Отчеты и статистика</h1>
                <p className="mt-2 text-gray-600">
                    Аналитика данных взвешиваний за выбранный период
                </p>
            </div>

            {/* Date Range Selector */}
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                        <CalendarIcon className="h-5 w-5 text-gray-500 mr-2" />
                        <h2 className="text-lg font-semibold text-gray-900">Период отчета</h2>
                    </div>
                    <button
                        onClick={handleExport}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                        Экспорт в Excel
                    </button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-4">
                    {/* Quick ranges */}
                    <button
                        onClick={() => setQuickRange('today')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        Сегодня
                    </button>
                    <button
                        onClick={() => setQuickRange('week')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        7 дней
                    </button>
                    <button
                        onClick={() => setQuickRange('month')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        Этот месяц
                    </button>
                    <button
                        onClick={() => setQuickRange('lastMonth')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        Прошлый месяц
                    </button>

                    {/* Date inputs */}
                    <input
                        type="date"
                        value={dateRange.startDate}
                        onChange={(e) => handleDateChange('startDate', e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                        type="date"
                        value={dateRange.endDate}
                        onChange={(e) => handleDateChange('endDate', e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white shadow rounded-lg p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Всего взвешиваний</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total || 0}</p>
                                </div>
                                <div className="bg-blue-100 rounded-full p-3">
                                    <ChartBarIcon className="h-8 w-8 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white shadow rounded-lg p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Завершено</p>
                                    <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed || 0}</p>
                                </div>
                                <div className="bg-green-100 rounded-full p-3">
                                    <DocumentChartBarIcon className="h-8 w-8 text-green-600" />
                                </div>
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                                {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% от общего
                            </div>
                        </div>

                        <div className="bg-white shadow rounded-lg p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">В обработке</p>
                                    <p className="text-3xl font-bold text-yellow-600 mt-2">
                                        {stats.inProcess || 0}
                                    </p>
                                </div>
                                <div className="bg-yellow-100 rounded-full p-3">
                                    <span className="text-2xl">⏳</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white shadow rounded-lg p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Ожидают</p>
                                    <p className="text-3xl font-bold text-purple-600 mt-2">
                                        {(stats.waitingTara || 0) + (stats.waitingBrutto || 0)}
                                    </p>
                                </div>
                                <div className="bg-purple-100 rounded-full p-3">
                                    <span className="text-2xl">⏱️</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* By Mode */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">По режимам</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-4 h-4 bg-blue-500 rounded mr-3"></div>
                                        <span className="text-gray-700">ВВОЗ</span>
                                    </div>
                                    <span className="text-2xl font-bold text-gray-900">
                                        {stats.byMode?.ВВОЗ || 0}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-4 h-4 bg-green-500 rounded mr-3"></div>
                                        <span className="text-gray-700">ВЫВОЗ</span>
                                    </div>
                                    <span className="text-2xl font-bold text-gray-900">
                                        {stats.byMode?.ВЫВОЗ || 0}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white shadow rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Вес</h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-600">Общий вес НЕТТО</p>
                                    <p className="text-3xl font-bold text-blue-600 mt-1">
                                        {stats.totalNettoWeight?.toLocaleString() || 0} <span className="text-xl">кг</span>
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Средний вес НЕТТО</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">
                                        {stats.avgNettoWeight?.toLocaleString() || 0} <span className="text-lg">кг</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Chart placeholder */}
                    <div className="bg-white shadow rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">График активности</h3>
                        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                            <p className="text-gray-500">
                                Здесь может быть график (использовать recharts или chart.js)
                            </p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ReportsPage;