const mysql = require('mysql2');
const { Sequelize } = require("sequelize");


let tok9ja_sequelize = new Sequelize(process.env.TOK9JA_PLUS_DB_NAME, process.env.TOK9JA_PLUS_DB_USER, process.env.TOK9JA_PLUS_DB_PWD,
    {
        dialect: "mysql",
        host: process.env.TOK9JA_PLUS_DB_HOST,
        port: process.env.TOK9JA_PLUS_DB_PORT,
        logging: false
    },

);


async function authenticate() {
    // return await sequelize.authenticate();
    try {
        await tok9ja_sequelize.authenticate().then(
            console.log("Connected to tok9ja db")
        );

    } catch (error) {
        console.log(error)
    }
}

// authenticate()

const pool = mysql.createPool({
    host: process.env.TOK9JA_PLUS_DB_HOST,
    user: process.env.TOK9JA_PLUS_DB_USER,
    port: process.env.TOK9JA_PLUS_DB_PORT,
    database: process.env.TOK9JA_PLUS_DB_NAME,
    password: process.env.TOK9JA_PLUS_DB_PWD,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = {
    pool,
    tok9ja_sequelize
}