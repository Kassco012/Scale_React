// models/weighing.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Weighing = sequelize.define('Weighing', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    value: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
}, {
    tableName: 'weighings',
    timestamps: false,
});

module.exports = Weighing;
