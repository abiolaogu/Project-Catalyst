const { pool } = require("./tok9jaPlusConn");
const { Op } = require("sequelize");
const P = require("../../helpers/params")

const { call_agents, call_agents_assigned_durations, callAgentsCallHistory, call_agents_numbers, airtimeCredits, outboundCallHistory, call_agents_assigned_outbounds } = require("./tok9jaPlusModel");

exports.getNumbersNotToAssign = async (limit) => {
    // return await NumberPool.findAll({ attributes:['number'], where: { is_agent: 1 } });
    return (await pool.promise().execute(`SELECT dest FROM call_agents_assigned_durations ORDER BY id DESC LIMIT ${limit}`))[0];
}

exports.searchCallAgentSource = async (source) => {
    return (await pool.promise().execute(`SELECT id FROM call_agents_numbers WHERE msisdn = ?`, [source]))[0];
}

exports.getCallAgentWithMSISDNs = async () => {
    // return (await pool.promise().execute(`SELECT ca.uid AS agent_id,ca.daily_duration,can.msisdn FROM call_agents ca LEFT JOIN call_agents_numbers can ON ca.uid = can.agent_id AND can.is_active = 1 WHERE can.msisdn <> 'null'`))[0];
    return (await pool.promise().execute(`SELECT ca.uid AS agent_id,ca.daily_duration,can.msisdn FROM call_agents ca LEFT JOIN call_agents_numbers can ON ca.uid = can.agent_id AND can.is_active = 1 WHERE ca.is_active = 1 AND can.msisdn <> 'null'`))[0];
}

exports.listCallAgents = async () => {
    return (await pool.promise().execute(`SELECT uid,tid,email FROM call_agents WHERE is_active = 1`))[0];
}

exports.setCallAgentDuration = async (msisdn, dest, duration, time) => {
    try {
        // console.log(msisdn, '-----', dest, '------', duration, '------', time);
        return (await pool.promise().execute(`INSERT INTO call_agents_assigned_durations (msisdn,dest,duration,time) VALUES (?,?,?,?)`, [msisdn, dest, duration, time]))[0];
    } catch (error) {
        return null;
    }
}

exports.setDurationForOutbound = async (data) => {
    return await call_agents_assigned_outbounds.bulkCreate(data)
}

exports.getCallAgentWeeklyAssignedDetails = async (agentId, fromTime) => {
    return (await pool.promise().execute(`SELECT d.msisdn,d.dest,d.duration,DATE_FORMAT(d.time, "%Y-%m-%d") AS date FROM call_agents_numbers n LEFT JOIN call_agents_assigned_durations d ON n.msisdn = d.msisdn AND DATE_FORMAT(d.time, "%Y-%m-%d") >= ? WHERE n.agent_id = ? AND n.is_active = 1 ORDER BY date`, [fromTime, agentId]))[0];
}

