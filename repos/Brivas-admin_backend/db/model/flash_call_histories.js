const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('flash_call_histories', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    accountId: {
      type: DataTypes.STRING(45),
      allowNull: false,
      references: {
        model: 'accounts',
        key: 'id'
      }
    },
    uAID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      references: {
        model: 'user_apps',
        key: 'id'
      }
    },
    from_number: {
      type: DataTypes.STRING(45),
      allowNull: false
    },
    to_number: {
      type: DataTypes.STRING(45),
      allowNull: false
    },
    retry_count: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    sid: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    date: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: "2025-01-30"
    },
    time: {
      type: DataTypes.STRING(15),
      allowNull: true,
      defaultValue: "18:45:10.289Z"
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: "pending"
    },
    islive: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    },
    ratePerCall: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'flash_call_histories',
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
        name: "accountId",
        using: "BTREE",
        fields: [
          { name: "accountId" },
        ]
      },
      {
        name: "uAID",
        using: "BTREE",
        fields: [
          { name: "uAID" },
        ]
      },
    ]
  });
};
