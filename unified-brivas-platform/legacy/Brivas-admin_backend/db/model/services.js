const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('services', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    serviceName: {
      type: DataTypes.STRING(45),
      allowNull: false
    },
    accountId: {
      type: DataTypes.STRING(45),
      allowNull: false,
      references: {
        model: 'accounts',
        key: 'id'
      }
    },
    serviceId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    productId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: "productId_5"
    },
    serviceCode: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    operator: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    smsCallbackUrl: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    ussdCallbackUrl: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    subscriptionCallbackUrl: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    unsubscriptionCallbackUrl: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    contentDeliveryCallbackUrl: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    pricePoint: {
      type: DataTypes.DOUBLE,
      allowNull: true,
      defaultValue: 0
    },
    hostingType: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    serviceType: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: "sms"
    },
    isOnDemand: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    }
  }, {
    sequelize,
    tableName: 'services',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id" },
        ]
      },
      {
        name: "productId",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "productId" },
        ]
      },
      {
        name: "productId_2",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "productId" },
        ]
      },
      {
        name: "productId_3",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "productId" },
        ]
      },
      {
        name: "productId_4",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "productId" },
        ]
      },
      {
        name: "productId_5",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "productId" },
        ]
      },
      {
        name: "idx_services_serviceId",
        using: "BTREE",
        fields: [
          { name: "serviceId" },
        ]
      },
      {
        name: "idx_services_productId",
        using: "BTREE",
        fields: [
          { name: "productId" },
        ]
      },
      {
        name: "idx_services_accountId",
        using: "BTREE",
        fields: [
          { name: "accountId" },
        ]
      },
    ]
  });
};
