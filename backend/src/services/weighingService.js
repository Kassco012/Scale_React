// services/weighingService.js
const net = require('net');
const logger = require('../utils/logger');

async function readWeight(ip, port, timeout = 3000, retries = 2) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        logger.info(`Попытка ${attempt}/${retries} подключения к ${ip}:${port}`);

        try {
            const weight = await _readWeightImpl(ip, port, timeout);
            if (weight) return weight;
        } catch (err) {
            logger.warn(`Ошибка при попытке ${attempt}: ${err.message}`);
            await new Promise(r => setTimeout(r, 500));
        }
    }
    return '0';
}

function _readWeightImpl(ip, port, timeout) {
    return new Promise((resolve, reject) => {
        const client = new net.Socket();
        let dataBuffer = Buffer.alloc(0);

        client.setTimeout(timeout, () => {
            client.destroy();
            reject(new Error('Таймаут соединения'));
        });

        client.connect(port, ip, () => {
            logger.info(`Подключено к ${ip}:${port}`);
            client.write('MSV?\r\n');
        });

        client.on('data', chunk => {
            dataBuffer = Buffer.concat([dataBuffer, chunk]);
        });

        client.on('end', () => {
            const decoded = dataBuffer.toString('ascii').trim();
            if (decoded) resolve(decoded);
            else reject(new Error('Нет данных'));
        });

        client.on('error', err => {
            client.destroy();
            reject(err);
        });
    });
}

module.exports = { readWeight };
