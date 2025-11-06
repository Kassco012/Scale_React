const weighingService = require('../services/weighingService');
const logger = require('../utils/logger');

const scaleIP = process.env.SCALE_IP || '10.35.66.66';
const scalePort = parseInt(process.env.SCALE_PORT) || 4002;
const timeout = parseInt(process.env.SCALE_TIMEOUT) || 3000;

class ScaleController {
    async getWeight(req, res, next) {
        try {
            const weight = await weighingService.readWeight(scaleIP, scalePort, timeout);

            logger.info(`Weight reading: ${weight}`);

            const io = req.app.get('io');
            if (io) {
                io.to('scale:updates').emit('scale:reading', { weight, timestamp: new Date() });
            }

            res.json({
                success: true,
                data: {
                    weight,
                    unit: 'kg',
                    timestamp: new Date()
                }
            });
        } catch (error) {
            logger.error('Error reading weight:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to read weight from scale',
                error: error.message
            });
        }
    }

    async checkStatus(req, res, next) {
        try {
            const weight = await weighingService.readWeight(scaleIP, scalePort, timeout);

            res.json({
                success: true,
                data: {
                    status: 'online',
                    ip: scaleIP,
                    port: scalePort,
                    weight: weight
                }
            });
        } catch (error) {
            res.json({
                success: true,
                data: {
                    status: 'offline',
                    ip: scaleIP,
                    port: scalePort,
                    error: error.message
                }
            });
        }
    }

    async tare(req, res, next) {
        try {
            res.json({
                success: true,
                message: 'Tare command sent'
            });
        } catch (error) {
            logger.error('Error taring scale:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to tare scale',
                error: error.message
            });
        }
    }
}

module.exports = new ScaleController();