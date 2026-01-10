const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('sms_histories', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    accountId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      references: {
        model: 'accounts',
        key: 'id'
      }
    },
    sid: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    rid: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    uAID: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'user_apps',
        key: 'id'
      }
    },
    serviceId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    from: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    to: {
      type: DataTypes.STRING(45),
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    type: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    msg: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    islive: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    },
    ratePerSMS: {
      type: DataTypes.DOUBLE,
      allowNull: true
    },
    date: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: "2025-05-07"
    },
    time: {
      type: DataTypes.STRING(15),
      allowNull: true,
      defaultValue: "07:39:12.926Z"
    },
    originBucketId: {
      type: DataTypes.DOUBLE,
      allowNull: true
    },
    sms_type: {
      type: DataTypes.STRING(30),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'sms_histories',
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
        name: "idx_sms_history_accountId",
        using: "BTREE",
        fields: [
          { name: "accountId" },
        ]
      },
      {
        name: "idx_sms_history_uAID",
        using: "BTREE",
        fields: [
          { name: "uAID" },
        ]
      },
    ]
  });
};
