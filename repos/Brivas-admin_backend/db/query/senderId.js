const { SenderId, USER, SMS } = require("../model");
const P = require("../../helpers/params");
const { Op } = require("sequelize");
const { Sequelize } = require("sequelize");

exports.fetchSenderIds = async (where_q, attributes, include_, limit, offset) => {

    const query = {
        where: where_q,
        // attributes:attributes || ,
        // raw: true,
        order: [["status", "DESC"], ["id", "DESC"]],
        limit: limit,
        offset: offset
    }

    if (include_) query.include = include_;
    if (!attributes || attributes?.length == 0) {
        attributes = [P.sender_id, P.status, P.id, P.type]
    }
    query.attributes = attributes

    // console.log(query)
    return await SenderId.findAll(query);
}

exports.fetchSenderIdDetail = async(id) =>{
    return await SenderId.findOne(
        {
            where: {
                id
            },
            include:{
                model: USER,
                attributes: [P.first_name, P.last_name, P.business, P.email],
                as: "account",
                required: false
            }
        }
    );
}

exports.validate_senderId_request = async (request_id, update) => {
    return await SenderId.update(update, {
        where: {
            id: request_id
        }
    })
}

exports.create_senderId = async (data) => {
    return await SenderId.create(data)
}

exports.countSenderIds = async(query) =>{
   return await SenderId.count(
        {
            where: query
        }
    )
}

// exports.fetchMostUsedSenderIds = async (startDate, endDate) => {
//     return await SenderId.findAll({
//         where: {
//             type: {
//                 [Op.not]: "sms-content"
//             }
//         },
//         attributes: [
//             P.from,
//             [
//                 Sequelize.fn('COUNT', Sequelize.col(P.from)),
//                 'total'
//             ]
//         ],
//         // group: [Sequelize.literal(`DATE(${P.createdAt})`)],
//         // order: [[Sequelize.literal(`DATE(${P.createdAt})`), 'ASC']],

//         group: ["from"],
//         order: [["total", 'ASC']],
//         raw: true,
//         limit: 5
//     });
// };


exports.fetchMostUsedSenderIds = async () => {
    return await SMS.findAll({
        where: {
            type: {
                [Op.not]: "sms-content"
            },
            // ...(startDate && endDate && {
            //     createdAt: {
            //         [Op.between]: [startDate, endDate]
            //     }
            // })
        },
        attributes: [
            [Sequelize.col(P.from), 'from'],
            [Sequelize.fn('COUNT', Sequelize.col(P.from)), 'total']
        ],
        group: [Sequelize.col(P.from)],
        order: [[Sequelize.literal('total'), 'DESC']], // or ASC if you prefer
        limit: 5,
        raw: true
    });
};

exports.countApproved = async() =>{
    return await SenderId.count(
        {
            where: {
                status: P.sender_id_status_approved
            }
        }
    )
}