const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');
const Weighing = require('../models/Weighing');

class CameraController {
    // Захват изображения с камеры
    async captureImage(req, res, next) {
        try {
            const { imageData, cameraNumber, weighingId } = req.body;

            if (!imageData || !cameraNumber) {
                return res.status(400).json({
                    success: false,
                    message: 'Image data and camera number are required'
                });
            }

            // Создать папку uploads/photos если не существует
            const uploadsDir = path.join(process.cwd(), 'uploads', 'photos');
            await fs.mkdir(uploadsDir, { recursive: true });

            // Удалить префикс data:image/png;base64,
            const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
            const buffer = Buffer.from(base64Data, 'base64');

            // Генерация имени файла
            const filename = `camera${cameraNumber}_${uuidv4()}.jpg`;
            const filepath = path.join(uploadsDir, filename);

            // Оптимизация и сохранение изображения
            await sharp(buffer)
                .jpeg({ quality: 85 })
                .resize(1920, 1080, { fit: 'inside' })
                .toFile(filepath);

            logger.info(`Image captured from camera ${cameraNumber}: ${filename}`);

            // Обновить запись взвешивания если указан ID
            if (weighingId) {
                const weighing = await Weighing.findByPk(weighingId);
                if (weighing) {
                    const field = `photoCamera${cameraNumber}`;
                    weighing[field] = `/uploads/photos/${filename}`;
                    await weighing.save();
                }
            }

            res.json({
                success: true,
                data: {
                    filename,
                    filepath: `/uploads/photos/${filename}`,
                    cameraNumber
                }
            });
        } catch (error) {
            logger.error('Error capturing image:', error);
            next(error);
        }
    }

    // Получить список доступных камер
    async getCameras(req, res, next) {
        try {
            const cameras = [
                {
                    id: 1,
                    name: 'Камера 1 (Передняя)',
                    url: process.env.CAMERA_1_URL,
                    status: 'online'
                },
                {
                    id: 2,
                    name: 'Камера 2 (Задняя)',
                    url: process.env.CAMERA_2_URL,
                    status: 'online'
                }
            ];

            res.json({
                success: true,
                data: cameras
            });
        } catch (error) {
            logger.error('Error fetching cameras:', error);
            next(error);
        }
    }

    // Стрим с камеры (для WebSocket)
    async startStream(req, res, next) {
        try {
            const { cameraId } = req.params;

            logger.info(`Stream started for camera ${cameraId}`);

            const io = req.app.get('io');
            io.to(`camera:${cameraId}`).emit('camera:stream:started', { cameraId });

            res.json({
                success: true,
                message: 'Stream started',
                cameraId
            });
        } catch (error) {
            logger.error('Error starting stream:', error);
            next(error);
        }
    }

    // Остановить стрим
    async stopStream(req, res, next) {
        try {
            const { cameraId } = req.params;

            logger.info(`Stream stopped for camera ${cameraId}`);

            const io = req.app.get('io');
            io.to(`camera:${cameraId}`).emit('camera:stream:stopped', { cameraId });

            res.json({
                success: true,
                message: 'Stream stopped',
                cameraId
            });
        } catch (error) {
            logger.error('Error stopping stream:', error);
            next(error);
        }
    }

    // Удалить фото
    async deleteImage(req, res, next) {
        try {
            const { filename } = req.params;
            const filepath = path.join(process.cwd(), 'uploads', 'photos', filename);

            await fs.unlink(filepath);

            logger.info(`Image deleted: ${filename}`);

            res.json({
                success: true,
                message: 'Image deleted successfully'
            });
        } catch (error) {
            logger.error('Error deleting image:', error);
            next(error);
        }
    }
}

module.exports = new CameraController();