exports.getCallAgentDailyCallDetails = async (agentId, todayDate) => {
    // return (await pool.promise().execute(`SELECT caad.duration,caad.msisdn,caad.dest,SUM(cach.duration) AS durations FROM call_agents_assigned_durations caad LEFT JOIN call_agents_call_history cach ON (caad.msisdn = cach.msisdn AND caad.dest = cach.dest AND DATE_FORMAT(caad.time, '%Y-%m-%d') = DATE_FORMAT(cach.start_time, '%Y-%m-%d')) WHERE DATE_FORMAT(caad.time, "%Y-%m-%d") = ?`, [todayDate]))[0];
    // return (await pool.promise().execute(`SELECT SUM(h.duration) AS durations, d.duration FROM call_agents_call_history h RIGHT JOIN call_agents_assigned_durations d ON (h.msisdn = d.msisdn AND h.dest = d.dest AND DATE_FORMAT(h.start_time, '%Y-%m-%d') = DATE_FORMAT(d.time, '%Y-%m-%d')) WHERE DATE_FORMAT(h.start_time, "%Y-%m-%d") = ? AND h.msisdn = ? AND h.dest = ?`, [dateNow, from, dest]))[0];
    return (await pool.promise().execute(`SELECT d.msisdn,d.dest,d.duration,DATE_FORMAT(d.time, "%Y-%m-%d") AS date,h.duration FROM call_agents_numbers n LEFT JOIN call_agents_assigned_durations d ON (n.msisdn = d.msisdn AND DATE_FORMAT(d.time, "%Y-%m-%d") = ?) LEFT JOIN (SELECT msisdn,dest,SUM(duration) AS durations,start_time FROM call_agents_call_history WHERE d.msisdn = msisdn AND d.dest = dest AND DATE_FORMAT(d.time, "%Y-%m-%d") = DATE_FORMAT(start_time, "%Y-%m-%d")) h ON (d.msisdn = h.msisdn AND d.dest = h.dest AND DATE_FORMAT(d.time, "%Y-%m-%d") = DATE_FORMAT(h.start_time, "%Y-%m-%d")) WHERE n.agent_id = ?`, [todayDate, agentId]))[0];
}

exports.createCallAgentCallHistory = async (msisdn, dest, startTime, callSID) => {
    return (await pool.promise().execute(`INSERT INTO call_agents_call_history (msisdn,dest,start_time,call_sid) VALUES (?,?,?,?)`, [msisdn, dest, startTime, callSID]))[0];
}

exports.getCallAgentOngoingCalls = async (dateNow) => {
    return (await pool.promise().execute(`SELECT h.id,h.msisdn,h.duration AS call_duration,h.start_time,h.call_sid,d.duration AS assigned_duration FROM call_agents_call_history h LEFT JOIN call_agents_assigned_durations d ON (h.msisdn = d.msisdn AND DATE_FORMAT(d.time, "%Y-%m-%d") = ?) WHERE DATE_FORMAT(h.start_time, "%Y-%m-%d") = ? AND h.call_status <> 'completed'`, [dateNow, dateNow]))[0];
}

exports.getCallAgentOngoingCalls2 = async (dateNow) => {
    return (await pool.promise().execute(`SELECT id,msisdn,dest,start_time,call_sid FROM call_agents_call_history WHERE DATE_FORMAT(start_time, "%Y-%m-%d") = ? AND call_status <> 'completed' AND call_status <> 'failed' AND call_status <> 'canceled'`, [dateNow]))[0];
}

exports.getCurrentCallHistory = async (from, dest, dateNow) => {
    return (await pool.promise().execute(`SELECT SUM(h.duration) AS durations, d.duration FROM call_agents_call_history h LEFT JOIN call_agents_assigned_durations d ON (h.msisdn = d.msisdn AND h.dest = d.dest AND DATE_FORMAT(h.start_time, '%Y-%m-%d') = DATE_FORMAT(d.time, '%Y-%m-%d')) WHERE DATE_FORMAT(h.start_time, "%Y-%m-%d") = ? AND h.msisdn = ? AND h.dest = ?`, [dateNow, from, dest]))[0];
}

exports.getCallAgentCallsWithoutDuration = async (dateNow) => {
    return (await pool.promise().execute(`SELECT id,call_sid FROM call_agents_call_history WHERE DATE_FORMAT(start_time, "%Y-%m-%d") = ? AND call_status <> 'completed' AND call_status <> 'failed' AND call_status <> 'canceled'`, [dateNow]))[0];
    // return await callAgentsCallHistory.findAll({ where: { call_status: { [Op.notIn]: ['completed', 'failed', 'canceled'] } }, order: [['id', 'DESC']], limit: 50 });
}

exports.setCallAgentCallHistoryDuration = async (id, status, duration) => {
    // console.log(id, '-----', status, '------', duration);
    return (await pool.promise().execute(`UPDATE call_agents_call_history SET duration=?, call_status=? WHERE id=?`, [duration, status, id]))[0];
    // return await callAgentsCallHistory.update({ duration, call_status: status }, { where: { id } }); 
}

