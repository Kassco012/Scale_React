import { useState, useEffect } from 'react';
import { Camera, Power, PowerOff, Download } from 'lucide-react';

export default function CameraPanel({ onPhotoCaptured, mode }) {
    const [isLiveStreamActive, setIsLiveStreamActive] = useState(false);
    const [camera1Image, setCamera1Image] = useState(null);
    const [camera2Image, setCamera2Image] = useState(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [error, setError] = useState(null);

    const toggleLiveStream = async () => {
        try {
            if (isLiveStreamActive) {
                // Отключение камер
                setIsLiveStreamActive(false);
                setCamera1Image(null);
                setCamera2Image(null);
            } else {
                // Включение камер
                const response = await fetch('/api/cameras/start', {
                    method: 'POST',
                });
                if (response.ok) {
                    setIsLiveStreamActive(true);
                    startLiveStream();
                } else {
                    throw new Error('Не удалось запустить камеры');
                }
            }
        } catch (err) {
            setError(err.message);
        }
    };

    const startLiveStream = () => {
        // Имитация live stream для демо
        const interval = setInterval(() => {
            setCamera1Image(`/api/cameras/1/stream?t=${Date.now()}`);
            setCamera2Image(`/api/cameras/2/stream?t=${Date.now()}`);
        }, 1000);

        return () => clearInterval(interval);
    };

    const capturePhoto = async () => {
        setIsCapturing(true);
        setError(null);

        try {
            const response = await fetch('/api/cameras/capture', {
                method: 'POST',
            });

            if (!response.ok) throw new Error('Ошибка при фотографировании');

            const data = await response.json();

            setCamera1Image(data.camera1);
            setCamera2Image(data.camera2);

            if (onPhotoCaptured) {
                onPhotoCaptured({
                    camera1: data.camera1,
                    camera2: data.camera2,
                    timestamp: new Date().toISOString(),
                });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsCapturing(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Управление камерами */}
            <div className="flex gap-3">
                <button
                    onClick={toggleLiveStream}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${isLiveStreamActive
                            ? 'bg-red-500 hover:bg-red-600 text-white'
                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                        }`}
                >
                    {isLiveStreamActive ? (
                        <>
                            <PowerOff className="w-5 h-5" />
                            Выключить лайв-стрим
                        </>
                    ) : (
                        <>
                            <Power className="w-5 h-5" />
                            Включить лайв-стрим
                        </>
                    )}
                </button>

                <button
                    onClick={capturePhoto}
                    disabled={!isLiveStreamActive || isCapturing}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Camera className="w-5 h-5" />
                    {isCapturing ? 'Фотографирование...' : 'Сфотографировать'}
                </button>
            </div>

            {/* Ошибки */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Превью камер */}
            <div className="grid grid-cols-2 gap-4">
                {/* Камера 1 - Передняя */}
                <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-800 text-white px-3 py-2 text-sm font-medium">
                        Камера 1 - Передняя
                    </div>
                    <div className="aspect-video bg-gray-900 flex items-center justify-center">
                        {camera1Image ? (
                            <img
                                src={camera1Image}
                                alt="Камера 1"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <Camera className="w-12 h-12 text-gray-600" />
                        )}
                    </div>
                </div>

                {/* Камера 2 - Задняя */}
                <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-800 text-white px-3 py-2 text-sm font-medium">
                        Камера 2 - Задняя
                    </div>
                    <div className="aspect-video bg-gray-900 flex items-center justify-center">
                        {camera2Image ? (
                            <img
                                src={camera2Image}
                                alt="Камера 2"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <Camera className="w-12 h-12 text-gray-600" />
                        )}
                    </div>
                </div>
            </div>

            {/* Информация */}
            {!isLiveStreamActive && (
                <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded">
                    <p className="text-sm">
                        💡 Включите лайв-стрим для активации камер
                    </p>
                </div>
            )}
        </div>
    );
}