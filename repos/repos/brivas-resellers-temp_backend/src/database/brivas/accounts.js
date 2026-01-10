'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');
const randtoken = require('rand-token');

const accounts = sequelize.define("accounts", 
  {
    id: {
      type: DataTypes.STRING(15),
      allowNull: false,
      unique: true,
      primaryKey: true,
      defaultValue: 'BV' + randtoken.generator().generate(9, "01234567899876543210973243409877765463456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    type: {
      type: DataTypes.STRING(45),
      allowNull: true,
      defaultValue: null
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
      allowNull: true,
      defaultValue: {
        "name": "",
        "email": "",
        "type": "",
        "address": ""
      }
    },
    email: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true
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
      type: DataTypes.BOOLEAN
    },
    test_secret_key: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      defaultValue: 'tk_' + randtoken.uid(31)
    },
    live_secret_key: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      defaultValue: randtoken.uid(31)
    },
    reg_time: {
      type: DataTypes.STRING(30),
      allowNull: false,
      // defaultValue: getDateTime()
    },
    password: {
      type: DataTypes.STRING,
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
      defaultValue: false
    },
    rates: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {
        "flashcall": 1,
        "otp": 3,
        "transactional": 3,
        "corporate": 3,
        "promotional": 2.5
      }
    },
    balance: {
      type: DataTypes.DOUBLE,
      defaultValue: 0
    },
    balance_threshold: {
      type: DataTypes.DOUBLE,
      defaultValue: 100
    }

  },
  {
    indexes: [
      {
        name: "idx_reg_time",
        fields: ["reg_time"],
        order: "ASC"
      }
    ],
    timestamps: false,
    // name:"accountsV2",
    tableName: "accounts"
  }
);
const getDateTime = () => {
 return new Date
}
module.exports = { accounts, getDateTime };