const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { format } = require('date-fns');
const logger = require('../utils/logger');
const Weighing = require('../models/Weighing');

class PDFController {
    // Генерация PDF документа для взвешивания
    async generatePDF(req, res, next) {
        try {
            const { weighingId } = req.params;

            const weighing = await Weighing.findByPk(weighingId);

            if (!weighing) {
                return res.status(404).json({
                    success: false,
                    message: 'Weighing not found'
                });
            }

            // Создать папку uploads/pdfs если не существует
            const pdfDir = path.join(process.cwd(), 'uploads', 'pdfs');
            await fs.promises.mkdir(pdfDir, { recursive: true });

            // Создание PDF
            const filename = `Autovesy_${weighing.mode}_${weighing.vehicleNumber}_${format(new Date(), 'yyyy-MM-dd')}.pdf`;
            const filepath = path.join(pdfDir, filename);

            await this.createPDFDocument(weighing, filepath);

            // Обновить запись с путем к PDF
            weighing.pdfPath = `/uploads/pdfs/${filename}`;
            await weighing.save();

            logger.info(`PDF generated: ${filename}`);

            res.json({
                success: true,
                data: {
                    filename,
                    filepath: `/uploads/pdfs/${filename}`,
                    weighingId
                }
            });
        } catch (error) {
            logger.error('Error generating PDF:', error);
            next(error);
        }
    }

    // Создание PDF документа
    createPDFDocument(weighing, filepath) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({
                    size: 'A4',
                    margin: 50,
                    info: {
                        Title: `Взвешивание ${weighing.vehicleNumber}`,
                        Author: 'Kaz Minerals',
                        Subject: 'Документ взвешивания'
                    }
                });

                const stream = fs.createWriteStream(filepath);
                doc.pipe(stream);

                // Шапка документа
                this.addHeader(doc, weighing);

                // Основная информация
                this.addMainInfo(doc, weighing);

                // Данные о весе
                this.addWeightData(doc, weighing);

                // Фотографии
                this.addPhotos(doc, weighing);

                // Подпись и дата
                this.addFooter(doc, weighing);

                doc.end();

                stream.on('finish', () => {
                    resolve(filepath);
                });

