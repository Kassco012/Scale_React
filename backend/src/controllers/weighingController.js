const weighingService = require('../services/weighingService');
const Weighing = require('../models/Weighing');
const logger = require('../utils/logger');

exports.getCurrentWeight = async (req, res) => {
    try {
        const weight = await weighingService.readWeight(
            process.env.SCALE_IP || '10.35.66.66',
            parseInt(process.env.SCALE_PORT) || 4002
        );

        logger.info(`Вес: ${weight}`);

        res.json({
            success: true,
            data: {
                weight,
                unit: 'kg',
                timestamp: new Date()
            }
        });
    } catch (error) {
        logger.error('Ошибка чтения веса:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const data = await Weighing.findAll({
            order: [['createdAt', 'DESC']],
            limit: 50
        });
        res.json({ success: true, data });
    } catch (error) {
        logger.error('Ошибка получения истории:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};