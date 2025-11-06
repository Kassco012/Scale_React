import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

// Загружаем URL из .env или дефолт
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const useSocket = () => {
    const socketRef = useRef(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // Создание подключения
        socketRef.current = io(SOCKET_URL, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        const socket = socketRef.current;

        // Обработчики событий подключения
        socket.on('connect', () => {
            console.log('✅ Socket connected:', socket.id);
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('⚠️ Socket disconnected');
            setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
            console.error('❌ Socket connection error:', error);
            setIsConnected(false);
        });

        // Очистка при размонтировании
        return () => {
            if (socket) {
                socket.disconnect();
            }
        };
    }, []);

    // Подписка на события камеры
    const subscribeToCamera = (cameraId, callback) => {
        if (!socketRef.current) return;

        socketRef.current.emit('camera:subscribe', cameraId);
        socketRef.current.on(`camera:${cameraId}:frame`, callback);

        return () => {
            socketRef.current.emit('unsubscribe', `camera:${cameraId}`);
            socketRef.current.off(`camera:${cameraId}:frame`, callback);
        };
    };

    // Подписка на обновления весов
    const subscribeToScale = (callback) => {
        if (!socketRef.current) return;

        socketRef.current.emit('scale:subscribe');
        socketRef.current.on('scale:reading', callback);

        return () => {
            socketRef.current.emit('unsubscribe', 'scale:updates');
            socketRef.current.off('scale:reading', callback);
        };
    };

    // Подписка на обновления взвешивания
    const subscribeToWeighing = (callback) => {
        if (!socketRef.current) return;

        socketRef.current.on('weighing:created', callback);
        socketRef.current.on('weighing:updated', callback);

        return () => {
            socketRef.current.off('weighing:created', callback);
            socketRef.current.off('weighing:updated', callback);
        };
    };

    // Отправка события
    const emit = (event, data) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit(event, data);
        }
    };

    // Подписка на произвольное событие
    const on = (event, callback) => {
        if (!socketRef.current) return;

        socketRef.current.on(event, callback);

        return () => {
            socketRef.current.off(event, callback);
        };
    };

    return {
        socket: socketRef.current,
        isConnected,
        subscribeToCamera,
        subscribeToScale,
        subscribeToWeighing,
        emit,
        on
    };
};
