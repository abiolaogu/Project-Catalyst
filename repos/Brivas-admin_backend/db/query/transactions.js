const { Sequelize } = require("sequelize");
const { Transactions } = require("../model");
const P = require("../../helpers/params");


exports.getDailyTotalTransactions = async (startDate, endDate) => {
    return await Transactions.findAll({
        where: Sequelize.literal(`status = "Success" AND DATE_FORMAT(${P.createdAt}, '%Y-%m-%d') BETWEEN '${startDate}' AND '${endDate}'
    `),
        attributes: [
            [
                Sequelize.literal(`DATE_FORMAT (${P.createdAt}, '%Y-%m-%d')`),
                'date'
            ],
            [
                Sequelize.fn('SUM', Sequelize.col(P.amount)),
                'total'
            ]
        ],
        // group: [Sequelize.literal(`DATE(${P.createdAt})`)],
        // order: [[Sequelize.literal(`DATE(${P.createdAt})`), 'ASC']],

        group: ["date"],
        order: [["date", 'ASC']],
        raw: true
    });
};