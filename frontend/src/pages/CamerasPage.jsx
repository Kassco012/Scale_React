import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    VideoCameraIcon,
    PlayIcon,
    StopIcon,
    ArrowPathIcon
} from '@heroicons/react/24/outline';
import { cameraService } from '../services';
import toast from 'react-hot-toast';

const CamerasPage = () => {
    const [activeStreams, setActiveStreams] = useState({
        1: false,
        2: false
    });

    const { data: cameras, isLoading, refetch } = useQuery({
        queryKey: ['cameras'],
        queryFn: () => cameraService.getCameras()
    });

    const toggleStream = async (cameraId) => {
        try {
            if (activeStreams[cameraId]) {
                await cameraService.stopStream(cameraId);
                setActiveStreams(prev => ({ ...prev, [cameraId]: false }));
                toast.success(`Камера ${cameraId} остановлена`);
            } else {
                await cameraService.startStream(cameraId);
                setActiveStreams(prev => ({ ...prev, [cameraId]: true }));
                toast.success(`Камера ${cameraId} запущена`);
            }
        } catch (error) {
            toast.error(`Ошибка при управлении камерой ${cameraId}`);
        }
    };

    const refreshCameras = () => {
        refetch();
        toast.success('Список камер обновлен');
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Видеонаблюдение</h1>
                    <p className="mt-2 text-gray-600">
                        Просмотр и управление камерами системы
                    </p>
                </div>
                <button
                    onClick={refreshCameras}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <ArrowPathIcon className="h-5 w-5 mr-2" />
                    Обновить
                </button>
            </div>

            {/* Camera Grid */}
            <div className="grid md:grid-cols-2 gap-6">
                {cameras?.data?.map((camera) => (
                    <div key={camera.id} className="bg-white shadow rounded-lg overflow-hidden">
                        {/* Camera Header */}
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <VideoCameraIcon className="h-6 w-6 text-gray-500 mr-3" />
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {camera.name}
                                        </h3>
                                        <p className="text-sm text-gray-500">{camera.url}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${camera.status === 'online'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                        }`}>
                                        {camera.status === 'online' ? '● Online' : '● Offline'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Camera View */}
                        <div className="relative">
                            <div className="aspect-video bg-gray-900">
                                {activeStreams[camera.id] ? (
                                    <div className="w-full h-full flex items-center justify-center">
                                        {/* Здесь должен быть реальный видео поток */}
                                        <div className="text-center text-white">
                                            <VideoCameraIcon className="h-16 w-16 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">Видеопоток активен</p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {camera.url}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <div className="text-center text-gray-500">
                                            <VideoCameraIcon className="h-16 w-16 mx-auto mb-2 opacity-30" />
                                            <p className="text-sm">Камера выключена</p>
                                            <p className="text-xs mt-1">Нажмите "Запустить" для просмотра</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Controls Overlay */}
                            <div className="absolute bottom-4 left-4 right-4">
                                <div className="flex items-center justify-center space-x-3">
                                    <button
                                        onClick={() => toggleStream(camera.id)}
                                        className={`flex items-center px-4 py-2 rounded-lg font-semibold transition-colors ${activeStreams[camera.id]
                                                ? 'bg-red-600 hover:bg-red-700 text-white'
                                                : 'bg-green-600 hover:bg-green-700 text-white'
                                            }`}
                                    >
                                        {activeStreams[camera.id] ? (
                                            <>
                                                <StopIcon className="h-5 w-5 mr-2" />
                                                Остановить
                                            </>
                                        ) : (
                                            <>
                                                <PlayIcon className="h-5 w-5 mr-2" />
                                                Запустить
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Camera Info */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-500">ID камеры:</span>
                                    <span className="ml-2 font-semibold text-gray-900">{camera.id}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Статус:</span>
                                    <span className="ml-2 font-semibold text-gray-900">
                                        {activeStreams[camera.id] ? 'Активна' : 'Остановлена'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Info Panel */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                    📹 Информация о видеонаблюдении
                </h3>
                <div className="space-y-2 text-sm text-blue-800">
                    <p>
                        <strong>Камера 1 (Передняя):</strong> Используется для распознавания номера машины
                    </p>
                    <p>
                        <strong>Камера 2 (Задняя):</strong> Используется для распознавания номера прицепа
                    </p>
                    <p className="mt-4">
                        <strong>Примечание:</strong> Убедитесь, что камеры правильно настроены и имеют доступ к сети.
                        В режиме взвешивания камеры автоматически активируются для захвата фотографий.
                    </p>
                </div>
            </div>

            {/* Technical Info */}
            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Техническая информация
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-medium text-gray-700 mb-2">Настройки камер</h4>
                        <div className="space-y-1 text-sm text-gray-600">
                            <p>• Протокол: RTSP</p>
                            <p>• Разрешение: 1920x1080</p>
                            <p>• FPS: 30</p>
                            <p>• Кодек: H.264</p>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-700 mb-2">Статус системы</h4>
                        <div className="space-y-1 text-sm text-gray-600">
                            <p>• Подключенных камер: {cameras?.data?.length || 0}</p>
                            <p>• Активных потоков: {Object.values(activeStreams).filter(Boolean).length}</p>
                            <p>• Качество связи: Хорошее</p>
                            <p>• Последнее обновление: {new Date().toLocaleTimeString('ru-RU')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CamerasPage;