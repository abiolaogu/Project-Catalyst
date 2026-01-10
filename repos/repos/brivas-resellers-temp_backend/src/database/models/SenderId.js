'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');

const SenderId = sequelize.define('SenderId', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    // reference: {
    //     type: DataTypes.UUID,
    //     defaultValue: DataTypes.UUIDV4,
    // },
    userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        references: {
            model: 'User',
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE'  // When user is deleted, also delete all associated contacts
    },
    senderId: {
        type: DataTypes.STRING(11),
        allowNull: false, 
        // Input field (Max: 11 Characters). Inline validation for alphanumeric characters.
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: true, 
    },
    type:{
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "transactional" // transactional or promotional
    },
    status: {
        type: DataTypes.ENUM,
        values: ['rejected', 'pending', 'approved'],
        allowNull: false, 
        defaultValue: 'pending',
    },
    mnoStatus: {
        type: DataTypes.ENUM,
        values: ['rejected', 'pending', 'approved'],
        allowNull: false, 
        defaultValue: 'pending',
    },
    setDefault: {
        type: DataTypes.ENUM,
        values: ['No', 'Yes'],
        allowNull: false, 
        defaultValue: 'No',
    },
    description: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    uploadedCAC: {
        type: DataTypes.JSON,
        allowNull: true, 
    },
    uploadedRegulatory: {
        type: DataTypes.JSON,
        allowNull: true, 
    },
    uploadedDocument: {
        type: DataTypes.JSON,
        allowNull: true, 
    },
    approvedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
    }
}, {
    tableName: 'sender_ids',
    timestamps: true,
});

module.exports = { SenderId };