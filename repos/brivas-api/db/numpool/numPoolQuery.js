const { CLIENT_KEEP_ALIVE_RETRIAL_COUNT } = require("../../helpers/consts");
const { NumberPool } = require("../base/models");
const pool = require("./numPoolConn");
const { Op } = require("sequelize")

exports.getNumFromPool = async () => {
    await pool.promise().query(`START TRANSACTION`);
    const q = await pool.promise().execute(`SELECT id, number FROM number_pool WHERE is_reserved = 1 ORDER BY last_time_used LIMIT 20`); //select 20 oldest used numbers 
    const selected = q[0][Math.floor(Math.random() * 20)]; //randomly select 1 number from the 20
    const q2 = await pool.promise().execute(`UPDATE number_pool SET last_time_used = ? WHERE number = ?`, [new Date().toISOString(), selected.number]);
    if (q[0].length > 0 && q2[0].affectedRows == 1) {
        await pool.promise().query(`COMMIT`);
        return { error: null, result: selected };
    } else {
        await pool.promise().query(`ROLLBACK`);
        return { error: 'An error occured', result: null };
    }
}

exports.getNumbersToKeepAlive = async (limit, queryString) => {
    try {
        // const q = await pool.promise().execute(`SELECT number FROM number_pool WHERE (is_assigned = 1) AND (DATE(last_time_used) <> CURDATE() OR keep_alive_retrial_count < 3 OR last_time_used = NULL) LIMIT 5`);
        // const q = await pool.promise().execute(`SELECT number, keep_alive_retrial_count FROM number_pool WHERE (is_assigned = 1 AND is_reserved = 0) AND (keep_alive_retrial_count < ${CLIENT_KEEP_ALIVE_RETRIAL_COUNT} OR DATE(last_time_used) <> DATE(NOW())) ORDER BY last_time_used LIMIT 5`);
        // const sqlStr = `SELECT number, keep_alive_retrial_count FROM number_pool WHERE (is_assigned = 1) AND (keep_alive_retrial_count < ${CLIENT_KEEP_ALIVE_RETRIAL_COUNT} OR DATE(last_time_used) <> DATE(NOW())) ORDER BY last_time_used LIMIT 4`;
        const sqlStr = `SELECT number, keep_alive_retrial_count FROM number_pool WHERE (${queryString}) AND (is_tok9ja_plus = 1) AND (keep_alive_retrial_count < ${CLIENT_KEEP_ALIVE_RETRIAL_COUNT} OR DATE(last_time_used) <> DATE(NOW())) ORDER BY last_time_used LIMIT ${limit} `;
        // const sqlStr = `SELECT number, keep_alive_retrial_count, networkCount FROM number_pool WHERE networkCount < 2  and last_network_called != ${network} and is_assigned = 1 AND (keep_alive_retrial_count < ? OR DATE(last_time_used) <> DATE(NOW())) ORDER BY last_time_used LIMIT ? `;
        // const sqlStr = `SELECT number, keep_alive_retrial_count, networkCount FROM number_pool WHERE networkCount < 2  and last_network_called != "${network}" ` //and is_assigned = 1 AND (keep_alive_retrial_count < ? OR DATE(last_time_used) <> DATE(NOW())) ORDER BY last_time_used LIMIT ? `;
        const q = await pool.promise().execute(sqlStr);
        return { error: null, result: q[0] };
    } catch (e) {
        return { error: e.message, result: null };
    }
}

exports.incKeepAliveCount = async (client, time) => {
    try {
        // const q = await pool.promise().execute(`UPDATE number_pool SET keep_alive_retrial_count = IF(DATE(last_time_used) <> DATE(NOW()), 1, keep_alive_retrial_count + 1), did_ring_today = IF(DATE(last_time_used) <> DATE(NOW()), 0, did_ring_today), last_time_used = ? WHERE number = ?`, [time, client]);
        const q = await pool.promise().execute(`UPDATE number_pool SET keep_alive_retrial_count = IF(DATE(last_time_used) <> DATE(NOW()), 1, keep_alive_retrial_count + 1), last_time_used = ? WHERE number = ?`, [time, client]);
        return { error: null, result: q[0] };
    } catch (e) {
        return { error: e.message, result: null };
    }
}

exports.getKeepAliveRetry = async (number, keep_alive_retrial_count) => {
    return (await pool.promise().execute(`SELECT * FROM number_pool WHERE number = ? and keep_alive_retrial_count < ?`, [number, keep_alive_retrial_count]))[0];
    // return await NumberPool.findOne({ where: where })
}

exports.updateRing = async (update, client) => {

    await NumberPool.update(update, { where: { number: client } })
}

exports.getAllAgentNumbers = async () => {
    return await NumberPool.findAll({ attributes: ['number'], where: { is_agent: 1 } });
    // return (await pool.promise().execute(`SELECT number FROM number_pool WHERE is_agent = 1`))[0];
    // return (await pool.promise().execute(`SELECT agent_id,msisdn FROM call_agents_numbers`))[0];
}

exports.getAllAgentNumbersV2 = async (limit) => {
    return await NumberPool.findAll({ attributes: ['number'], where: { is_agent: true, is_tok9ja_plus: true, is_assigned: false }, order: [["last_time_used", "ASC"]], raw: true, limit: limit });
    // return await NumberPool.findAll({ attributes:['number'], where: {last_time_used:null, is_agent:1} , raw:true, limit:limit});

}

exports.updateLastTimeUsed = async (update, numbers) => {
    // console.log(newdate)
    return await NumberPool.update(update, { where: { number: { [Op.in]: numbers } } })
}

exports.bulkUpdateIsMTNIsAirtel = async () => {
    await NumberPool.update({ isMTN: false, isAIRTEL: false, isMTNRingToday: false, isAIRTELRingToday: false, keep_alive_retrial_count: 0 }, { where: {} })
}

// exports.temp = async () => {
//     // return (await pool.promise().execute(`SELECT * FROM number_pool WHERE is_tok9ja_plus = 1 AND is_assigned = 1`))[0];
//     return (await pool.promise().execute(`SELECT * FROM users WHERE sip_pwd <> 'null'`))[0];
// }
exports.temp = async () => {
    return (await pool.promise().execute(`SELECT number FROM number_pool WHERE id > 76780 LIMIT 9000`))[0];
    // return (await pool.promise().execute(`SELECT number FROM number_pool WHERE CHAR_LENGTH(number) = 10 AND is_reserved = 0 AND is_assigned = 0 AND number REGEXP '^${prefix}' LIMIT 1`))[0];
    // return (await pool.promise().execute(`SELECT number FROM number_pool WHERE number >= '093721000' AND number <= '093721999'`))[0];
}

exports.temp2 = async (number) => {
    return (await pool.promise().execute(`UPDATE number_pool SET number = ? WHERE number = ? AND CHAR_LENGTH(number) = 9`, [`02${number}`, number]))[0];
}

