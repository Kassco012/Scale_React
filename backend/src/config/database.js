const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

const dbDir = path.join(process.cwd(), 'database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(dbDir, 'weighing.sqlite'),
    logging: (msg) => logger.debug(msg),
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    }
});

const connectDatabase = async () => {
    try {
        await sequelize.authenticate();
        logger.info('SQLite connection established successfully');

        await sequelize.sync({ alter: true });
        logger.info('Database synchronized');

        return sequelize;
    } catch (error) {
        logger.error('Unable to connect to database:', error);
        throw error;
    }
};

const closeDatabase = async () => {
    try {
        await sequelize.close();
        logger.info('Database connection closed');
    } catch (error) {
        logger.error('Error closing database:', error);
        throw error;
    }
};

module.exports = {
    sequelize,
    connectDatabase,
    closeDatabase
};