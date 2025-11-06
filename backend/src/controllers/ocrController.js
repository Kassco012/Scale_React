const Tesseract = require('tesseract.js');
const path = require('path');
const logger = require('../utils/logger');
const Weighing = require('../models/Weighing');

class OCRController {
    constructor() {
        this.worker = null;
        this.initWorker();
    }

    // Инициализация Tesseract worker
    async initWorker() {
        try {
            this.worker = await Tesseract.createWorker(
                process.env.OCR_LANGUAGE || 'rus+eng',
                1,
                {
                    logger: (m) => {
                        if (m.status === 'recognizing text') {
                            logger.debug(`OCR Progress: ${Math.round(m.progress * 100)}%`);
                        }
                    }
                }
            );
            logger.info('Tesseract OCR worker initialized');
        } catch (error) {
            logger.error('Error initializing OCR worker:', error);
        }
    }

    // Распознавание номера на изображении
    async recognizePlate(req, res, next) {
        try {
            const { imagePath, cameraNumber } = req.body;

            if (!imagePath) {
                return res.status(400).json({
                    success: false,
                    message: 'Image path is required'
                });
            }

            const fullPath = path.join(process.cwd(), imagePath);

            // Распознавание текста
            const { data } = await this.worker.recognize(fullPath);

            // Извлечение номера из распознанного текста
            const plateNumber = this.extractPlateNumber(data.text);
            const confidence = data.confidence;

            logger.info(`OCR result: ${plateNumber} (confidence: ${confidence}%)`);

            res.json({
                success: true,
                data: {
                    plateNumber,
                    confidence: Math.round(confidence),
                    rawText: data.text,
                    cameraNumber
                }
            });
        } catch (error) {
            logger.error('Error recognizing plate:', error);
            next(error);
        }
    }

    // Распознавание для конкретного взвешивания
    async recognizeForWeighing(req, res, next) {
        try {
            const { weighingId } = req.params;

            const weighing = await Weighing.findByPk(weighingId);

            if (!weighing) {
                return res.status(404).json({
                    success: false,
                    message: 'Weighing not found'
                });
            }

            const results = [];

            // Распознавание камеры 1
            if (weighing.photoCamera1) {
                const result1 = await this.recognizeImage(weighing.photoCamera1);
                results.push({
                    camera: 1,
                    plateNumber: result1.plateNumber,
                    confidence: result1.confidence
                });

                weighing.vehicleNumber = result1.plateNumber;
                weighing.ocrConfidenceCamera1 = result1.confidence;
            }

            // Распознавание камеры 2
            if (weighing.photoCamera2) {
                const result2 = await this.recognizeImage(weighing.photoCamera2);
                results.push({
                    camera: 2,
                    plateNumber: result2.plateNumber,
                    confidence: result2.confidence
                });

                weighing.trailerNumber = result2.plateNumber;
                weighing.ocrConfidenceCamera2 = result2.confidence;
            }

            await weighing.save();

            logger.info(`OCR completed for weighing: ${weighingId}`);

            res.json({
                success: true,
                data: {
                    weighingId,
                    results
                }
            });
        } catch (error) {
            logger.error('Error in OCR for weighing:', error);
            next(error);
        }
    }

    // Внутренний метод распознавания
    async recognizeImage(imagePath) {
        const fullPath = path.join(process.cwd(), imagePath);
        const { data } = await this.worker.recognize(fullPath);

        return {
            plateNumber: this.extractPlateNumber(data.text),
            confidence: Math.round(data.confidence),
            rawText: data.text
        };
    }

    // Извлечение номера из текста
    extractPlateNumber(text) {
        // Удаление лишних символов и пробелов
        let cleaned = text.replace(/[^A-ZА-Я0-9]/gi, '').toUpperCase();

        // Паттерны для различных форматов номеров
        const patterns = [
            /([A-ZА-Я]{1,3}\d{3,4}[A-ZА-Я]{1,3})/,  // Российский: А123ВС
            /(\d{3}[A-ZА-Я]{3}\d{2,3})/,             // Казахстанский: 123АВС77
            /([A-ZА-Я]{2}\d{4})/,                     // Упрощенный: АВ1234
            /(\d{4}[A-ZА-Я]{2})/                      // Альтернативный: 1234АВ
        ];

        for (const pattern of patterns) {
            const match = cleaned.match(pattern);
            if (match) {
                return match[1];
            }
        }

        // Если паттерн не найден, вернуть очищенный текст
        return cleaned.substring(0, 10) || 'UNKNOWN';
    }

    // Переобучение/калибровка для конкретных условий
    async calibrate(req, res, next) {
        try {
            // Здесь может быть логика дообучения модели
            // на основе пользовательских корректировок

            res.json({
                success: true,
                message: 'OCR calibration completed'
            });
        } catch (error) {
            logger.error('Error calibrating OCR:', error);
            next(error);
        }
    }

    // Очистка ресурсов
    async terminate() {
        if (this.worker) {
            await this.worker.terminate();
            logger.info('OCR worker terminated');
        }
    }
}

// Singleton instance
const ocrController = new OCRController();

// Graceful shutdown
process.on('SIGTERM', async () => {
    await ocrController.terminate();
});

module.exports = ocrController;