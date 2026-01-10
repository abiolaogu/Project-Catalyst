'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');
// const { ContactGroup } = require('./ContactGroup');

const Contact = sequelize.define('Contact', {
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
        onDelete: 'CASCADE'  // When user is deleted, also delete all associated contacts
    },
    name: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    number: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    contactGroup: {
        type: DataTypes.INTEGER.UNSIGNED,
        references: {
            model: 'ContactGroup',
            key: 'id',
        },
        allowNull: true,
        onDelete: 'SET NULL'  // When contactGroup is deleted, set the contactGroup to null
    },
    customTag: {
        type: DataTypes.JSON,
        allowNull: true, 
        defaultValue: [] 
    },

}, {
    tableName: 'contacts',
    timestamps: true,
});

// // Relationship
// Contact.belongsTo(ContactGroup, { foreignKey: 'contactGroup' });

module.exports = { Contact };