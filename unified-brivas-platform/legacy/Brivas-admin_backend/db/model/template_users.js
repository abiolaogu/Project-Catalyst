const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('template_users', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    accountId: {
      type: DataTypes.STRING(45),
      allowNull: false
    },
    templateId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    domain: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    resellerName: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    supportMail: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    physicalAddress: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    supportPhoneNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    primaryColor: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    secondaryColor: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    introText: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    aboutUs: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    copy: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    newletterSignup: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: "deploying"
    },
    instagramLink: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    facebookLink: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    twitterLink: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    transactionalSmsRate: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    promotionalSmsRate: {
      type: DataTypes.STRING(10),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'template_users',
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
