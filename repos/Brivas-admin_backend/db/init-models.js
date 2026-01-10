const { SenderId, USER } = require("./model");

var DataTypes = require("sequelize").DataTypes;

function initModels(sequelize) {

  // bulk_sms_histories.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(bulk_sms_histories, { as: "bulk_sms_histories", foreignKey: "accountId" });

  // contacts.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(contacts, { as: "contacts", foreignKey: "accountId" });

  // flash_call_histories.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(flash_call_histories, { as: "flash_call_histories", foreignKey: "accountId" });

  // registered_msisdns.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(registered_msisdns, { as: "registered_msisdns", foreignKey: "accountId" });

  SenderId.belongsTo(USER, { as: "account", foreignKey: "accountId" });
  USER.hasMany(SenderId, { as: "senderIds", foreignKey: "accountId" });

  // services.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(services, { as: "services", foreignKey: "accountId" });

  // sms_histories.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(sms_histories, { as: "sms_histories", foreignKey: "accountId" });

  // user_apps.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(user_apps, { as: "user_apps", foreignKey: "accountId" });

  // voice_otps.belongsTo(accounts, { as: "account", foreignKey: "accountId" });
  // accounts.hasMany(voice_otps, { as: "voice_otps", foreignKey: "accountId" });

  // flash_call_histories.belongsTo(user_apps, { as: "uA", foreignKey: "uAID" });
  // user_apps.hasMany(flash_call_histories, { as: "flash_call_histories", foreignKey: "uAID" });
  
  // sms_histories.belongsTo(user_apps, { as: "uA", foreignKey: "uAID" });
  // user_apps.hasMany(sms_histories, { as: "sms_histories", foreignKey: "uAID" });

  return {
  };
}
module.exports = initModels;
module.exports.initModels = initModels;
module.exports.default = initModels;
