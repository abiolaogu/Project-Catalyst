const sequelize = require('./db_connection');

const queries = {
    getSenderIdsByAccount: async (account_id) => {
        const senderIds = await sequelize.query(
            `SELECT  u.id AS userId, u.firstName, u.lastName, u.brivasResellerRef, COUNT(s.id) AS senderIdCount, MAX(s.senderId) AS senderId, MAX(s.type) AS type, MAX(s.status) AS status, MAX(s.createdAt) AS createdAt FROM users u 
                LEFT JOIN sender_ids s ON u.id = s.userId WHERE u.brivasResellerRef = :account_id GROUP BY u.id, u.firstName, u.lastName, u.brivasResellerRef HAVING senderIdCount > 0`,
            { type: sequelize.QueryTypes.SELECT, replacements: { account_id } }
        );
        return senderIds;
    },
    getApprovedSenderIds: async (account_id) => {
        const [approved] = await sequelize.query(
            `SELECT COUNT(*) as total FROM sender_ids s INNER JOIN users u ON u.id = s.userId WHERE s.status = 'approved' AND u.brivasResellerRef = '${account_id}'`,
            { type: sequelize.QueryTypes.SELECT }
        );
        return approved;
    },
    getPendingSenderIds: async (account_id) => {
        const [pending] = await sequelize.query(
            `SELECT COUNT(*) as total FROM sender_ids s INNER JOIN users u ON u.id = s.userId WHERE s.status = 'pending' AND u.brivasResellerRef = '${account_id}'`,
            { type: sequelize.QueryTypes.SELECT }
        );
        return pending;
    },
    getRejectedSenderIds: async (account_id) => {
        const [rejected] = await sequelize.query(
            `SELECT COUNT(*) as total FROM sender_ids s INNER JOIN users u ON u.id = s.userId WHERE s.status = 'rejected' AND u.brivasResellerRef = '${account_id}'`,
            { type: sequelize.QueryTypes.SELECT }
        );
        return rejected;
    },
    getContactsWithGroupName: async (user_id, limit, offset) => {
        const contacts = await sequelize.query(
            `SELECT c.id, c.userId, c.name, c.number, c.contactGroup, cg.groupName AS contactGroupName, c.customTag, c.createdAt, c.updatedAt FROM contacts c LEFT JOIN contact_groups cg ON c.contactGroup = cg.id WHERE c.userId = :userId LIMIT :limit OFFSET :offset;`,
            { type: sequelize.QueryTypes.SELECT, replacements: { userId: user_id, limit: limit, offset: offset } }
        );
        // Count total contacts for pagination
        const totalResult = await sequelize.query(
            `SELECT COUNT(*) as total FROM contacts WHERE userId = :userId;`,
            { type: sequelize.QueryTypes.SELECT, replacements: { userId: user_id } }
        );
        
        const total = totalResult[0].total;

        return { contacts, total };
    }
}

module.exports = queries;