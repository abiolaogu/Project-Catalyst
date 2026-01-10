const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('default_sms_rates', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    lower_bound: {
      type: DataTypes.DOUBLE,
      allowNull: true,
      defaultValue: 0
    },
    upper_bound: {
      type: DataTypes.DOUBLE,
      allowNull: true,
      defaultValue: 0
    },
    type: {
      type: DataTypes.STRING(15),
      allowNull: true
    },
    mno: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    unit_rate: {
      type: DataTypes.DOUBLE,
      allowNull: true
    },
    wallet_rate: {
      type: DataTypes.DOUBLE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'default_sms_rates',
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
