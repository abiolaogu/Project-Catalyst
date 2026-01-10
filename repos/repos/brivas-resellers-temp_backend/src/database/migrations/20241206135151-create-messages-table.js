'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('messages', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER.UNSIGNED
      },
      userId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE'
      },
      sender: {
        type: Sequelize.STRING,
        allowNull: true, 
        defaultValue: null,
      },
      message: {
        type: Sequelize.STRING,
        allowNull: false
      },
      recipients: {
        type: Sequelize.JSON,
        allowNull: true, 
        defaultValue: [],
      },
      senderId: {
        type: Sequelize.STRING,
        allowNull: true, 
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'pending'
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      scheduleTime: {
        type: Sequelize.DATE,
        allowNull: true, 
        defaultValue: null,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      type:{
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: null,
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('messages');
  }
};
