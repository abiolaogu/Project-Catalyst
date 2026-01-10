const { pool, sequelize, templatePool } = require("../../helpers/conn");
const { accounts, apps, user_apps, contacts, bulk_sms_history, sms_history, registered_msisdns, admin, flash_call_history, smsUssdService, smsSenderIds, voice_otp, ussd_sessions, serviceErrors, subscriptions, templates, template_users, transactions, default_sms_rates, user_bucket } = require("./models");
const P = require("../../helpers/params");
const { APP_TYPES, DEFAULT_senderIds } = require("../../helpers/consts");
const { Op } = require('sequelize');



exports.isEmail = async (email) => {
    const user_id = await accounts.findOne({
        attributes: ["id"],
        where: {
            "email": email
        }
    })

    return user_id

    // return (await pool.promise().execute('SELECT id FROM accounts WHERE email = ?', [email]))[0];
}

exports.login = async (email) => {
    return await accounts.findOne({
        where: { "email": email }
    })

    // return (await pool.promise().execute('SELECT uid,is_verified,type,first_name,password FROM accounts WHERE email=?', [email]))[0];
}

exports.login_admin = async (email) => {
    return await admin.findOne({
        where: {
            email: email
        },
        raw: true
    })
}

exports.register = async (params) => {
    try {
        return (await accounts.create(
            params
        ))
    } catch (error) {
        console.log("error on register:::::::", error)
        return null
    }

}

exports.verify = async (email) => {
    return (await accounts.update({ "is_verified": true }, {
        where: {
            email: email
        }
    }))[0]

    // return (await pool.promise().execute(`UPDATE accounts SET is_verified = 1 WHERE uid = ?`, [uid]))[0];
}

exports.verifyPhone = async (id) => {
    return (await accounts.update({ "is_phone_verified": true }, {
        where: {
            "id": id
        }
    }))[0]

    // return (await pool.promise().execute(`UPDATE accounts SET is_phone_verified = 1 WHERE uid = ?`, [uid]))[0];
}

exports.updateAccount = async (where_query, update_params) => {
    // console.log("reached here ::: 9")
    // console.log(update_params, where_query)

    return (await accounts.update(update_params, {
        where: where_query
    }))[0]

    // return (await pool.promise().execute(`UPDATE accounts SET ${updateStatement} WHERE uid = ?`, parameterValues))[0];
}

exports.getProfile = async (uid, strCols) => {
    let cols = strCols ?? null;
    if (!cols) {
        cols = ['id', 'type', 'first_name', 'last_name', 'username', 'business', 'email', 'country_code', 'phone_number', 'test_secret_key', 'live_secret_key'];
    }
    return (await accounts.findOne({
        attributes: cols,
        where: {
            "id": uid
        },
        raw: true
    }))
    // return (await pool.promise().execute(`SELECT ${cols} FROM accounts WHERE uid = ?`, [uid]))[0];
}

exports.setBalanceThreshold = async (uid, new_threshold) => {
    return await accounts.update({ balance_threshold: new_threshold }, { where: { id: uid } })
}

exports.getProfileByKey = async (query) => {
    // console.log("before x:::")
    let x
    try {
        x = await accounts.findOne(query);
    } catch (error) {
        console.log("query error:::", error);
    }
    

    return x
}

exports.createApp = async (p) => {
    return (await user_apps.create(p))
    // return (await pool.promise().execute(`INSERT INTO user_apps (user_id,app_id,type,slug,name) VALUES (?,?,?,?,?)`, [p.uid, p.app_id, p.type, p.slug, p.name]))[0];
}

exports.updateApp = async (accountId, slug, webhook) => {
    return await user_apps.update({ "webhook": webhook }, { where: { slug: slug, accountId: accountId } })
}

exports.updateSpecApp = async (accountId, slug, update) => {
    return await user_apps.update(update, { where: { accountId, slug } })
}

exports.getUserApp = async (accountId, id) => {
    return await user_apps.findOne({
        where: {
            id: id,
            accountId: accountId,
        },
        attributes: [P.id, P.webhook]
    })
}
exports.getUserAppBySlug = async (accountId, slug) => {
    return await user_apps.findOne({
        where: {
            accountId: accountId,
            slug: slug
        },
        attributes: [P.id, P.webhook]
    })
}

exports.changePassword = async (email, password) => {
    return (await pool.promise().execute(`UPDATE accounts SET password = ? WHERE email = ?`, [password, email]))[0];
}

exports.changingPassword = async (uid, password) => {
    return (await accounts.update(
        password,
        {
            where: {
                id: uid
            },
        },
    ));
}

exports.getApps = async () => {
    // return (await pool.promise().execute(`SELECT uid,name,slug,description,icon FROM apps`))[0];
    return await apps.findAll({
        attributes: ["uid", "name", "slug", "description", "icon", "type"]
    })
}

exports.getMyApps = async (uid, ref_app) => {
    return (await user_apps.findAll({
        where: {
            accountId: uid,
            ref_app: ref_app
        }
    }))

    // return (await pool.promise().execute(`SELECT app_id,type,slug,name FROM user_apps WHERE user_id = ? AND slug = ?`, [uid, slug]))[0];
}

exports.getAccountApp = async (secret, appSlug) => {
    return (await pool.promise().execute(`SELECT u.id,u.sdp_sid,u.sdp_token,a.app_id,a.type,a.slug,a.name,a.webhook FROM accounts u LEFT JOIN user_apps a ON u.id = a.user_id WHERE u.live_secret_key = ? AND a.slug = ?`, [secret, appSlug]))[0];
}

exports.getMyApp = async (query) => {
    return await user_apps.findOne({
        where: query,
        attributes: ["type", "name", "slug", "limit"]
    })
}