exports.getCallAgentCallLogs = async (fromTime) => {
    return (await pool.promise().execute(`SELECT a.uid,a.name,n.msisdn,d.duration AS assigned_duration,d.time,h.duration AS call_duration,h.start_time FROM call_agents a LEFT JOIN call_agents_numbers n ON a.uid = n.agent_id LEFT JOIN call_agents_assigned_durations d ON n.msisdn = d.msisdn AND d.time > ? LEFT JOIN call_agents_call_history h ON d.msisdn = h.msisdn AND DATE_FORMAT(d.time, "%Y-%m-%d") = DATE_FORMAT(h.start_time, "%Y-%m-%d")`, [fromTime]))[0];
}

exports.createCallAgent = async (data) => {
    return await call_agents.create(data);
}

exports.addAgentNumbers = async (data) => {
    return await call_agents_numbers.bulkCreate(data);
}

exports.validateCallAgent = async (query) => {
    return await call_agents.findOne(query);
}

exports.updateCallAgent = async (where_query, update_query) => {
    return await call_agents.update(update_query, where_query);
}

exports.getCallDurations = async (fromDate) => {
    return (await pool.promise().execute(`SELECT * FROM call_agents_assigned_durations WHERE DATE_FORMAT(time, "%Y-%m-%d") >= ?`, [fromDate]))[0];
}

exports.getOutBoundCallDurations = async (start, stop, date) => {
    // return (await pool.promise().execute(`SELECT * FROM outbound_assigned_durations WHERE isRun = 0 and DATE_FORMAT(date, "%Y-%m-%d") = ? LIMIT 1`, [date]))[0];
    // return (await pool.promise().execute(`SELECT * FROM outbound_assigned_durations WHERE isRun = 0 and (DATE_FORMAT(time, '%Y-%m-%d %H:%i:%s') BETWEEN ? AND ? ) and date = ? `, [start, stop, date]))[0];
    console.log(start, stop, date)
    return (await pool.promise().execute(`
            SELECT * 
            FROM outbound_assigned_durations 
            WHERE isRun = 0
                AND DATE_FORMAT(time, '%Y-%m-%dT%H:%i:%s') BETWEEN ? AND ?
                AND date = ?
            `, [start, stop, date]))[0];


    // (DATE_FORMAT(timestamp, '%Y-%m-%d %H:%i:%s') BETWEEN '2023-01-01 00:00:00' AND '2023-01-31 23:59:59')
}

exports.getSpecOutboundDuration = async (from, to, date) => {

    return (await pool.promise().execute(`SELECT * FROM outbound_assigned_durations WHERE msisdn = ? and dest = ? and DATE_FORMAT(date, "%Y-%m-%d") = ? `, [to, from, date]))[0];
}

exports.getFailedOutbounds = async (date) => {
    return (await pool.promise().execute(`SELECT * from outbound_assigned_durations where date = ? and isRun = 0 LIMIT 10`, [date]))[0]
}

exports.getCallDurationsV2 = async (start, stop) => {
    return (await pool.promise().execute(`SELECT * FROM call_agents_assigned_durations WHERE ((DATE_FORMAT(time, "%Y-%m-%d") >= ? ) and (DATE_FORMAT(time, "%Y-%m-%d") <= ?) )`, [start, stop]))[0];
}

exports.getCallHistoryV2 = async (start, stop) => {
    return (await pool.promise().execute(`SELECT duration, start_time FROM call_agents_call_history WHERE ((DATE_FORMAT(start_time, "%Y-%m-%d") >= ? ) and (DATE_FORMAT(start_time, "%Y-%m-%d") <= ?))`, [start, stop]))[0];
    // return (await pool.promise().execute(`SELECT duration, start_time FROM call_agents_call_history WHERE DATE_FORMAT(start_time, "%Y-%m-%d") >= ?  `, [start]))[0];
    // 
}

