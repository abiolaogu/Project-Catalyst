const { Sequelize } = require('sequelize');

const config = require('../../config/brivasDatabase');

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    dialect: config.dialect,
    dialectModule: require('mysql2'),
  }
);

module.exports = sequelize;