exports.getRegisteredMSISDNs = async (uid) => {
    return await accounts.findOne({
        where: {
            "id": uid
        },
        include: {
            model: registered_msisdns,
            required: true,
            attributes: ["country_code", "phone"],
            // raw:true
        },
        attributes: ['id', 'country_code', 'phone_number', "bulk_sms_unit", "bulk_sms_trial_limit", "promotional_sms_trial_limit", "flash_call_trial_limit"]
    })

}

exports.getBulkSMSPrerequisites = async (secretKey) => {
    // change this
    return (await pool.promise().execute(`SELECT a.uid,a.country_code as cc,a.phone_number,a.bulk_sms_unit,m.country_code,m.phone FROM accounts a LEFT JOIN registered_msisdns m ON a.uid = m.uid WHERE a.test_secret_key = ? OR a.live_secret_key = ?`, [secretKey, secretKey]))[0];
}

exports.getRegisteredMSISDNs_flash_call = async (query) => {
    return (await registered_msisdns.findAll({
        where: query,
        attributes: ["country_code", "phone"]
    }))
}

exports.updateServiceBalance = async (uid, balance_update_query) => {
    return (await accounts.update(
        balance_update_query,
        {
            where: {
                id: uid
            },
        },
    ));
}

exports.getBulkSMSBalance = async (uid) => {
    return await accounts.findOne({
        where: {
            id: uid
        },
        attributes: ['bulk_sms_unit'],
    });
}

exports.addRegisteredMSISDNs = async (param) => {
    return await registered_msisdns.create(param)
}

exports.getInboundCallWebhook = async (acctSid) => {
    return (await pool.promise().execute(`SELECT a.webhook FROM accounts u LEFT JOIN user_apps a ON u.id = a.accountId WHERE u.sdp_sid = ? AND a.slug = ?`, [acctSid, APP_TYPES.INBOUND_CALL]))[0];
}

exports.createUSSDSession = async (p) => {
    const { code, uid, subscriber } = p;
    try {
        await pool.promise().query(`START TRANSACTION`);
        const q = await pool.promise().execute(`SELECT str_menu FROM ussd_menus WHERE code = ?`, [code]);
        const q2 = await pool.promise().execute(`INSERT INTO ussd_sessions (uid,code,subscriber) VALUES (?,?,?)`, [uid, code, subscriber]);

        if (q[0].length == 1 && q2[0].affectedRows == 1) {
            await pool.promise().query(`COMMIT`);
            return { error: null, result: q[0] };
        } else {
            throw new Error('Transaction not fulfilled');
        }
    } catch (e) {
        await pool.promise().query(`ROLLBACK`);
        return { error: e.message, result: null };
    }
}

exports.getApp = async (uid, strCols) => {
    let cols = strCols
    if (!strCols) {
        cols = ["id", P.uAID]
    }

    return (await apps.findOne({
        where: {
            uid: uid
        },
        attributes: cols
    }))
    // return (await pool.promise().execute(`SELECT uid,type,name,slug,create_mode,description,icon,features FROM apps WHERE slug = ?`, [slug]))[0];
}

exports.logSMSOtp = async (data) => {
    return await sms_history.create(data)
}

exports.getSMSOtp = async (where_query, cols, include) => {
    if (!cols) {
        cols = ["id", "msg"]
    }
    query = {
        where: where_query,
        order: [["id", "DESC"]],
        attributes: cols,
        limit: 1
    }
    if (include) {
        query.include = include
    }

    const x = await sms_history.findOne(query)
    return x
}

exports.verifySMSOtp = async (where_query) => {
    return await sms_history.update({ "is_verified": true }, { where: where_query })
}

exports.logSMSMT = async (data) => {
    return (await sms_history.create(data))
}

exports.logFlashCall = async (query) => {
    // console.log("inside flashcall query::")
    return await flash_call_history.create(query);
    // return (await pool.promise().execute(`INSERT INTO flash_call_history (uid,from_number,to_number,time) VALUES (?,?,?,?)`, [uid, from, to, new Date()]))[0];
}

// continue working on this for validating OTPs. Verify it.
exports.getFlashCall = async (uid, to) => {
    return await flash_call_history.findAll(
        {
            where: {
                accountId: uid,
                to_number: to
            },
            order: [["id", "DESC"]],
            attributes: ["from_number"],
            limit: 1,
        }
    )
    // return (await pool.promise().execute(`SELECT from_number FROM flash_call_history WHERE uid = ? AND to_number = ? ORDER BY id DESC LIMIT 1`, [uid, to]))[0];
}

exports.getCallForRetry = async () => {
    return (await pool.promise().execute(`SELECT from_number, to_number, retry_count FROM flash_call_history, (SELECT to_number AS receiver , max(id) AS row_id FROM flash_call_history GROUP BY receiver) recent WHERE id = recent.row_id AND is_verified = 0 AND retry_count < 3`))[0];
}

exports.updateFlashCall = async (from_number, to_number, status, dateToday) => {
    await flash_call_history.update({ status }, { where: { date: dateToday, from_number, to_number } });
}


exports.getFlashCallForCallBack = async (from_number, to_number, date) => {

    return await flash_call_history.findOne(
        {
            where: {
                "from_number": from_number,
                "to_number": to_number,
                date
            },
            attributes: ["from_number", "to_number", "retry_count", "islive", "accountId", "sid"],
            include: [
                {
                    model: user_apps,
                    attributes: [P.webhook],
                    required: false
                },

                {
                    model: accounts,
                    attributes: [P.live_secret_key, P.test_secret_key],
                    required: false
                }
            ]
        }
    )


}

