const Weighing = require('../models/Weighing');
const { Op } = require('sequelize');
const { startOfDay, endOfDay, format } = require('date-fns');
const logger = require('../utils/logger');

class ReportController {
    // Ежедневный отчет
    async getDailyReport(req, res, next) {
        try {
            const { date = new Date() } = req.query;
            const targetDate = new Date(date);

            const weighings = await Weighing.findAll({
                where: {
                    createdAt: {
                        [Op.between]: [startOfDay(targetDate), endOfDay(targetDate)]
                    }
                },
                order: [['createdAt', 'ASC']]
            });

            const stats = this.calculateStatistics(weighings);

            res.json({
                success: true,
                data: {
                    date: format(targetDate, 'yyyy-MM-dd'),
                    weighings,
                    statistics: stats
                }
            });
        } catch (error) {
            logger.error('Error generating daily report:', error);
            next(error);
        }
    }

    // Отчет за период
    async getPeriodReport(req, res, next) {
        try {
            const { startDate, endDate } = req.query;

            if (!startDate || !endDate) {
                return res.status(400).json({
                    success: false,
                    message: 'Start date and end date are required'
                });
            }

            const weighings = await Weighing.findAll({
                where: {
                    createdAt: {
                        [Op.between]: [new Date(startDate), new Date(endDate)]
                    }
                },
                order: [['createdAt', 'ASC']]
            });

            const stats = this.calculateStatistics(weighings);

            res.json({
                success: true,
                data: {
                    period: { startDate, endDate },
                    weighings,
                    statistics: stats
                }
            });
        } catch (error) {
            logger.error('Error generating period report:', error);
            next(error);
        }
    }

    // Статистика
    async getStatistics(req, res, next) {
        try {
            const { startDate, endDate } = req.query;
            const where = {};

            if (startDate && endDate) {
                where.createdAt = {
                    [Op.between]: [new Date(startDate), new Date(endDate)]
                };
            }

            const weighings = await Weighing.findAll({ where });
            const stats = this.calculateStatistics(weighings);

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            logger.error('Error getting statistics:', error);
            next(error);
        }
    }

    // Расчет статистики
    calculateStatistics(weighings) {
        const total = weighings.length;
        const completed = weighings.filter(w => w.status === 'ЗАВЕРШЕНО').length;
        const inProcess = weighings.filter(w => w.status === 'В_ОБРАБОТКЕ').length;
        const waitingTara = weighings.filter(w => w.status === 'ОЖИДАЕТ_ТАРУ').length;
        const waitingBrutto = weighings.filter(w => w.status === 'ОЖИДАЕТ_БРУТТО').length;

        const byMode = {
            ВВОЗ: weighings.filter(w => w.mode === 'ВВОЗ').length,
            ВЫВОЗ: weighings.filter(w => w.mode === 'ВЫВОЗ').length
        };

        const completedWeighings = weighings.filter(w => w.nettoWeight);
        const totalNettoWeight = completedWeighings.reduce((sum, w) => sum + parseFloat(w.nettoWeight || 0), 0);
        const avgNettoWeight = completedWeighings.length > 0 ? totalNettoWeight / completedWeighings.length : 0;

        return {
            total,
            completed,
            inProcess,
            waitingTara,
            waitingBrutto,
            byMode,
            totalNettoWeight: Math.round(totalNettoWeight * 100) / 100,
            avgNettoWeight: Math.round(avgNettoWeight * 100) / 100
        };
    }

    // Экспорт в Excel (заглушка - требует дополнительной библиотеки)
    async exportToExcel(req, res, next) {
        try {
            const { startDate, endDate } = req.query;

            // Здесь должна быть логика экспорта в Excel с помощью библиотеки xlsx

            res.json({
                success: true,
                message: 'Export to Excel not yet implemented'
            });
        } catch (error) {
            logger.error('Error exporting to Excel:', error);
            next(error);
        }
    }
}

module.exports = new ReportController();