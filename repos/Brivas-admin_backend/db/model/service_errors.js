const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('service_errors', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    errorMessage: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    msisdn: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    serviceId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    productId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    network: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    accountId: {
      type: DataTypes.STRING(25),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'service_errors',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id" },
        ]
      },
    ]
  });
};
