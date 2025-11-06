import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { weighingService, cameraService, ocrService } from '../services';
import { useSocket } from '../hooks/useSocket';
import { useAuthStore } from '../store/authStore';

// Импорт компонентов
import CameraPanel from '../components/CameraPanel';
import WeightDisplay from '../components/WeightDisplay';
import VehicleForm from '../components/VehicleForm';
import TaringQueue from '../components/TaringQueue';

const WeighingPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { subscribeToScale, isConnected } = useSocket();
    const user = useAuthStore((state) => state.user);

    // Состояния
    const [mode, setMode] = useState(location.state?.mode || null);
    const [weighing, setWeighing] = useState(null);
    const [currentWeight, setCurrentWeight] = useState(0);
    const [isStreamActive, setIsStreamActive] = useState(false);
    const [photos, setPhotos] = useState({
        camera1: null,
        camera2: null
    });
    const [waitingVehicles, setWaitingVehicles] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // Подписка на обновления веса через WebSocket
    useEffect(() => {
        if (!isConnected) {
            toast.error('Нет подключения к серверу');
            return;
        }

        const unsubscribe = subscribeToScale((data) => {
            if (data && typeof data.weight === 'number') {
                setCurrentWeight(data.weight);
            }
        });

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [subscribeToScale, isConnected]);

    // Загрузка машин на тарировке
    useEffect(() => {
        if (mode === 'ВЫВОЗ') {
            loadWaitingVehicles();
        }
    }, [mode]);

    const loadWaitingVehicles = async () => {
        try {
            const response = await weighingService.getWaitingForTara();
            if (response.success) {
                setWaitingVehicles(response.data);
            }
        } catch (error) {
            console.error('Error loading waiting vehicles:', error);
            toast.error('Ошибка загрузки очереди машин');
        }
    };

    // Выбор режима
    const handleModeSelect = (selectedMode) => {
        setMode(selectedMode);
        toast.success(`Режим ${selectedMode} выбран`);
    };

    // Управление стримом камер
    const handleStartStream = async () => {
        try {
            setIsLoading(true);
            // Здесь можно добавить вызов API для запуска камер
            await new Promise(resolve => setTimeout(resolve, 500));
            setIsStreamActive(true);
            toast.success('Камеры включены');
        } catch (error) {
            toast.error('Ошибка запуска камер');
        } finally {
            setIsLoading(false);
        }
    };

    const handleStopStream = async () => {
        try {
            setIsLoading(true);
            await new Promise(resolve => setTimeout(resolve, 500));
            setIsStreamActive(false);
            toast.success('Камеры выключены');
        } catch (error) {
            toast.error('Ошибка остановки камер');
        } finally {
            setIsLoading(false);
        }
    };

    // Захват фото и OCR
    const handleCapturePhoto = async (cameraNumber, imageSrc) => {
        try {
            toast.loading(`Сохранение фото с камеры ${cameraNumber}...`);

            const response = await cameraService.captureImage({
                imageData: imageSrc,
                cameraNumber,
                weighingId: weighing?.id
            });

            if (response.success) {
                const photoPath = response.data.filepath;

                setPhotos(prev => ({
                    ...prev,
                    [`camera${cameraNumber}`]: photoPath
                }));

                toast.success(`Фото с камеры ${cameraNumber} сохранено`);

                // Запуск OCR
                if (weighing) {
                    await handleOCR(photoPath, cameraNumber);
                } else {
                    // Если взвешивание еще не создано, запускаем OCR для получения номера
                    await handleOCR(photoPath, cameraNumber, true);
                }
            }
        } catch (error) {
            console.error('Capture error:', error);
            toast.error('Ошибка при сохранении фото');
        }
    };

    // OCR распознавание
    const handleOCR = async (imagePath, cameraNumber, createNew = false) => {
        try {
            const response = await ocrService.recognizePlate(imagePath, cameraNumber);

            if (response.success && response.data.plateNumber) {
                const { plateNumber, confidence } = response.data;

                toast.success(
                    `Номер распознан: ${plateNumber} (${confidence}%)`,
                    { duration: 5000 }
                );

                // Если нужно создать новое взвешивание
                if (createNew && !weighing) {
                    await createWeighing(plateNumber);
                }
            } else {
                toast.warning('Номер не распознан. Введите вручную.');
            }
        } catch (error) {
            console.error('OCR error:', error);
            toast.error('Ошибка распознавания номера');
        }
    };

    // Создание взвешивания
    const createWeighing = async (vehicleNumber) => {
        try {
            setIsLoading(true);

            const response = await weighingService.create({
                mode,
                vehicleNumber,
                operator: user?.fullName || user?.username,
                photoCamera1: photos.camera1,
                photoCamera2: photos.camera2
            });

            if (response.success) {
                setWeighing(response.data);
                toast.success('Запись взвешивания создана');
            }
        } catch (error) {
            console.error('Create weighing error:', error);
            toast.error('Ошибка при создании записи');
        } finally {
            setIsLoading(false);
        }
    };

    // Фиксация БРУТТО
    const handleGetBrutto = async () => {
        if (!weighing) {
            toast.error('Сначала создайте запись взвешивания');
            return;
        }

        if (currentWeight <= 0) {
            toast.error('Некорректный вес');
            return;
        }

        try {
            setIsLoading(true);

            const response = await weighingService.setBrutto(weighing.id, currentWeight);

            if (response.success) {
                setWeighing(response.data);
                toast.success(`✅ Вес БРУТТО зафиксирован: ${currentWeight.toFixed(2)} кг`);

                if (mode === 'ВВОЗ') {
                    toast.info('Теперь машина должна выгрузиться и вернуться для взвешивания ТАРЫ', {
                        duration: 6000
                    });
                } else {
                    toast.info('Теперь машина может загружаться. После загрузки взвесьте БРУТТО снова.', {
                        duration: 6000
                    });
                }
            }
        } catch (error) {
            console.error('Set brutto error:', error);
            toast.error('Ошибка при фиксации веса БРУТТО');
        } finally {
            setIsLoading(false);
        }
    };

    // Фиксация ТАРЫ
    const handleGetTara = async () => {
        if (!weighing) {
            toast.error('Сначала создайте запись взвешивания');
            return;
        }

        if (currentWeight <= 0) {
            toast.error('Некорректный вес');
            return;
        }

        try {
            setIsLoading(true);

            const response = await weighingService.setTara(weighing.id, currentWeight);

            if (response.success) {
                setWeighing(response.data);
                toast.success(`✅ Вес ТАРЫ зафиксирован: ${currentWeight.toFixed(2)} кг`);

                if (response.data.status === 'ЗАВЕРШЕНО') {
                    const netto = response.data.nettoWeight;
                    toast.success(
                        `🎉 Взвешивание завершено! Нетто: ${netto.toFixed(2)} кг`,
                        { duration: 7000 }
                    );

                    // Можно добавить автоматическую печать или переход
                    setTimeout(() => {
                        if (window.confirm('Взвешивание завершено. Начать новое?')) {
                            resetForm();
                        }
                    }, 2000);
                } else if (mode === 'ВЫВОЗ') {
                    toast.info('Теперь машина может загружаться и взвесить БРУТТО', {
                        duration: 6000
                    });
                }
            }
        } catch (error) {
            console.error('Set tara error:', error);
            toast.error('Ошибка при фиксации веса ТАРЫ');
        } finally {
            setIsLoading(false);
        }
    };

    // Сохранение данных формы
    const handleSaveForm = async (formData) => {
        if (!weighing) {
            toast.error('Нет активного взвешивания');
            return;
        }

        try {
            const response = await weighingService.update(weighing.id, formData);

            if (response.success) {
                setWeighing(response.data);
                toast.success('✅ Данные сохранены');
            }
        } catch (error) {
            console.error('Update weighing error:', error);
            toast.error('Ошибка при сохранении данных');
        }
    };

    // Выбор машины из очереди
    const handleSelectVehicle = async (vehicle) => {
        setWeighing(vehicle);
        setPhotos({
            camera1: vehicle.photoCamera1,
            camera2: vehicle.photoCamera2
        });
        toast.success(`Машина ${vehicle.vehicleNumber} выбрана для взвешивания`);
    };

    // Сброс формы
    const resetForm = () => {
        setWeighing(null);
        setPhotos({ camera1: null, camera2: null });
        setIsStreamActive(false);

        if (mode === 'ВЫВОЗ') {
            loadWaitingVehicles();
        }

        toast.info('Форма очищена. Можно начать новое взвешивание');
    };

    // Если режим не выбран
    if (!mode) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-xl shadow-2xl p-8">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 mb-3">
                            Выберите режим взвешивания
                        </h2>
                        <p className="text-gray-600">
                            Режим определяет порядок взвешивания: БРУТТО → ТАРА или ТАРА → БРУТТО
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                        {/* ВВОЗ */}
                        <button
                            onClick={() => handleModeSelect('ВВОЗ')}
                            className="group p-8 border-2 border-blue-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:scale-105"
                        >
                            <div className="text-7xl mb-4">⬇️</div>
                            <h3 className="text-3xl font-bold text-gray-900 mb-3">ВВОЗ</h3>
                            <div className="space-y-2 text-sm text-gray-600">
                                <p>1️⃣ Взвешивание БРУТТО (с грузом)</p>
                                <p>2️⃣ Выгрузка</p>
                                <p>3️⃣ Взвешивание ТАРЫ (без груза)</p>
                            </div>
                        </button>

                        {/* ВЫВОЗ */}
                        <button
                            onClick={() => handleModeSelect('ВЫВОЗ')}
                            className="group p-8 border-2 border-green-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all transform hover:scale-105"
                        >
                            <div className="text-7xl mb-4">⬆️</div>
                            <h3 className="text-3xl font-bold text-gray-900 mb-3">ВЫВОЗ</h3>
                            <div className="space-y-2 text-sm text-gray-600">
                                <p>1️⃣ Взвешивание ТАРЫ (без груза)</p>
                                <p>2️⃣ Загрузка</p>
                                <p>3️⃣ Взвешивание БРУТТО (с грузом)</p>
                            </div>
                        </button>
                    </div>

                    <div className="text-center">
                        <button
                            onClick={() => navigate('/')}
                            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Вернуться на главную
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Основной интерфейс взвешивания
    return (
        <div className="space-y-6">
            {/* Заголовок с кнопками */}
            <div className="bg-white shadow-lg rounded-lg p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="h-5 w-5 text-gray-600" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Взвешивание - Режим {mode}
                            </h1>
                            {weighing && (
                                <p className="text-sm text-gray-600 mt-1">
                                    ID: {weighing.id} | Статус: <span className="font-semibold">{weighing.status}</span>
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => {
                                if (window.confirm('Сменить режим? Текущие данные будут потеряны.')) {
                                    setMode(null);
                                    resetForm();
                                }
                            }}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Сменить режим
                        </button>

                        {weighing && (
                            <button
                                onClick={resetForm}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Новое взвешивание
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Статус подключения */}
            {!isConnected && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    <span>Нет подключения к серверу. Проверьте соединение.</span>
                </div>
            )}

            {/* Очередь на тарировку (только для ВЫВОЗ) */}
            {mode === 'ВЫВОЗ' && !weighing && waitingVehicles.length > 0 && (
                <TaringQueue
                    vehicles={waitingVehicles}
                    onSelectVehicle={handleSelectVehicle}
                />
            )}

            {/* Камеры */}
            <CameraPanel
                isStreamActive={isStreamActive}
                onStartStream={handleStartStream}
                onStopStream={handleStopStream}
                onCapturePhoto={handleCapturePhoto}
                photos={photos}
            />

            {/* Дисплей веса */}
            <WeightDisplay
                currentWeight={currentWeight}
                weighing={weighing}
                mode={mode}
                onGetBrutto={handleGetBrutto}
                onGetTara={handleGetTara}
            />

            {/* Форма данных о машине */}
            {weighing && (
                <VehicleForm
                    weighing={weighing}
                    onSave={handleSaveForm}
                />
            )}

            {/* Подсказки для пользователя */}
            {!weighing && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800">
                        <strong>💡 Следующий шаг:</strong> Включите камеры и сфотографируйте машину для автоматического распознавания номера
                    </p>
                </div>
            )}
        </div>
    );
};

export default WeighingPage;