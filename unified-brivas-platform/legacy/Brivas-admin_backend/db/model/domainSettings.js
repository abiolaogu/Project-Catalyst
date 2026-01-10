// const Sequelize = require('sequelize');
// const {DataTypes} = require("sequelize")
// const { createAccountID } = require('../../helpers/utils'); 

const { DataTypes } = require("sequelize")
module.exports = function (sequelize) {
    return sequelize.define('siteSettings', {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        name:{
            type: DataTypes.STRING(255),
            allowNull: false
        },
        meta: {
            type: DataTypes.JSON,
            allowNull: true
        }
    }, {
        tableName: 'siteSettings',
        timestamps: true,

    });
};
