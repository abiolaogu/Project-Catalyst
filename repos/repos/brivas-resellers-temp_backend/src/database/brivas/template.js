'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./db_connection');

const template = sequelize.define("template_users", 
{
    accountId:{
        type: DataTypes.STRING(15)
    },
    domain:{
        type: DataTypes.STRING(255)
    },
    templateId:{
        type: DataTypes.INTEGER
    },
    resellerName:{
        type: DataTypes.STRING(255)
    },
    title:{
        type: DataTypes.STRING(255)
    },
    supportMail:{
        type: DataTypes.STRING(255)
    },
    physicalAddress:{
        type: DataTypes.STRING(255)
    },
    supportPhoneNumber:{
        type: DataTypes.STRING(255)
    },
    primaryColor:{
        type: DataTypes.STRING(255)
    },
    secondaryColor:{
        type: DataTypes.STRING(255)
    },
    introText:{
        type: DataTypes.STRING(255)
    },
    aboutUs:{
        type: DataTypes.STRING(255)
    },
    copy:{
        type: DataTypes.STRING(255)
    },
    smLinks:{
        type: DataTypes.STRING(255)
    },
    newletterSignup:{
        type: DataTypes.BOOLEAN
    },
}, {
    tableName: 'template_users',
    timestamps: true,
});
module.exports = { template };