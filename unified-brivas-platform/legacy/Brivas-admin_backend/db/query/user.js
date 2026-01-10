
const { USER, sequelize, USER_DELETED, UserBuckets, Transactions, SMS, SMPP } = require("../model")
const { Op, fn, col, literal } = require('sequelize');
const P = require("../../helpers/params");
// const sms_histories = require("../model/sms_histories");

exports.register = async (params) => {
    try {
        return (await USER.create(
            params
        ))
    } catch (error) {
        console.log("error on register:::::::", error)
        return null
    }

}

exports.get_users = async (query, attributes, count) => {
    const limit = 30
    const offset = count ? count * limit : 0
    const attr = attributes ? attributes : ["id", "first_name", "last_name", "email", "country_code", "phone_number", "business",]
    return await USER.findAll({
        where: query,
        attributes: attr,
        limit: limit,
        offset: offset
    });
}


exports.account_counts = async (query) => {
    return await USER.count({
        where: query,
        raw: true
    })
}

exports.getUserDetail = async (uid) => {
    return await USER.findOne({
        where: { "id": uid },
        attributes: [P.id, P.first_name, P.last_name, P.username, P.email, P.phone_number, P.business]
    })

    // return (await pool.promise().execute('SELECT uid,is_verified,type,first_name,password FROM USER WHERE email=?', [email]))[0];
}



exports.deleteUserRecord = async (uid) => {
    const user = await USER.findOne(
        {
            where: {id: uid,},
            raw: true
        }
    )
    // await USER_DELETED.create(user)

    await USER.destroy({ where: { id: uid } })

}


// import db from './models/index.js'; // adjust path

// const Accounts = db.accounts;
exports.countUsersForPeriod = async (period) => {
    const countLast7Days = await USER.count({

        where: {
            reg_time: {
                [Op.between]: [
                    literal(`DATE_SUB(NOW(), INTERVAL ${period} DAY)`),
                    literal(`NOW()`)
                ]
            }
        }

    });

    return countLast7Days
}

exports.highestPayingUsers = async (limit) => {
    return await USER.findAll({
        attributes: [
            'id',
            'first_name',
            'last_name',
            [fn('SUM', col('trx.amount')), 'amountTransacted']
        ],
        include: [
            {
                model: Transactions,
                as: 'trx',
                attributes: [],
                where: { status: "Success" } // change to match your active condition
            }
        ],
        group: ['accounts.id', 'accounts.first_name', "accounts.last_name"],
        order: [[literal('amountTransacted'), 'DESC']],
        subQuery: false,
        limit: limit,
        raw: true
    });

}

exports.totalDeliveryRate = async () => {
    return await SMS.count({ where: { status: "delivered" } })
}


exports.getDailyTotals = async (smsType, startDate, endDate) => {
    return await SMS.findAll({
        where: sequelize.literal(`
      type = '${smsType}' AND DATE_FORMAT(${P.date}, '%Y-%m-%d') BETWEEN '${startDate}' AND '${endDate}'
    `),
        attributes: [

            // sequelize.literal(`DATE_FORMAT (${P.date}, '%Y-%m-%d')`),
            P.date,

            [
                sequelize.fn('COUNT', sequelize.literal('*')),
                'count'
            ]
        ],
        // group: [sequelize.literal(`DATE(${P.date})`)],
        // order: [[sequelize.literal(`DATE(${P.date})`), 'ASC']],

        group: [P.date],
        order: [[P.date, 'ASC']],

        raw: true
    });
};

exports.getTotalCreditsPurchased = async () => {
    return await Transactions.findAll(
        {
            where: {
                status: "Success"
            },
            attributes: [
                [fn("SUM", col("amount")), "totalAmount"]
            ],
            raw: true
        }
    )
}

exports.getTotalCredtsUsed = async()=>{
    SMS.findAll(
        {
            
        }
    )
}


exports.logSMPPCredentials = async(data) => {
    return await SMPP.create(data)
}

// exports.getTotalPerUser = async() =>


// await Transactions.findAll({
//     where: { status: "Success" },
//     attributes: [
//         "userId",
//         [fn("SUM", col("amount")), "totalAmount"]
//     ],
//     group: ["userId"]
// });