const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('contacts', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    accountId: {
      type: DataTypes.STRING(45),
      allowNull: false,
      defaultValue: "",
      references: {
        model: 'accounts',
        key: 'id'
      }
    },
    numbers: {
      type: DataTypes.JSON,
      allowNull: true
    },
    uid: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "CLkI6OyHDMNT4G"
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'contacts',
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