exports.getSMSForCallBack = async (message_id) => {

    return await sms_history.findOne(
        {
            where: { rid: message_id },
            attributes: [P.ratePerSMS, "islive", P.accountId, P.sid, P.serviceId, P.type, P.uAID],
            include: [
                {
                    model: smsUssdService,
                    attributes: [P.contentDeliveryCallbackUrl, P.accountId, P.serviceId],
                    required: false
                },
                {
                    model: user_apps,
                    attributes: [P.webhook, P.accountId, P.slug],
                    where: {
                        slug: {
                            [Op.in]: ["sms", "bulk-sms"]
                        }
                    },
                    required: false
                },

                {
                    model: accounts,
                    attributes: [P.live_secret_key, P.test_secret_key],
                    required: false
                },


            ]
        }
    )


}

exports.getSMSForCallbackRaw = async (message_id) => {
    return (await pool.promise().execute(`SELECT sms_histories.ratePerSMS,sms_histories.islive,sms_histories.accountId,sms_histories.sid,sms_histories.serviceId,sms_histories.type,sms_histories.uAID, sms_histories.originBucketId, sms_histories.sms_type, services.contentDeliveryCallbackUrl,services.accountId AS serviceAccountId,services.serviceId AS serviceServiceId,user_apps.webhook,user_apps.accountId AS userAppAccountId,user_apps.slug,accounts.live_secret_key,accounts.test_secret_key
FROM sms_histories LEFT JOIN services ON sms_histories.serviceId = services.serviceId LEFT JOIN user_apps ON sms_histories.uAID = user_apps.id LEFT JOIN accounts ON sms_histories.accountId = accounts.id WHERE sms_histories.rid = ?  ORDER BY sms_histories.date DESC`, [message_id]))[0]
}

exports.getCallForRetry = async (dateToday) => {
    return await flash_call_history.findAll({ where: { date: dateToday, retry_count: { [Op.lt]: 3 }, status: { [Op.notIn]: ['ringing', 'ended', "canceled", "pending", "answered"] }, is_verified: false } });
}

// "LOOK through this  and understand it"

// exports.getCallForRetry = async () => {
//     const recent = await flash_call_history.findAll({
//         attributes: [
//             [sequelize.fn('max', sequelize.col('id')), 'row_id'],
//             'to_number'
//         ],
//         group: ['to_number']
//     });

//     const recentRowIds = recent.map(row => row.getDataValue('row_id'));

//     return await flash_call_history.findAll({
//         attributes: ['from_number', 'to_number', 'retry_count'],
//         where: {
//             id: {
//                 [Op.in]: recentRowIds
//             },
//             is_verified: 0,
//             retry_count: {
//                 [Op.lt]: 3
//             }
//         },
//         raw: true
//     });
// };

// exports.increaseRetryCount = async (from, to, count) => {

//     return await flash_call_history.update({ retry_count: count, "status":"pending"}, { where: { from_number: from, to_number: to } })

//     // return (await pool.promise().execute(`UPDATE flash_call_history SET retry_count = ? WHERE from_number = ? AND to_number = ?`, [count, from, to]))[0];
// }

exports.increaseRetryCount = async (from, to) => {
    return await flash_call_history.increment(P.retry_count, { by: 1, where: { from_number: from, to_number: to } })
}

exports.verifyFlashCall = async (uid, from, to) => {
    // return (await pool.promise().execute(`UPDATE flash_call_history SET is_verified = 1 WHERE uid = ? AND to_number = ?`, [uid, to]))[0];
    return await flash_call_history.update({ is_verified: true }, {
        where: {
            accountId: uid,
            from_number: from,
            to_number: to
        }
    })
}

exports.verifyVoiceOtpRecord = async (uid, phoneNumber, otp) => {
    return await voice_otp.findOne({
        where: {
            accountId: uid,
            phoneNumber,
            otp,
            status: 'answered'
        },
    });
};

exports.getVoiceOtpRecord = async (callSid, source, phoneNumber) => {
    return await voice_otp.findOne({
        where: {
            callSid,
            source,
            phoneNumber
        }
    });
};

exports.getCallSid = async (CallSid) => {
    return await voice_otp.findOne({
        where: { callSid: CallSid }
    });
};

exports.getVoiceOtpHistory = async (whereQuery, limit, offset) => {
    const query = `SELECT \`source\` as \`from\`, \`phoneNumber\` as \`to\`, \`date\`, \`deliveryTime\` as \`time\`, \`status\` FROM voice_otps WHERE ${whereQuery} ORDER BY \`date\` DESC, \`deliveryTime\` DESC LIMIT ? OFFSET ?`

    return (await pool.promise().query(query, [limit, offset]))[0]
}

exports.getVoiceOtpForCallBack = async (callSid, source, phoneNumber) => {
    return await voice_otp.findOne(
        {
            where: {
                "callSid": callSid,
                "source": source,
                "phoneNumber": phoneNumber
            },
            attributes: ["source", "phoneNumber", "status", "accountId", "callSid"],
            include: [
                {
                    model: user_apps,
                    attributes: [P.webhook],
                    required: false
                },
                {
                    model: accounts,
                    attributes: [P.live_secret_key, P.test_secret_key],
                    required: false
                }
            ]
        }
    )
}

exports.updateVoiceOtpStatus = async (callSid, status) => {
    return await voice_otp.update(
        { status }, 
        { 
            where: { 
                callSid 
            } 
        }
    );
}

exports.verifyVoiceOtp = async (accountId, phoneNumber, otp) => {
    return await voice_otp.update(
        { is_verified: true }, 
        {
            where: {
                accountId,
                phoneNumber,
                otp
            }
        }
    )
}

