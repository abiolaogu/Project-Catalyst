const mysql = require('mysql2');
const { Sequelize } = require("sequelize");
const { open } = require("lmdb")


const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PWD,
    {
        dialect: "mysql",
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        logging: false,
        pool: {
            max: 10,          // Max number of connections in pool
            min: 0,           // Min number of connections in pool
            acquire: 30000,   // Max time (in ms) to try getting a connection before throwing error
            // idle: 10000       // Max time (in ms) to keep an idle connection before releasing it
        }

    }
);

const lmdb_env = open({
  path: './duplicateStorage',
  compression: true,
  maxDbs: 20,
});



const templateConn = new Sequelize(process.env.RESELLER_DB_NAME, process.env.DB_USER, process.env.DB_PWD,
    {
        dialect: "mysql",
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        logging: false,
        pool: {
            max: 10,          // Max number of connections in pool
            min: 0,           // Min number of connections in pool
            acquire: 30000,   // Max time (in ms) to try getting a connection before throwing error
            // idle: 10000       // Max time (in ms) to keep an idle connection before releasing it
        }

    }
);

const numPoolConn = new Sequelize(process.env.NUMBER_POOL_DB_NAME, process.env.NUMBER_POOL_DB_USER, process.env.NUMBER_POOL_DB_PWD,
    {
        dialect: "mysql",
        host: process.env.NUMBER_POOL_DB_HOST,
        port: process.env.NUMBER_POOL_DB_PORT,
        logging: false,
        pool: {
            max: 10,          // Max number of connections in pool
            min: 0,           // Min number of connections in pool
            acquire: 30000,   // Max time (in ms) to try getting a connection before throwing error
            idle: 10000       // Max time (in ms) to keep an idle connection before releasing it
        }
    }
);


async function authenticate() {
    // return await sequelize.authenticate();
    try {

        await sequelize.authenticate()
        console.log("athenticated successfully")
    } catch (error) {
        console.log("here::::", error)
    }
}



authenticate();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    password: process.env.DB_PWD,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const templatePool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    port: process.env.DB_PORT,
    database: process.env.RESELLER_DB_NAME,
    password: process.env.DB_PWD,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = {
    pool,
    sequelize,
    numPoolConn,
    templateConn,
    templatePool,
    lmdb_env
}