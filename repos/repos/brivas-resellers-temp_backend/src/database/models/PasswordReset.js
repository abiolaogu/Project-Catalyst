'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');

const PasswordReset = sequelize.define('PasswordReset', {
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
  token: {
    type: DataTypes.STRING,
    allowNull: false,
  },

}, {
  tableName: 'password_resets',
  timestamps: true,
});

module.exports = { PasswordReset };