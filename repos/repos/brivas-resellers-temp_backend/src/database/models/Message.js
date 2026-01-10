'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');

const Message = sequelize.define('Message', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        references: {
            model: 'User',
            key: 'id',
        },
        allowNull: false,
    },
    sender: {
        type: DataTypes.STRING,
        allowNull: true, 
        defaultValue: null,
    },
    message: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    recipients: {
        type: DataTypes.JSON,
        allowNull: false, 
        defaultValue: [] 
    },
    senderId: {
        type: DataTypes.STRING,
        allowNull: true, 
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'pending'
    },
    description: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    scheduleTime: {
        type: DataTypes.DATE,
        allowNull: true, 
        defaultValue: null,
    },
    type:{
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: null,
    },

}, {
    tableName: 'messages',
    timestamps: true,
});

module.exports = { Message };