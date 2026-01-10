'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');

const MessageTemplate = sequelize.define('MessageTemplate', {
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
  title: {                    
    type: DataTypes.STRING,  
    allowNull: false,        
  },
  content: {                 
    type: DataTypes.TEXT,  
    allowNull: false,        
  },
  }, {
    tableName: 'message_templates',    
    timestamps: true,          
  });

  module.exports = { MessageTemplate };
