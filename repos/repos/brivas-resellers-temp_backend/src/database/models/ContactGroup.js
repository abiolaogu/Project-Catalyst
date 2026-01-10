'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');
const { Contact } = require('./Contact');

const ContactGroup = sequelize.define('ContactGroup', {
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
    groupName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    customTag: {
        type: DataTypes.JSON,
        allowNull: true, 
        defaultValue: [],
    },

}, {
    tableName: 'contact_groups',
    timestamps: true,
});

// // // Relationship
// ContactGroup.hasMany(Contact, { foreignKey: 'id' });

module.exports = { ContactGroup };