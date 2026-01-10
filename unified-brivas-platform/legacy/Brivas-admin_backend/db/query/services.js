const { Sequelize } = require("sequelize");
const { APP_TYPES } = require("../../helpers/consts");
const { FlashCall, SMS, SenderId } = require("../model");
const P = require("../../helpers/params");

exports.get_flash_call_success_fail = async (where) => {
    const q = await FlashCall.findAll({ where, raw: true, attributes: ["status"] });
    const success = q.filter(item => item.status === "success").length
    const fail = q.filter(item => item.status === "fail").length
    const total = q.length

    return {
        success: success,
        fail: fail,
        total: total
    }
}

exports.get_bulk_sms_success_fail = async (where) => {
    const q = await SMS.findAll({ where: where });
    const success = q.filter(item => item.status === "success" || item.status === "sent").length
    const fail = q.filter(item => item.status === "fail").length
    const total = q.length

    return {
        success: success,
        fail: fail,
        total: total
    }

}

exports.get_sms_otp_success_fail = async (where) => {
    const q = await SMS.findAll({ where: where });
    const success = q.filter(item => item.status === "success").length
    const fail = q.filter(item => item.status === "fail").length
    const total = q.length

    return {
        success: success,
        fail: fail,
        total: total
    }
}

exports.get_sms_success_fail = async (where) => {
    const q = await SMS.findAll({ where: where });
    const success = q.filter(item => item.status === "success").length
    const fail = q.filter(item => item.status === "fail").length
    const total = q.length

    return {
        success: success,
        fail: fail,
        total: total
    }
}


exports.getSMSServicesTotals = async () => {

    const promises = await Promise.allSettled(
        [
            // SMS.count(),
            SMS.count({ where: { type: APP_TYPES.SMS_OTP } }),
            SMS.count({ where: { type: APP_TYPES.SMS_CONTENT } }),
            SMS.count({ where: { type: APP_TYPES.BULK_SMS } }),

            SMS.count({ where: { type: APP_TYPES.SMS_OTP, status: "delivered" } }),
            SMS.count({ where: { type: APP_TYPES.SMS_CONTENT, status: "delivered" } }),
            SMS.count({ where: { type: APP_TYPES.BULK_SMS, status: "delivered" } }),
        ]
    )

    const sms_otp_total = promises[0].value
    const sms_mt_total = promises[1].value
    const bulk_sms_total = promises[2].value

    const success_otp = promises[3].value
    const success_mt = promises[4].value
    const success_bulk = promises[5].value

    return {
        otp: Number(success_otp / sms_otp_total).toFixed(2),
        mt: Number(success_mt / sms_mt_total).toFixed(2),
        bulk: Number(success_bulk / bulk_sms_total).toFixed(2),
    }

}

exports.get_totals = async (where) => {
    return {
        sms_otp: await SMS.count({ where: where }),
        // bulk: await bulk_SMS.count({ where: where }),
        flash: await FlashCall.count({ where: where }),
        sms: await SMS.count({ where: where })
    }
}


exports.getSenderIdMetrics = async () => {
    return await SenderId.findAll({
        attributes: [
            'status',
            [Sequelize.fn('COUNT', Sequelize.col('status')), 'count']
        ],
        group: ['status'],
        raw: true
    });
};

exports.getRevenueSMSServices = async (type) => {
    return await SMS.findAll({
        where: {
            type,
            "status": "delivered"
        },
        attributes: [
            
            [
                Sequelize.fn('SUM', Sequelize.col(P.ratePerSMS)),
                'total'
            ]
        ],
       
        raw: true
    });
};