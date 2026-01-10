const Sequelize = require('sequelize');
const { createAccountID } = require('../../helpers/utils');

module.exports = function(sequelize, DataTypes) {
  return sequelize.define('accounts', {
    id: {
      type: DataTypes.STRING(15),
      allowNull: false,
      defaultValue: () => createAccountID(),
      primaryKey: true
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    type: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    first_name: {
      type: DataTypes.STRING(30),
      allowNull: true
    },
    last_name: {
      type: DataTypes.STRING(30),
      allowNull: true
    },
    username: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    business: {
      type: DataTypes.JSON,
      allowNull: true
    },
    email: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true
      // unique: "email_8"
    },
    country_code: {
      type: DataTypes.STRING(5),
      allowNull: true
    },
    phone_number: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    is_phone_verified: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    test_secret_key: {
      type: DataTypes.STRING(50),
      allowNull: false,
      
    },
    live_secret_key: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    reg_time: {
      type: DataTypes.STRING(30),
      allowNull: false
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    sdp_password: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    sdp_sid: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    sdp_token: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    sid: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: ""
    },
    sdpFriendlyName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: ""
    },
    is_blacklist: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    rates: {
      type: DataTypes.JSON,
      allowNull: false
    },
    balance_threshold: {
      type: DataTypes.DOUBLE,
      allowNull: true,
      defaultValue: 100
    }
  }, {
    sequelize,
    tableName: 'accounts',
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
        name: "id",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id" },
        ]
      },
      {
        name: "email",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "email" },
        ]
      },
      {
        name: "test_secret_key",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "test_secret_key" },
        ]
      },
      {
        name: "live_secret_key",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "live_secret_key" },
        ]
      },
      {
        name: "idx_reg_time",
        using: "BTREE",
        fields: [
          { name: "reg_time" },
        ]
      },
    ]
  });
};
