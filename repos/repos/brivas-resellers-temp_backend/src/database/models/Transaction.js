'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    uniqueID: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        // primaryKey: true,
    },
    userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        references: {
            model: 'User',
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE'  // When user is deleted, also delete all associated contacts
    },
    reference: {
        type: DataTypes.STRING,
        allowNull: true, 
    },
    amount: {
        // type: DataTypes.INTEGER,
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: null,
    },
    status: {
        type: DataTypes.ENUM,
        values: ['failed', 'pending', 'success'],
        allowNull: false, 
        defaultValue: 'pending',
    },
    type: {
        type: DataTypes.ENUM,
        values: ['debit', 'credit'],
        allowNull: false, 
        defaultValue: 'credit',
    },
    currency: {
        type: DataTypes.STRING,
        allowNull: false, 
        defaultValue: 'NGN',
    },
    payment_channel: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'paystack'
    },
    description: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    callback_data: {
        type: DataTypes.JSON,
        allowNull: true, 
        defaultValue: [],
    },

}, {
    tableName: 'transactions',
    timestamps: true,
});

module.exports = { Transaction };