exports.getVoiceOtpRetries = async (dateToday) => {
    return await voice_otp.findAll({ 
        where: { 
            date: dateToday, 
            retry_count: { 
                [Op.lt]: 3 
            }, 
            status: { 
                [Op.notIn]: ['answered', 'completed', "canceled", "pending"] 
            }, 
            is_verified: false 
        } 
    });
}

exports.increaseVoiceOtpRetryCount = async (callSid) => {
    return await voice_otp.increment(
        P.retry_count, 
        { 
            by: 1, 
            where: { 
                callSid 
            } 
        }
    )
}

exports.updateCallStatus = async (CallSid, CallStatus) => {
    return await voice_otp.update({ status: CallStatus }, { where: { callSid: CallSid } })
};

exports.createVoiceOtpRecord = async (accountId, source, phoneNumber, otp, callSid, date, deliveryTime) => {
    return await voice_otp.create({
        accountId,
        source,
        phoneNumber,
        otp,
        callSid,
        date,
        deliveryTime
    });
};


exports.updateApps = async (appid, params) => {
    return (await apps.update(params, {
        where: {
            "uid": appid
        }
    }))[0]
}

exports.verify_contact_label = async (query) => {
    return await contacts.findOne({
        where: query,
        attributes: ["id", "numbers"]
    })
}

exports.getContacts = async (user_id) => {

    return (await contacts.findAll({
        where: {
            "accountId": user_id,
        },
        raw: true,
        attributes: ["numbers", "name", "uid"]
    }))
}

exports.upload_contacts = async (query, type, update_query) => {

    if (type == "create") {
        return (await contacts.create(query))
    } else {
        return await contacts.update(update_query, query)
    }
}

exports.delete_contacts = async (query) => {
    return await contacts.destroy(query)
}

exports.upload_bulk_sms = async (data) => {
    return (await bulk_sms_history.create(data))
}

exports.update_bulk_sms = async (id, update) => {
    return (await bulk_sms_history.update(update, {
        where: {
            id: id
        }
    }))[0]
}

exports.get_scheduled_messages = async () => {
    return (await bulk_sms_history.findAll({
        where: {
            to_be_scheduled: true,
            is_scheduled: false,
        }
    }))
}

exports.update_sms = async (where, update) => {
    return (await sms_history.update(update, {
        where: where
    }))[0]
}


exports.update_sms_status_sid = async( sid, status) =>{
    const query = `UPDATE sms_histories SET status = "${status}" WHERE sid = "${sid}"`
    return await pool.promise().query(query)
}

exports.update_sms_status_rid = async( rid, status) =>{
    const query = `UPDATE sms_histories SET status = "${status}" WHERE rid = "${rid}"`
    return await pool.promise().query(query)
}

exports.update_sms_status_rid_bulk = async( rids, status) =>{
    const query = `UPDATE sms_histories SET status = "${status}" WHERE rid in ${rids}`
    // console.log(query)
    return await pool.promise().query(query)
}


exports.bulk_write_sms = async (data) => {
    await sms_history.bulkCreate(data)
}

exports.bulk_sms_insights = async (accountId) => {
    return await accounts.findOne(
        {

            where: { "id": accountId },
            attributes: ["id"],
            // attributes:{

            //     include:[

            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='sent' THEN 1 ELSE 0 END"), "sent")],
            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='failed' THEN 1 ELSE 0 END"), "failed")],
            //         // [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='scheduled' THEN 1 ELSE 0 END"), "sent")],
            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='pending' THEN 1 ELSE 0 END"), "pending")],
            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='delivered' THEN 1 ELSE 0 END"), "delivered")],
            //     ]
            // },
            include: [
                {
                    model: bulk_sms_history,
                    // as:"insights",

                    // where:{accountId:accountId},
                    attributes: [
                        // sequelize.literal()
                        // [sequelize.fn("COUNT", sequelize.col("status")), "counts"],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'sent' THEN 1 ELSE 0 END`)), 'sentCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'delivered' THEN 1 ELSE 0 END`)), 'deliveredCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'pending' THEN 1 ELSE 0 END`)), 'pendingCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'failed' THEN 1 ELSE 0 END`)), 'failedCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END`)), 'scheduled'],

                    ]
                }
            ]
        }
    )
}

