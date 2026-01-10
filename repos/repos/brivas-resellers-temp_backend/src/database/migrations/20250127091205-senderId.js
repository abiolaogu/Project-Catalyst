'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('sender_ids', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER.UNSIGNED
      },
      // reference: {
      //   type: Sequelize.UUID,
      //   defaultValue: Sequelize.UUIDV4,
      // },
      userId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE'
      },
      senderId: {
        type: Sequelize.STRING(11),
        allowNull: false, 
        // Input field (Max: 11 Characters). Inline validation for alphanumeric characters.
      },
      slug: {
        type: Sequelize.STRING,
        allowNull: true, 
      },
      type:{
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "transactional" // transactional or promotional
      },
      status: {
        type: Sequelize.ENUM,
        values: ['rejected', 'pending', 'approved'],
        allowNull: false, 
        defaultValue: 'pending',
      },
      mnoStatus: {
        type: Sequelize.ENUM,
        values: ['rejected', 'pending', 'approved'],
        allowNull: false, 
        defaultValue: 'pending',
      },
      setDefault: {
        type: Sequelize.ENUM,
        values: ['No', 'Yes'],
        allowNull: false, 
        defaultValue: 'No',
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      uploadedCAC: {
        type: Sequelize.JSON,
        allowNull: true, 
      },
      uploadedRegulatory: {
        type: Sequelize.JSON,
        allowNull: true, 
      },
      uploadedDocument: {
        type: Sequelize.JSON,
        allowNull: true, 
      },
      approvedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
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
    await queryInterface.dropTable('sender_ids');
  }
};
