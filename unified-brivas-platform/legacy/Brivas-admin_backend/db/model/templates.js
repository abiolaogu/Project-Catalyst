const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('templates', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    templateId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      unique: "templateId_2"
    },
    template_url: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    hosted_ip: {
      type: DataTypes.STRING(20),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'templates',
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
        name: "templateId",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "templateId" },
        ]
      },
      {
        name: "templateId_2",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "templateId" },
        ]
      },
    ]
  });
};
