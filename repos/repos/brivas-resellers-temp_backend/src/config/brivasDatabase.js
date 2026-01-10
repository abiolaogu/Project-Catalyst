require('dotenv').config();

module.exports = {
    username: process.env.BRIVAS_DB_USERNAME,
    password: process.env.BRIVAS_DB_PASSWORD,
    database: process.env.BRIVAS_DB_NAME,
    host: process.env.BRIVAS_DB_HOST,
    port: process.env.BRIVAS_DB_PORT,
    dialect: 'mysql',
    logging: false,
};
  