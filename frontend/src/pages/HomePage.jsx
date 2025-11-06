import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
    MagnifyingGlassIcon,
    FunnelIcon,
    DocumentTextIcon
} from '@heroicons/react/24/outline';
import { weighingService, pdfService } from '../services';
import toast from 'react-hot-toast';

const HistoryPage = () => {
    const [filters, setFilters] = useState({
        page: 1,
        limit: 20,
        status: '',
        mode: '',
        vehicleNumber: '',
        startDate: '',
        endDate: ''
    });

    const { data, isLoading, error } = useQuery({
        queryKey: ['weighings', filters],
        queryFn: () => weighingService.getAll(filters)
    });

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    };

    const handleDownloadPDF = (weighingId) => {
        try {
            pdfService.download(weighingId);
            toast.success('PDF скачивается...');
        } catch (error) {
            toast.error('Ошибка при скачивании PDF');
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            'ЗАВЕРШЕНО': 'bg-green-100 text-green-800',
            'В_ОБРАБОТКЕ': 'bg-yellow-100 text-yellow-800',
            'ОЖИДАЕТ_ТАРУ': 'bg-blue-100 text-blue-800',
            'ОЖИДАЕТ_БРУТТО': 'bg-purple-100 text-purple-800'
        };
        return styles[status] || 'bg-gray-100 text-gray-800';
    };

    const getModeBadge = (mode) => {
        return mode === 'ВВОЗ'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-green-100 text-green-800';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">История взвешиваний</h1>
                <p className="mt-2 text-gray-600">
                    Просмотр всех записей взвешиваний с возможностью фильтрации
                </p>
            </div>

            {/* Filters */}
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center mb-4">
                    <FunnelIcon className="h-5 w-5 text-gray-500 mr-2" />
                    <h2 className="text-lg font-semibold text-gray-900">Фильтры</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {/* Поиск по номеру */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Номер машины
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                value={filters.vehicleNumber}
                                onChange={(e) => handleFilterChange('vehicleNumber', e.target.value)}
                                placeholder="Поиск..."
                                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                        </div>
                    </div>

                    {/* Режим */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Режим
                        </label>
                        <select
                            value={filters.mode}
                            onChange={(e) => handleFilterChange('mode', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">Все</option>
                            <option value="ВВОЗ">ВВОЗ</option>
                            <option value="ВЫВОЗ">ВЫВОЗ</option>
                        </select>
                    </div>

                    {/* Статус */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Статус
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">Все</option>
                            <option value="ЗАВЕРШЕНО">ЗАВЕРШЕНО</option>
                            <option value="В_ОБРАБОТКЕ">В_ОБРАБОТКЕ</option>
                            <option value="ОЖИДАЕТ_ТАРУ">ОЖИДАЕТ_ТАРУ</option>
                            <option value="ОЖИДАЕТ_БРУТТО">ОЖИДАЕТ_БРУТТО</option>
                        </select>
                    </div>

                    {/* Дата начала */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Дата от
                        </label>
                        <input
                            type="date"
                            value={filters.startDate}
                            onChange={(e) => handleFilterChange('startDate', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    {/* Дата окончания */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Дата до
                        </label>
                        <input
                            type="date"
                            value={filters.endDate}
                            onChange={(e) => handleFilterChange('endDate', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center h-64 text-red-600">
                        Ошибка загрузки данных
                    </div>
                ) : data?.data?.length === 0 ? (
                    <div className="flex items-center justify-center h-64 text-gray-500">
                        Нет данных для отображения
                    </div>
                ) : (
                    <>
                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Дата
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Номер машины
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Режим
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Брутто
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Тара
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Нетто
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Статус
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Действия
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {data?.data?.map((weighing) => (
                                        <tr key={weighing.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {format(new Date(weighing.createdAt), 'dd.MM.yyyy HH:mm')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-medium text-gray-900">{weighing.vehicleNumber}</div>
                                                {weighing.trailerNumber && (
                                                    <div className="text-xs text-gray-500">+ {weighing.trailerNumber}</div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getModeBadge(weighing.mode)}`}>
                                                    {weighing.mode}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {weighing.bruttoWeight ? `${weighing.bruttoWeight} кг` : '—'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {weighing.taraWeight ? `${weighing.taraWeight} кг` : '—'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                                {weighing.nettoWeight ? `${weighing.nettoWeight} кг` : '—'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(weighing.status)}`}>
                                                    {weighing.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                {weighing.pdfPath ? (
                                                    <button
                                                        onClick={() => handleDownloadPDF(weighing.id)}
                                                        className="text-blue-600 hover:text-blue-900 flex items-center"
                                                    >
                                                        <DocumentTextIcon className="h-5 w-5 mr-1" />
                                                        PDF
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {data?.pagination && data.pagination.pages > 1 && (
                            <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
                                <div className="text-sm text-gray-700">
                                    Страница {data.pagination.page} из {data.pagination.pages}
                                    <span className="ml-2 text-gray-500">
                                        (Всего: {data.pagination.total})
                                    </span>
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleFilterChange('page', filters.page - 1)}
                                        disabled={filters.page === 1}
                                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Назад
                                    </button>
                                    <button
                                        onClick={() => handleFilterChange('page', filters.page + 1)}
                                        disabled={filters.page >= data.pagination.pages}
                                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Вперед
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default HistoryPage;