exports.getCallHistorySpecMonthNew = async (msisdn, year_month) => {
    const query = `SELECT sum(duration) as history_sum FROM call_agents_call_history cach WHERE cach.msisdn = '${msisdn}' and DATE_FORMAT(cach.start_time, '%Y-%m') = '${year_month}' and call_status='completed' ;`
    return (await pool.promise().execute(query))[0]
}

exports.getcallDurationSpecMonthNew = async (msisdn, year_month) => {
    const query = `SELECT sum(duration) as duration_sum FROM call_agents_assigned_durations caad WHERE caad.msisdn = '${msisdn}' and DATE_FORMAT(caad.time, '%Y-%m') = '${year_month}';`
    return (await pool.promise().execute(query))[0]
}

exports.getCallDurationForDailyReminder = async (query) => {
    return await call_agents_assigned_durations.findAll(query)
}

exports.getCallAgents = async (query, attributes, include) => {
    return await call_agents.findAll({
        where: query,
        attributes: attributes,
        include: include,
    })
}

exports.getCallAgentHistory = async (where_query, attributes, include) => {
    return await callAgentsCallHistory.findAll({ where: where_query, attributes: attributes, include: include })
}

exports.getCallAgentNumbersForKeepAlive = async () => {
    // use the callAgent is active for this not  their numbers.
    return await call_agents.findAll(
        {
            where: { is_active: true },
            attributes: [P.uid],
            include: {
                model: call_agents_numbers,
                attributes: [P.msisdn],
                where: {
                    is_active: true,
                    excludeKeepAlive: false
                }
            }
        }
    )
    // return await call_agents_numbers.findAll({where:{is_active:true}, attributes:["msisdn"]})
}

exports.updateBankDetails = async (id, data) => {
    return await call_agents.update(data, { where: { tid: id } })
}

exports.uploadCallAgentCreditReport = async (data) => {
    return await airtimeCredits.bulkCreate(data)
}

exports.setCallRetryCountOutbound = async (from, to, count) => {

    return await call_agents_assigned_outbounds.update({ retryCount: count }, { where: { msisdn: from, dest: to } })

    // return (await pool.promise().execute(`UPDATE flash_call_history SET retry_count = ? WHERE from_number = ? AND to_number = ?`, [count, from, to]))[0];
}

exports.getCallForRetryOutbound = async (dateToday) => {
    return await call_agents_assigned_outbounds.findAll(
        {
            where: {
                date: dateToday,
                retryCount: { [Op.lt]: 3 },
                // call_status: { [Op.notIn]: ['ringing', 'ended', "answered", "completed"] }
            }
        }
    );
}

exports.getOngoingOutBoundCall = async () => {
    // change the statuses to use Op.notIn [ringing, failed, completed, canceled]
    return await outboundCallHistory.findAll(
        {
            where: {
                call_status: "answered"
            }
        }
    )

}

exports.logOutboundCallStart = async (data) => {
    // conosle.log("here")
    await outboundCallHistory.create(data)
}

exports.updateOutboundCall = async (update, where_q) => {
    return await outboundCallHistory.update(update, { where: where_q })
    // console.log("made update")
}

exports.updateSpecOutboundDuration = async (msisdn, dest) => {
    // console.log("updateSpecOutboundDuration", msisdn, dest)
    await call_agents_assigned_outbounds.update({ isRun: true }, { where: { "msisdn": msisdn, "dest": dest } })
}

exports.getAirtimesForDay = async (fromDate) => {
    return (await pool.promise().execute(`SELECT * FROM airtimeCredits WHERE DATE_FORMAT(createdAt, "%Y-%m-%d") >= ?`, [fromDate]))[0];
}

exports.resetOutboundRetry = async (to, from, date) => {
    await call_agents_assigned_outbounds.update({ retryCount: 0 }, { where: { dest: from, msisdn: to, date: date } })
}