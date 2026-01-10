const mysql = require('mysql2');

module.exports = mysql.createPool({
    host: process.env.NUMBER_POOL_DB_HOST,
    user: process.env.NUMBER_POOL_DB_USER,
    port: process.env.NUMBER_POOL_DB_PORT,
    database: process.env.NUMBER_POOL_DB_NAME,
    password: process.env.NUMBER_POOL_DB_PWD,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});