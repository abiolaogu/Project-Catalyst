const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('user_apps', {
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
    meta: {
      type: DataTypes.JSON,
      allowNull: true
    },
    slug: {
      type: DataTypes.STRING(45),
      allowNull: false
    },
    webhook: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    limit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 4
    },
    isEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    },
    ref_app: {
      type: DataTypes.STRING(50),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'user_apps',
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
