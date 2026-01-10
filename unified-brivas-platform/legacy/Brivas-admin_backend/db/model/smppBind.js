const {DataTypes} = require('sequelize');

module.exports = function(sequelize) {
  return sequelize.define('smppBindSchema', {
        userId: {
            type: DataTypes.STRING,
            allowNull: false,
            // required: true,
        },
        systemId: {
            type: DataTypes.STRING,
            allowNull: false,
            // unique: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },

    {
        tableName: "smppBindSchema",
        modelName: "smppBindSchema",
        timestamps: true
    }
)};
