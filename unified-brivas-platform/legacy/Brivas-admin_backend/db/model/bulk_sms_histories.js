const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('bulk_sms_histories', {
    id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
      primaryKey: true
    },
    accountId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: "",
      references: {
        model: 'accounts',
        key: 'id'
      }
    },
    from: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "BRTrans"
    },
    mnos: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    tok9ja: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "promotional"
    },
    to_be_scheduled: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    is_scheduled: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: "pending"
    },
    scheduled_time: {
      type: DataTypes.DATE,
      allowNull: true
    },
    app_id: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    islive: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    },
    isSplit: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    ratePerCall: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'bulk_sms_histories',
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
      {
        name: "accountId",
        using: "BTREE",
        fields: [
          { name: "accountId" },
        ]
      },
    ]
  });
};