                stream.on('error', (error) => {
                    reject(error);
                });
            } catch (error) {
                reject(error);
            }
        });
    }

    // Добавление шапки документа
    addHeader(doc, weighing) {
        doc
            .fontSize(20)
            .font('Helvetica-Bold')
            .text('KAZ MINERALS', 50, 50, { align: 'center' })
            .fontSize(14)
            .font('Helvetica')
            .text('Система учета автовесов', 50, 75, { align: 'center' })
            .moveDown(2);

        // Линия разделитель
        doc
            .moveTo(50, 120)
            .lineTo(545, 120)
            .stroke();

        doc.moveDown();
    }

    // Основная информация
    addMainInfo(doc, weighing) {
        const y = 140;

        doc
            .fontSize(16)
            .font('Helvetica-Bold')
            .text(`ДОКУМЕНТ ВЗВЕШИВАНИЯ - РЕЖИМ ${weighing.mode}`, 50, y, { align: 'center' })
            .moveDown();

        const startY = doc.y + 20;

        // Левая колонка
        doc
            .fontSize(11)
            .font('Helvetica-Bold')
            .text('Номер документа:', 50, startY)
            .font('Helvetica')
            .text(weighing.id.substring(0, 8).toUpperCase(), 200, startY)

            .font('Helvetica-Bold')
            .text('Дата создания:', 50, startY + 20)
            .font('Helvetica')
            .text(format(new Date(weighing.createdAt), 'dd.MM.yyyy HH:mm'), 200, startY + 20)

            .font('Helvetica-Bold')
            .text('Режим взвешивания:', 50, startY + 40)
            .font('Helvetica')
            .text(weighing.mode, 200, startY + 40)

            .font('Helvetica-Bold')
            .text('Статус:', 50, startY + 60)
            .font('Helvetica')
            .text(weighing.status, 200, startY + 60);

        // Правая колонка
        doc
            .font('Helvetica-Bold')
            .text('Оператор:', 320, startY)
            .font('Helvetica')
            .text(weighing.operator, 420, startY)

            .font('Helvetica-Bold')
            .text('Номер машины:', 320, startY + 20)
            .font('Helvetica')
            .text(weighing.vehicleNumber, 420, startY + 20)

            .font('Helvetica-Bold')
            .text('Номер прицепа:', 320, startY + 40)
            .font('Helvetica')
            .text(weighing.trailerNumber || '-', 420, startY + 40);

        doc.moveDown(5);
    }

    // Данные о весе
    addWeightData(doc, weighing) {
        const startY = doc.y + 20;

        // Заголовок секции
        doc
            .fontSize(14)
            .font('Helvetica-Bold')
            .text('ДАННЫЕ ВЗВЕШИВАНИЯ', 50, startY)
            .moveDown();

        // Таблица весов
        const tableY = doc.y + 10;
        const cellHeight = 30;
        const col1X = 50;
        const col2X = 200;
        const col3X = 350;

        // Заголовки
        doc
            .fontSize(11)
            .font('Helvetica-Bold')
            .rect(col1X, tableY, 145, cellHeight).stroke()
            .text('Параметр', col1X + 5, tableY + 10)

            .rect(col2X, tableY, 145, cellHeight).stroke()
            .text('Значение', col2X + 5, tableY + 10)

            .rect(col3X, tableY, 145, cellHeight).stroke()
            .text('Дата/Время', col3X + 5, tableY + 10);

        // Брутто
        let currentY = tableY + cellHeight;
        doc
            .font('Helvetica')
            .rect(col1X, currentY, 145, cellHeight).stroke()
            .text('Вес БРУТТО', col1X + 5, currentY + 10)

            .rect(col2X, currentY, 145, cellHeight).stroke()
            .text(`${weighing.bruttoWeight || '-'} кг`, col2X + 5, currentY + 10)

            .rect(col3X, currentY, 145, cellHeight).stroke()
            .text(weighing.bruttoDateTime ? format(new Date(weighing.bruttoDateTime), 'dd.MM.yyyy HH:mm') : '-', col3X + 5, currentY + 10);

        // Тара
        currentY += cellHeight;
        doc
            .rect(col1X, currentY, 145, cellHeight).stroke()
            .text('Вес ТАРА', col1X + 5, currentY + 10)

            .rect(col2X, currentY, 145, cellHeight).stroke()
            .text(`${weighing.taraWeight || '-'} кг`, col2X + 5, currentY + 10)

            .rect(col3X, currentY, 145, cellHeight).stroke()
            .text(weighing.taraDateTime ? format(new Date(weighing.taraDateTime), 'dd.MM.yyyy HH:mm') : '-', col3X + 5, currentY + 10);

        // Нетто
        currentY += cellHeight;
        doc
            .font('Helvetica-Bold')
            .rect(col1X, currentY, 145, cellHeight).stroke()
            .text('Вес НЕТТО', col1X + 5, currentY + 10)

            .rect(col2X, currentY, 145, cellHeight).stroke()
            .fontSize(13)
            .text(`${weighing.nettoWeight || '-'} кг`, col2X + 5, currentY + 8)

            .fontSize(11)
            .rect(col3X, currentY, 145, cellHeight).stroke()
            .text('-', col3X + 5, currentY + 10);

        doc.y = currentY + cellHeight + 20;

        // Дополнительные данные
        doc
            .fontSize(11)
            .font('Helvetica-Bold')
            .text('Бортовой номер:', 50, doc.y)
            .font('Helvetica')
            .text(weighing.boardNumber || '-', 200, doc.y)
            .moveDown();

        doc
            .font('Helvetica-Bold')
            .text('Модель машины:', 50, doc.y)
            .font('Helvetica')
            .text(weighing.vehicleModel || '-', 200, doc.y)
            .moveDown();

        doc
            .font('Helvetica-Bold')
            .text('Тип груза:', 50, doc.y)
            .font('Helvetica')
            .text(weighing.cargoType || '-', 200, doc.y)
            .moveDown();

        doc
            .font('Helvetica-Bold')
            .text('Покупатель:', 50, doc.y)
            .font('Helvetica')
            .text(weighing.buyer || '-', 200, doc.y)
            .moveDown(2);
    }

    // Добавление фотографий
    addPhotos(doc, weighing) {
        if (!weighing.photoCamera1 && !weighing.photoCamera2) {
            return;
        }

        // Новая страница для фото
        doc.addPage();

        doc
            .fontSize(14)
            .font('Helvetica-Bold')
            .text('ФОТОГРАФИИ', 50, 50)
            .moveDown();

        let y = doc.y + 10;

        // Фото камеры 1
        if (weighing.photoCamera1) {
            const photo1Path = path.join(process.cwd(), weighing.photoCamera1);
            if (fs.existsSync(photo1Path)) {
                doc
                    .fontSize(11)
                    .font('Helvetica')
                    .text(`Камера 1 (Передняя) - Точность: ${weighing.ocrConfidenceCamera1 || 0}%`, 50, y);

                try {
                    doc.image(photo1Path, 50, y + 15, {
                        width: 245,
                        height: 180,
                        fit: [245, 180]
                    });
                } catch (error) {
                    logger.error('Error adding camera 1 photo to PDF:', error);
                }
            }
        }

        // Фото камеры 2
        if (weighing.photoCamera2) {
            const photo2Path = path.join(process.cwd(), weighing.photoCamera2);
            if (fs.existsSync(photo2Path)) {
                doc
                    .fontSize(11)
                    .font('Helvetica')
                    .text(`Камера 2 (Задняя) - Точность: ${weighing.ocrConfidenceCamera2 || 0}%`, 300, y);

                try {
                    doc.image(photo2Path, 300, y + 15, {
                        width: 245,
                        height: 180,
                        fit: [245, 180]
                    });
                } catch (error) {
                    logger.error('Error adding camera 2 photo to PDF:', error);
                }
            }
        }
    }

    // Подвал документа
    addFooter(doc, weighing) {
        const pageCount = doc.bufferedPageRange().count;

        for (let i = 0; i < pageCount; i++) {
            doc.switchToPage(i);

            // Линия
            doc
                .moveTo(50, 750)
                .lineTo(545, 750)
                .stroke();

            // Информация о документе
            doc
                .fontSize(8)
                .font('Helvetica')
                .text(
                    `Документ сгенерирован ${format(new Date(), 'dd.MM.yyyy HH:mm')} | Страница ${i + 1} из ${pageCount}`,
                    50,
                    760,
                    { align: 'center' }
                )
                .text('© 2025 Kaz Minerals Management', 50, 775, { align: 'center' });
        }
    }

    // Скачивание PDF
    async downloadPDF(req, res, next) {
        try {
            const { weighingId } = req.params;

            const weighing = await Weighing.findByPk(weighingId);

            if (!weighing || !weighing.pdfPath) {
                return res.status(404).json({
                    success: false,
                    message: 'PDF not found'
                });
            }

            const filepath = path.join(process.cwd(), weighing.pdfPath);

            if (!fs.existsSync(filepath)) {
                return res.status(404).json({
                    success: false,
                    message: 'PDF file not found on disk'
                });
            }

            res.download(filepath, path.basename(filepath));
        } catch (error) {
            logger.error('Error downloading PDF:', error);
            next(error);
        }
    }
}

module.exports = new PDFController();