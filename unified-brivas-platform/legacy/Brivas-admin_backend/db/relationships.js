const { SenderId, USER, UserBuckets, Transactions } = require("./model");

SenderId.belongsTo(USER, { as: "account", foreignKey: "accountId" });
USER.hasMany(SenderId, { as: "senderIds", foreignKey: "accountId" });

USER.hasMany(UserBuckets, {as: "buckets", foreignKey: "accountId", sourceKey: "id"})
UserBuckets.belongsTo(USER, {as: "account", foreignKey: "accountId", targetKey: "id"})

Transactions.belongsTo(USER, {as: "account", foreignKey: "accountId", targetKey: "id"})
USER.hasMany(Transactions, {as: "trx", foreignKey: "accountId", sourceKey: "id"})
// USER.hasMany()

module.exports = {
    SenderId,
    USER,
    UserBuckets,
    Transactions
}