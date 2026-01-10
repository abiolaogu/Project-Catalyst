'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('transactions', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER.UNSIGNED
      },
      uniqueID: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        // primaryKey: true,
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
      reference: {
        type: Sequelize.STRING,
        allowNull: true, 
      },
      amount: {
        // type: Sequelize.INTEGER,
        type: Sequelize.DECIMAL(10, 2), 
        allowNull: false,
        defaultValue: null,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['failed', 'pending', 'success'],
        allowNull: false, 
        defaultValue: 'pending',
      },
      type: {
        type: Sequelize.ENUM,
        values: ['debit', 'credit'],
        allowNull: false, 
        defaultValue: 'credit',
      },
      currency: {
        type: Sequelize.STRING,
        allowNull: false, 
        defaultValue: 'NGN',
      },
      payment_channel: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'paystack'
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true, 
      },
      callback_data: {
        type: Sequelize.JSON,
        allowNull: true, 
        defaultValue: [],
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('transactions');
  }
};
