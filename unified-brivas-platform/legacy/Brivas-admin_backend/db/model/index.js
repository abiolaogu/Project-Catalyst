const {Sequelize, DataTypes} = require("sequelize")

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PWD,
    {
        dialect: "mysql",
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        logging: true,
        pool:{
            max: 10,          // Max number of connections in pool
            min: 0,           // Min number of connections in pool
            acquire: 30000,   // Max time (in ms) to try getting a connection before throwing error
            idle: 10000       // Max time (in ms) to keep an idle connection before releasing it
         }

    }
);


const Admin = require("./admins")(sequelize, DataTypes)
const SenderId = require("./senderIds")(sequelize, DataTypes)
const FlashCall = require("./flash_call_histories")(sequelize, DataTypes)
const SMS = require("./sms_histories")(sequelize, DataTypes)
const USER = require("./accounts")(sequelize, DataTypes)
const TEMPLATE_USERS = require("./template_users")(sequelize, DataTypes)
const USER_DELETED = require("./deletedAccounts")(sequelize, DataTypes)
const UserBuckets = require("./user_buckets")(sequelize, DataTypes)
const Transactions = require("./transactions")(sequelize, DataTypes)
const APPS = require("./apps")(sequelize)
const Settings = require("./domainSettings")(sequelize)
const SMPP = require("./smppBind")(sequelize)
// USER_DELETED.sync(
//     {
//         alter: true
//     }
// )

// APPS.sync(
//     {
//         alter: true
//     }
// )

// Settings.sync(
//     {
//         alter: true
//     }
// )


module.exports = {
    sequelize,
    Admin,
    SenderId,
    SMS,
    FlashCall,
    USER,
    TEMPLATE_USERS,
    USER_DELETED,
    UserBuckets,
    Transactions,
    APPS,
    Settings,
    SMPP
}