const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('senderIds', {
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
    sender: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    status: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "pending"
    },
    slug: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    docs: {
      type: DataTypes.JSON,
      allowNull: true
    },
    approved: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    mno_approved: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    type: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "promotional"
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    },
    isGeneral: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 0
    }
  }, {
    sequelize,
    tableName: 'senderIds',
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
        name: "sender_ids_sender_type",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "sender" },
          { name: "type" },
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
