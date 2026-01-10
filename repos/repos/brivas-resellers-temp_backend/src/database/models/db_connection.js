const { Sequelize } = require('sequelize');

const config = require('../../config/database');
const sequelize = new Sequelize(
  config.development.database,
  config.development.username,
  config.development.password,
  {
    host: config.development.host,
    port: config.development.port,
    dialect: 'mysql',
    dialectModule: require('mysql2'),
  }
);

module.exports = sequelize;
