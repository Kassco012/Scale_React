const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
require('dotenv').config();

const logger = require('./src/utils/logger');
const errorHandler = require('./src/middleware/errorHandler');
const { connectDatabase } = require('./src/config/database');

// Routes
const authRoutes = require('./src/routes/authRoutes');
const weighingRoutes = require('./src/routes/weighingRoutes');
const cameraRoutes = require('./src/routes/cameraRoutes');
const scaleRoutes = require('./src/routes/scaleRoutes');
const ocrRoutes = require('./src/routes/ocrRoutes');
const pdfRoutes = require('./src/routes/pdfRoutes');
const reportRoutes = require('./src/routes/reportRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:7000',
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://10.2.12.112:3000'
    ],
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('combined', { stream: logger.stream }));

// Статические файлы
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/weighing', weighingRoutes);
app.use('/api/camera', cameraRoutes);
app.use('/api/scale', scaleRoutes);
app.use('/api/ocr', ocrRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/reports', reportRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// WebSocket для real-time обновлений
io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    socket.on('camera:subscribe', (cameraId) => {
        socket.join(`camera:${cameraId}`);
        logger.info(`Socket ${socket.id} subscribed to camera ${cameraId}`);
    });

    socket.on('scale:subscribe', () => {
        socket.join('scale:updates');
        logger.info(`Socket ${socket.id} subscribed to scale updates`);
    });

    socket.on('unsubscribe', (room) => {
        socket.leave(room);
        logger.info(`Socket ${socket.id} unsubscribed from ${room}`);
    });

    socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
    });
});

// Сделать io доступным в req
app.set('io', io);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Database connection and server start
const PORT = process.env.PORT || 7000;

const startServer = async () => {
    try {
        await connectDatabase();
        logger.info('Database connected successfully');

        server.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
            logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});

module.exports = { app, io };