exports.userInsights = async (accountId) => {
    return await accounts.findOne(
        {

            where: { "id": accountId },
            attributes: ["id"],
            // attributes:{

            //     include:[

            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='sent' THEN 1 ELSE 0 END"), "sent")],
            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='failed' THEN 1 ELSE 0 END"), "failed")],
            //         // [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='scheduled' THEN 1 ELSE 0 END"), "sent")],
            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='pending' THEN 1 ELSE 0 END"), "pending")],
            //         [sequelize.fn("SUM", sequelize.literal("CASE WHEN bulk_sms_histories.status='delivered' THEN 1 ELSE 0 END"), "delivered")],
            //     ]
            // },
            include: [
                {
                    model: sms_history,
                    // as:"insights",

                    // where:{accountId:accountId},
                    attributes: [
                        // sequelize.literal()
                        // [sequelize.fn("COUNT", sequelize.col("status")), "counts"],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'sent' THEN 1 ELSE 0 END`)), 'sentCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'delivered' THEN 1 ELSE 0 END`)), 'deliveredCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'pending' THEN 1 ELSE 0 END`)), 'pendingCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'failed' THEN 1 ELSE 0 END`)), 'failedCount'],
                        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END`)), 'scheduled'],

                    ]
                }
            ]
        }
    )
}

// for admin
exports.getAdmin = async (query, attributes) => {
    if (!query) {
        return {}
    }

    return await admin.findOne({
        where: query,
        attributes: attributes,
        raw: true
    })
}

exports.createAdmin = async (query) => {
    return await admin.create(query);
}

exports.getAdmins = async (query, attributes) => {
    const response = await admin.findAll({
        where: query,
        attributes: attributes,
        raw: true
    })
    return response;
}

exports.account_counts = async (query) => {
    // const q = await accounts.findAll({raw:true})
    // const blacklist = q.filter(data =>{data.is_blacklist === true})
    // const d = {
    //    registered_users:{
    //     actual:q.length,
    //     today:q.filter(data=>{new Date(data.createdAt)>= new Date(start_Date)  && new Date(data.createdAt)>= new Date(end_date)}).length
    //    },
    //    blacklist:{
    //     actual:blacklist.length,
    //     today:blacklist.filter(data =>{new Date(data.createdAt)>= new Date(start_Date)  && new Date(data.createdAt)>= new Date(end_date)}).length
    //    }
    // }
    // return d
    return await accounts.count({
        where: query
    })
}

exports.get_users = async (attributes, count) => {
    const limit = 30
    const offset = count ? count * limit : 0
    const attr = attributes ? attributes : ["id", "first_name", "last_name", "email", "country_code", "phone_number", "business"]
    return await accounts.findAll({
        attributes: attr,
        limit: limit,
        offset: offset
    });
}

exports.get_flash_call_success_fail = async (where) => {
    const q = await flash_call_history.findAll({ where, raw: true, attributes: ["status"] });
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
    const q = await bulk_sms_history.findAll({ where: where });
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
    const q = await sms_history.findAll({ where: where });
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
    const q = await sms_history.findAll({ where: where });
    const success = q.filter(item => item.status === "success").length
    const fail = q.filter(item => item.status === "fail").length
    const total = q.length

    return {
        success: success,
        fail: fail,
        total: total
    }
}

exports.get_totals = async (where) => {
    return {
        sms_otp: await sms_history.count({ where: where }),
        // bulk: await bulk_sms_history.count({ where: where }),
        flash: await flash_call_history.count({ where: where }),
        sms: await sms_history.count({ where: where })
    }
}

exports.create_senderId = async (data) => {
    return await smsSenderIds.create(data)
}

exports.check_senderId = async (where_q) => {
    return await smsSenderIds.findOne(
        {
            where: where_q,
            attributes: ["id"],
            raw: true
        }
    )
}

exports.getSenderIdsWithSender = async (sender) => {
    return await smsSenderIds.findAll({
        where: {
            sender: sender
        }
    })
}

exports.usableSenderIds = async (where_q) => {
    const list = [...DEFAULT_senderIds]
    const user_senderIds = await smsSenderIds.findAll(
        {
            where: where_q,
            attributes: [P.sender_id, P.type],
            raw: true
        }
    )
    list.unshift(...user_senderIds)
    return list
}

exports.fetchSenderIds = async (where_q, attributes, include_) => {

    const query = {
        where: where_q,
        // attributes:attributes || ,
        // raw: true,
        order: [["status", "DESC"], ["approved", "ASC"]]
    }

    if (include_) query.include = include_;
    if (!attributes || attributes?.length == 0) {
        attributes = [P.sender_id, P.status, P.id, P.type]
    }
    query.attributes = attributes

    // console.log(query)
    return await smsSenderIds.findAll(query);
}


exports.getAllServicesFor1Day = async (accountId, date, page = 1, limit = 10) => {
    // Format date if provided, otherwise use today
    const targetDate = date ? new Date(date) : new Date();
    const formattedDate = targetDate.toISOString().split('T')[0];
    
    // Start and end of the target day
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);
    
    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    try {
        // 1. Get all services the user is subscribed to
        const userServices = await smsUssdService.findAll({
            where: { accountId },
            attributes: ['serviceId', 'serviceName', 'serviceType', 'serviceCode', 'operator'],
            raw: true,
            limit,
            offset
        });
        
        // Get total count for pagination
        const totalServices = await smsUssdService.count({
            where: { accountId }
        });
        
        // Extract service IDs
        const serviceIds = userServices.map(service => service.serviceId);
        
        // 2. Get SMS histories for the day
        const smsLogs = await sms_history.findAll({
            where: {
                accountId,
                date: formattedDate,
                serviceId: {
                    [Op.in]: serviceIds
                }
            },
            attributes: ['id', 'from', 'to', 'msg', 'status', 'date', 'time', 'serviceId'],
            raw: true
        });
        
        // 3. Get bulk SMS histories for the day with pagination
        const bulkSmsLogs = await bulk_sms_history.findAll({
            where: {
                accountId,
                createdAt: {
                    [Op.between]: [startOfDay, endOfDay]
                }
            },
            attributes: ['id', 'message', 'status', 'createdAt', 'from', 'type', 'to_be_scheduled', 'is_scheduled'],
            raw: true,
            limit,
            offset
        });
        
        // Get total count for bulk SMS
        const totalBulkSms = await bulk_sms_history.count({
            where: {
                accountId,
                createdAt: {
                    [Op.between]: [startOfDay, endOfDay]
                }
            }
        });
        
        // 4. Get subscriptions for the day
        const subscriptionLogs = await subscriptions.findAll({
            where: {
                createdAt: {
                    [Op.between]: [startOfDay, endOfDay]
                },
                productId: {
                    [Op.in]: serviceIds
                }
            },
            raw: true
        });
        
        // 5. Organize data by service
        const servicesData = userServices.map(service => {
            const serviceId = service.serviceId;
            
            return {
                service,
                sms: smsLogs.filter(log => log.serviceId === serviceId),
                subscriptions: subscriptionLogs.filter(sub => sub.productId === serviceId)
            };
        });
        
        // Return data with pagination info
        return {
            services: {
                data: servicesData,
                pagination: {
                    total: totalServices,
                    page,
                    limit,
                    pages: Math.ceil(totalServices / limit)
                }
            },
            bulkSms: {
                data: bulkSmsLogs,
                pagination: {
                    total: totalBulkSms,
                    page,
                    limit,
                    pages: Math.ceil(totalBulkSms / limit)
                }
            }
        };
        
    } catch (error) {
        console.error("Error in getAllServicesFor1Day:", error);
        return null;
    }
};



exports.validate_senderId_request = async (request_id, update) => {
    return await smsSenderIds.update(update, {
        where: {
            id: request_id
        }
    })
}

exports.getSpecificSenderId = async (senderId, type) => {
    return await smsSenderIds.findOne({ where: { sender: senderId, type: type, approved: true, mno_approved: true } })
}

exports.getAllServicesFor1Day = async (accountId, date, page = 1, limit = 10) => {
    // Format date if provided, otherwise use today
    const targetDate = date ? new Date(date) : new Date();
    const formattedDate = targetDate.toISOString().split('T')[0];
    
    // Start and end of the target day
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);
    
    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    try {
        // 1. Get all services the user is subscribed to
        const userServices = await smsUssdService.findAll({
            where: { accountId },
            attributes: ['serviceId', 'serviceName', 'serviceType', 'serviceCode', 'operator'],
            raw: true,
            limit,
            offset
        });
        
        // Get total count for pagination
        const totalServices = await smsUssdService.count({
            where: { accountId }
        });
        
        // Extract service IDs
        const serviceIds = userServices.map(service => service.serviceId);
        
        // 2. Get SMS histories for the day
        const smsLogs = await sms_history.findAll({
            where: {
                accountId,
                date: formattedDate,
                serviceId: {
                    [Op.in]: serviceIds
                }
            },
            attributes: ['id', 'from', 'to', 'msg', 'status', 'date', 'time', 'serviceId'],
            raw: true
        });
        
        // 3. Get bulk SMS histories for the day with pagination
        const bulkSmsLogs = await bulk_sms_history.findAll({
            where: {
                accountId,
                createdAt: {
                    [Op.between]: [startOfDay, endOfDay]
                }
            },
            attributes: ['id', 'message', 'status', 'createdAt', 'from', 'type', 'to_be_scheduled', 'is_scheduled'],
            raw: true,
            limit,
            offset
        });
        
        // Get total count for bulk SMS
        const totalBulkSms = await bulk_sms_history.count({
            where: {
                accountId,
                createdAt: {
                    [Op.between]: [startOfDay, endOfDay]
                }
            }
        });
        
        // 4. Get subscriptions for the day
        const subscriptionLogs = await subscriptions.findAll({
            where: {
                createdAt: {
                    [Op.between]: [startOfDay, endOfDay]
                },
                productId: {
                    [Op.in]: serviceIds
                }
            },
            raw: true
        });
        
        // 5. Organize data by service
        const servicesData = userServices.map(service => {
            const serviceId = service.serviceId;
            
            return {
                service,
                sms: smsLogs.filter(log => log.serviceId === serviceId),
                subscriptions: subscriptionLogs.filter(sub => sub.productId === serviceId)
            };
        });
        
        // Return data with pagination info
        return {
            services: {
                data: servicesData,
                pagination: {
                    total: totalServices,
                    page,
                    limit,
                    pages: Math.ceil(totalServices / limit)
                }
            },
            bulkSms: {
                data: bulkSmsLogs,
                pagination: {
                    total: totalBulkSms,
                    page,
                    limit,
                    pages: Math.ceil(totalBulkSms / limit)
                }
            }
        };
        
    } catch (error) {
        console.error("Error in getAllServicesFor1Day:", error);
        return null;
    }
};

exports.getService = async (accountId, serviceId) => {
    // console.log('::::::::::::::serviceSubscribe:::2::::::::::::', accountId, ':::', serviceId, '::::::::::::::serviceSubscribe::::2:::::::::::');
    return await smsUssdService.findOne({
        where: {
            accountId, serviceId
        },
        raw: true
    })
}

exports.getServiceWithID = async (serviceId) => {
    return await smsUssdService.findOne({
        where: {
            serviceId
        },
        raw: true
    })
}

exports.getServiceWithCode = async (serviceCode) => {
    return await smsUssdService.findOne({
        where: {
            serviceCode
        },
        raw: true
    })
}

exports.logServiceErrors = async (accountId, msisdn, serviceId, productId, errorMessage, network) => {
    await serviceErrors.create({
        accountId,
        msisdn,
        serviceId,
        productId,
        errorMessage,
        network
    })
}

exports.getSMSHistory = async (whereQuery, limit, offset) => {

    const query = `SELECT \`from\`, \`to\`, \`date\`, \`time\`, \`status\` FROM sms_histories  WHERE ${whereQuery} ORDER BY \`date\` DESC, \`time\` DESC LIMIT ? OFFSET ?`

    return (await pool.promise().query(query, [limit, offset]))[0]
}

exports.getSMSOTPHistory = async (whereQuery, limit, offset) => {

    const query = `SELECT \`from\`, \`to\`, \`date\`, \`time\`, \`msg\`, \`status\` FROM sms_histories  WHERE ${whereQuery} ORDER BY \`date\` DESC, \`time\` DESC LIMIT ? OFFSET ?`

    return (await pool.promise().query(query, [limit, offset]))[0]
}

exports.getFlashCallHistory = async (whereQuery, limit, offset) => {
    const query = `SELECT \`to_number\` as \`to\`, \`date\`, \`time\`, \`status\` FROM flash_call_histories  WHERE ${whereQuery} ORDER BY \`date\` DESC, \`time\` DESC LIMIT ? OFFSET ?`

    return (await pool.promise().query(query, [limit, offset]))[0]
    // return await flash_call_history.findAll({ where: whereQuery, attributes: ["to_number", "is_verified", "time", "status"], limit: limit, offset: offset, order: [["time", "DESC"]] })
}


exports.getServiceAndAccount = async (serviceId) => {
    return await smsUssdService.findOne(
        {
            where: { serviceId },
            include: {
                model: accounts,
                attributes: [P.live_secret_key]
            }
        }
    )
}

exports.createServiceQuery = async (data) => {

    return await smsUssdService.create(data)
}

exports.updateService = async( whereData, updateData) => {
    return await smsUssdService.update(updateData, { where: whereData })
}

exports.fetchUserServices = async (uid, serviceType = null) => {
    return await smsUssdService.findAll({ where: { accountId: uid, serviceType } })
}

exports.fetchUserService = async (uid) => {
    return await smsUssdService.findAll({ where: { accountId: uid } })
}

exports.deleteService = async (where_query) => {
    return await smsUssdService.destroy({ where: where_query });
}

exports.deductUserBalanceLive = async (uid, param, amount, bucket_id) => {
    // return await accounts.decrement(P.balance, { by: amount, where: { id: uid } });

    console.log ("insidde query::::::",uid, param, amount, bucket_id)

    return user_bucket.decrement(param, { by: amount, where: { id: bucket_id, accountId: uid } });
}

exports.topUpUserBalanceLive = async (param, bucketId, uid, amount) => {
    // return await accounts.increment(P.balance, { by: amount, where: { id: uid } });
    return user_bucket.increment(param, { by: amount, where: { accountId: uid, id:bucketId} });
}

exports.add_user_bucket = async (uid, promotional_sms_rate, transactional_sms_rate, call_rates, amount) => {
    // return user_bucket.update({promotional_sms_rate, transactional_sms_rate}, {where:{accountId: uid}})

    return await user_bucket.create({ promotional_sms_rate, transactional_sms_rate, call_rates, accountId: uid, balance: amount })
}

exports.deductUserBalanceTest = async (uid, slug, amount) => {
    return await user_apps.decrement(P.limit, { by: amount ? amount : 1, where: { accountId: uid, slug: slug } });
}

exports.topUpUserBalanceTest = async (uid, slug) => {
    return await user_apps.increment(P.limit, { by: 1, where: { accountId: uid, slug: slug } });
}

exports.bulkUploadSMS = async (data_list) => {
    return await sms_history.bulkCreate(data_list);
}

exports.getUssdSession = async (subscriber, code) => {
    return ussd_sessions.findOne({
        where: {
            subscriber,
            code,
            isActive: true
        }, order: [["createdAt", "DESC"]],
        limit: 1
    },)
}

exports.getUssdSessionRaw = async (subscriber, code) => {
    return (await pool.promise().execute(`SELECT subscriber, sessionId FROM ussd_sessions WHERE subscriber = ? AND code = ?  AND isActive = 1 ORDER BY createdAt DESC LIMIT 1`, [subscriber, code]))[0]

}

exports.closePreviousSessions = async (subscriber, code, sessionId) => {

    return ussd_sessions.update({ isActive: false }, {
        where: {
            subscriber,
            code,
            sessionId: {
                [Op.ne]: sessionId
            }
        }
    })
    // return (await pool.promise().execute())
}

exports.createUsssdSession = async (subscriber, code, sessionId) => {
    console.log("entered inside here::::")
    return await ussd_sessions.create({ subscriber, code, sessionId })
}

exports.logSubscription = async (data) => {
    return await subscriptions.create(data)
}

exports.insertSubscription = async (network, productId, payload) => {
    const query = `
      INSERT INTO service_subscriptions (network, productId, payload, createdAt, updatedAt) 
      VALUES (?, ?, ?, ?, ?)
    `;
  
    return (await pool.promise().execute(query, [
      network,
      productId,
      JSON.stringify(payload),  // ✅ safely stringify JSON
      new Date(),
      new Date()
    ]))[0];
  };

exports.checkIfDomainIsTaken = async (domain) => {
    return await template_users.findAll({
        where: {
            domain: domain
        },
        attributes: ['accountId', 'domain'],
    })
}

exports.listTemplates = async () => {
    return await templates.findAll({
        raw: true
    })
}

exports.createReseller = async (data) => {
    return await template_users.create(data);
}

exports.updateTemplate = async (user_id, template_id, update_d) => {
    return await template_users.update(update_d, { where: { accountId: user_id, templateId: template_id } })
}

exports.getAccountIdbyDomain = async (domain) => {
    return (await templatePool.promise().execute(`SELECT accountId from template_users WHERE domain=? `, [domain]))[0]
    // return await template_users.findOne({where:{domain}, include:{model:accounts, attributes:[P.test_secret_key, P.live_secret_key]}})
}

exports.getTemplateInfo = async (accountId, domain) => {
    return (await templatePool.promise().execute(`SELECT templateId, resellerName, title, supportMail, physicalAddress, supportPhoneNumber, primaryColor, secondaryColor, introText, aboutUs, copy, instagramLink, facebookLink, twitterLink, account.test_secret_key, account.live_secret_key from template_users LEFT JOIN brivas.accounts as account on account.id = template_users.accountId where accountId=? ${domain ? 'AND template_users.domain=?' : ''}`, domain ? [accountId, domain] : [accountId]))[0]
    // return await template_users.findOne({where:{domain}, include:{model:accounts, attributes:[P.test_secret_key, P.live_secret_key]}})
}

exports.isServiceEnabled = async (uid, slug) => {
    const service_ = await user_apps.findOne({
        where: {
            accountId: uid,
            slug: slug
        }
    })

    return service_ ? service_?.isEnabled : false

    // return (await pool.promise().execute(`SELECT slug, name FROM user_apps WHERE user_id = ? AND slug = ?`, [uid, slug]))[0];
}

exports.uploadTransaction = async (data) => {
    return await transactions.create(data)
}

exports.updateTransaction = async (trxId, status) => {
    return await transactions.update({ status }, { where: { trxId } })
}

exports.fetchTransactions = async (accountId, limit, offset) => {
    return await transactions.findAll({ where: { accountId }, limit, offset, order: [["createdAt", "DESC"]] })
}

exports.countTransactionsForPages = async (accountId) => {
    return await transactions.count({ where: { accountId } });
}

exports.transactionsByDateRange = async (userId, startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Set end date to end of day
    end.setHours(23, 59, 59, 999);

    return await transactions.findAll({
        where: {
            accountId: userId,
            createdAt: {
                [Op.between]: [start, end]
            }
        },
        order: [["createdAt", "DESC"]],
        raw: true
    });
};

exports.getSubscriptions = async (serviceId, start, stop, limit, skip) => {
    let query = `SELECT  * from service_subscriptions WHERE productId = "${serviceId}" AND createdAt > "${start}"`
    if (stop) {
        query = query + ` AND createdAt < "${stop}"`
    }

    query = query + ` LIMIT ${limit} OFFSET ${skip}`

    return (await pool.promise().query(query))[0]
}

exports.countSubscriptions = async (serviceId, start, stop) => {
    let query = `SELECT  COUNT(*) as totalCount from service_subscriptions WHERE productId = "${serviceId}" AND createdAt > "${start}"`
    if (stop) {
        query = query + ` AND createdAt < "${stop}"`
    }

    // query = query + ` LIMIT ${limit} OFFSET ${skip}`

    return (await pool.promise().query(query))[0]
}

exports.rowCountForService = async (table, where) => {
    let query = `SELECT COUNT(*) as count from ${table} `

    query += where

    return (await pool.promise().query(query))[0]
}

exports.get_SelfHostedSMS_History = async (accountId, serviceType, offset, startDate, stopDate,) => {
    let query = `SELECT sms_histories.id, sms_histories.accountId,sms_histories.to, sms_histories.msg, services.serviceName, services.serviceCode, services.operator, services.serviceType, DATE_FORMAT(STR_TO_DATE(CONCAT(sms_histories.date, 'T', sms_histories.time), '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %h:%i %p') as date FROM sms_histories  LEFT JOIN services ON services.serviceId = sms_histories.serviceId WHERE sms_histories.accountId = "${accountId}" AND sms_histories.type = "${APP_TYPES.SMS_CONTENT}" AND services.serviceType = "${serviceType}"  ORDER BY sms_histories.date DESC LIMIT 50 OFFSET ${offset}`
    // let query = `SELECT sms_histories.id, sms_histories.accountId,sms_histories.to, sms_histories.msg, services.serviceName, services.serviceCode, services.operator, services.serviceType, CONCAT(sms_histories.date, 'T', sms_histories.time) as date FROM sms_histories  LEFT JOIN services ON services.serviceId = sms_histories.serviceId WHERE sms_histories.accountId = "${accountId}" AND sms_histories.type = "${APP_TYPES.SMS_CONTENT}" AND services.serviceType = "${serviceType}"  ORDER BY sms_histories.date DESC LIMIT 50 OFFSET ${offset}`
    if (stopDate || startDate) {
        // query = `SELECT sms_histories.id, sms_histories.accountId,sms_histories.to, sms_histories.msg, services.serviceName, services.serviceCode, services.operator, services.serviceType, CONCAT(sms_histories.date, 'T', sms_histories.time) as date FROM sms_histories  LEFT JOIN services ON services.serviceId = sms_histories.serviceId WHERE sms_histories.accountId = "${accountId}" AND sms_histories.type = "${APP_TYPES.SMS_CONTENT}" AND services.serviceType = "${serviceType}"  AND ( DATE_FORMAT(sms_histories.date,'%Y-%m-%d') > "${startDate}" AND DATE_FORMAT(sms_histories.date,'%Y-%m-%d') < "${stopDate}" ) ORDER BY sms_histories.date DESC LIMIT 20 OFFSET ${offset}`    
        query = `SELECT sms_histories.id, sms_histories.accountId,sms_histories.to, sms_histories.msg, services.serviceName, services.serviceCode, services.operator, services.serviceType, DATE_FORMAT(STR_TO_DATE(CONCAT(sms_histories.date, ' ', sms_histories.time), '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %h:%i %p') as date FROM sms_histories  LEFT JOIN services ON services.serviceId = sms_histories.serviceId WHERE sms_histories.accountId = "${accountId}" AND sms_histories.type = "${APP_TYPES.SMS_CONTENT}" AND services.serviceType = "${serviceType}"  AND ( DATE_FORMAT(sms_histories.date,'%Y-%m-%d') > "${startDate}" AND DATE_FORMAT(sms_histories.date,'%Y-%m-%d') < "${stopDate}" ) ORDER BY sms_histories.date DESC LIMIT 20 OFFSET ${offset}`
    }

    // console.log("query:::",query)

    return (await pool.promise().query(query))[0]
}

exports.fetch_sms_rates = async (amount) => {
    return await default_sms_rates.findAll(
        {
            where: {
                lower_bound: {
                    [Op.lte]: amount
                },
                [Op.or]: [
                    { upper_bound: { [Op.gt]: amount } },
                    { upper_bound: null }
                ]
            },
            raw: true
        }
    )
}

exports.getUserSmsRates = async (accountId) => {
    return await user_bucket.findAll({ where: { accountId, isActive: true } })
}

exports.getUSerSingleRate = async (accountId) => {
    return await user_bucket.findOne({ where: { accountId, isActive: true } })
}
