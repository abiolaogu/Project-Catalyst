const cron = require('node-cron');
const fetch = require('node-fetch');
const chance = require('chance').Chance();
const fs = require("fs");
const PDFDocument = require("pdfkit-table");
const https = require('https');
const json_converter = require("json-2-csv")

const { getCallAgentWithMSISDNs, setCallAgentDuration, getCallAgentOngoingCalls,
    updateCallAgentCallEndTime, getCallAgentCallTimes, setCallAgentCallHistoryDuration,
    getNumbersNotToAssign, getCallAgentCallLogs, getCallAgentWeeklyAssignedDetails,
    getCallDurations, getCallAgentCallsWithoutDuration, getCallAgentOngoingCalls2, getCurrentCallHistory,
    listCallAgents, getCallAgentDailyCallDetails, getCallAgentHistory,
    getCallAgentNumbersForKeepAlive, getCallDurationForDailyReminder, getCallDurationsV2, getCallHistoryV2,
    uploadCallAgentCreditReport,
    setCallRetryCountOutbound,
    getCallForRetryOutbound,
    logOutboundCallStart,
    getOutBoundCallDurations,
    getOngoingOutBoundCall,
    getOutboundHistory,
    updateOutboundCall,
    getSpecOutboundDuration,
    getAirtimesForDay,
    getFailedOutbounds,
    resetOutboundRetry,
    // getCallHistoryRawForSpecMonth,
    getCallHistorySpecMonthNew,
    getcallDurationSpecMonthNew
} = require('../db/tok9ja/tok9jaPlusQuery');

const { getNumbersToKeepAlive, getAllAgentNumbers, getAllAgentNumbersV2, updateLastTimeUsed, bulkUpdateIsMTNIsAirtel, getKeepAliveRetry } = require('../db/numpool/numPoolQuery');
const { FLASH_CALL_ACCT_SID, FLASH_CALL_ACCT_TOKEN, FLASH_CALL_APP_ID, CALL_AGENT_NETWORK_CHARGE_PER_MINUTE, SMS_MT_USE_CASES_UID, CALL_STATUS, CALLBACKS, CLIENT_KEEP_ALIVE_RETRIAL_COUNT } = require('./consts');
const { get_scheduled_messages, update_bulk_sms, getProfile, fetchSenderIds, bulk_write_sms, getBulkHistory, setCallRetryCount, getCallForRetry } = require("../db/base/query")
const { getDateTime, sendMessage, sendEmail, is9Mobile, isAirtel, isGLO, isMTN, sms_cred, genReference, formatContact, formatContactReverse, isTOK9JA } = require('./utils');
const moment = require("moment");
const { Op } = require('sequelize');
const { sendTelegramDoc } = require('./telegrambot');
const { createCallAgent, addAgentNumbers, getCallAgents, setDurationForOutbound } = require("../db/tok9ja/tok9jaPlusQuery")
const { call_agents_numbers, call_agents_assigned_durations, callAgentsCallHistory } = require("../db/tok9ja/tok9jaPlusModel");
const { retryFlashCall } = require('../controllers/flashCallController');

// const keepAlive = async () => {
//     try {
//         // console.log('===========================================keepAlive==========================================');

//         // const numbers = ['2347065803265']
//         let dests = {
//             "mtn": [],
//             "airtel": []
//         }

//         const numbers = await getCallAgentNumbersForKeepAlive()
//         numbers.forEach(number => {
//             dests[getNetwork(number.msisdn).toLowerCase()].push(number.msisdn)
//         })

//         // console.log(d)

//         const q = await getNumbersToKeepAlive(numbers.length);
//         // console.log("q::", q)
//         // let mtn_count = 0
//         // let airtel_count = 0
//         // const networks = ["mtn", "airtel"]
//         let network = "airtel"

//         let counts = {
//             mtn: 4,
//             airtel: 8
//         }

//         if (q?.result?.length > 0) {
//             const clients = q?.result?.map(i => {
//                 if (counts[network] < 1) {
//                     switch (network) {
//                         case "mtn":
//                             network = "airtel"
//                             counts[network] = 8
//                             break;

//                         case "airtel":
//                             network = "mtn"
//                             counts[network] = 4
//                             break;
//                     }
//                 }
//                 // // console.log(network, counts[network])
//                 counts[network] = counts[network] - 1
//                 // console.log(`----------${i.number}-----------${i.keep_alive_retrial_count}----------`);
//                 // return { client: i.number, network: i.keep_alive_retrial_count < 4 || i.keep_alive_retrial_count == CLIENT_KEEP_ALIVE_RETRIAL_COUNT ? 'mtn' : 'airtel' };
//                 // return { client: i.number, network: 'mtn' };
//                 // console.log("logs::",{ client: i.number, network: network })
//                 return { client: i.number, network: network };
//             });
//             // console.log(clients)
//             // const clients = [{ client: "02093710721", network: network }]
//             // console.log(clients)

//             // console.log('clients', clients);
//             // get call agent numbers

//             // const dests = {
//             //     // mtn: ['2349131536409', '2349131428511', '2349131650528', '2349131378257'],
//             //     // mtn: ['2349131536409', '2349131378257'],

//             //     // mtn:['2347065803265', '2348132793444'],
//             //     // airtel: ['2349122921254', "2348021569922", "2349073840857"],

//             //     // mtn:["2347065803265"],
//             //     // airtel:['2349122921254']
//             // };

//             const index = {
//                 mtn: 0,
//                 airtel: 0,
//             };

//             for (let i = 0; i < clients.length; i++) {
//                 try {
//                     const x = index[clients[i].network];
//                     console.log('x', x);
//                     const dest = dests[clients[i].network][x];
//                     console.log('dest', dest);
//                     if (dest) {
//                         const body = {
//                             From: clients[i].client,
//                             To: `sip:${dest}@102.223.255.3:5060`,
//                             Url: `https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/visual-designer/services/apps/${FLASH_CALL_APP_ID}/controller`,
//                             StatusCallbackEvent: 'initiated,ringing,answered,completed,busy,canceled,failed,no-answer',
//                             StatusCallbackMethod: 'POST',
//                             StatusCallback: 'https://api.brivas.io/keep-alive/callback',
//                             // StatusCallback: 'http://102.217.214.2:9000/flash-call/callback',
//                         };
//                         // console.log('body :::', body);
//                         fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json`, {
//                             method: 'POST',
//                             headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//                             body: new URLSearchParams(body),
//                         }).then(r => {
//                             // console.log('status :::', r);
//                             return r.json()
//                         }).then(data => {
//                             console.log("here, right here::", data)
//                         })
//                             .catch(err => {
//                                 // console.log('helpers :::', 'cronJobs :::', 'keepAlrive :::', 'ERROR 3 :::', err.message);
//                             });
//                         index[clients[i].network]++;
//                     }
//                 } catch (err) {
//                     console.log("keepalive::error:: ", err.message)
//                     // console.log('helpers :::', 'cronJobs :::', 'keepAlive :::', 'ERROR 2 :::', err.message);
//                 }

//                 // console.log('index', index);
//             }
//             console.log("//////////////////////////////////////")
//         }

//         return;
//     } catch (err) {
//         console.log('helpers :::', 'cronJobs :::', 'keepAlive :::', 'ERROR :::', err.message);
//         return err;
//     }
// }

// const busyApi = async () => {
//     try {
//         // console.log('busyApi', new Date().toLocaleTimeString());

//         // +447000000000
//         //     999999999
//         // const u = chance.unique(chance.natural, 1, { min: 1, max: 999999999 });
//         // const u2 = chance.unique(chance.natural, 2, { min: 1, max: 999999999 });
//         // const u3 = chance.unique(chance.natural, 2, { min: 1, max: 999999999 });

//         const u = chance.unique(chance.natural, 30, { min: 1, max: 999999999 });
//         const u2 = chance.unique(chance.natural, 35, { min: 1, max: 999999999 });
//         const u3 = chance.unique(chance.natural, 35, { min: 1, max: 999999999 });

//         let src = [];
//         for (let i = 0; i < u.length; i++) {
//             src.push(447000000000 + u[i]);
//         }
//         for (let i = 0; i < u2.length; i++) {
//             src.push(212000000000 + u2[i]);
//         }
//         for (let i = 0; i < u3.length; i++) {
//             src.push(261000000000 + u3[i]);
//         }

//         src = src.map(value => ({ value, sort: Math.random() })).sort((a, b) => a.sort - b.sort).map(({ value }) => value);
//         // console.log('src', src);

//         const { rows, fields } = await mnpGrab(src.length - 1);
//         // console.log('rows', rows);
//         // rows.push({ mnp_prefix: '23440', src_prefix_out: '8165661377' });
//         rows.push({ mnp_prefix: '23440', src_prefix_out: '7065803265' });

//         let index = 0;
//         rows.forEach(dest => {
//             try {
//                 const body = {
//                     From: src[index],
//                     To: `sip:${dest.mnp_prefix}${dest.src_prefix_out}@23.236.96.194:5060`,
//                     Url: `https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/visual-designer/services/apps/APa41bb66960044df88d481f7c70da0df6/controller`,
//                     StatusCallbackEvent: 'initiated,ringing,answered,completed,busy,canceled,failed,no-answer',
//                     StatusCallbackMethod: 'POST',
//                     StatusCallback: 'https://api.brivas.io/busy/api/test/callback',
//                 };
//                 // console.log('body :::', body);
//                 fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json`, {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//                     body: new URLSearchParams(body),
//                 })
//                 // .then(r => r.json())
//                 // .then(j => console.log('JSON :::', j));
//                 index++;
//             } catch (err) {

//             }
//         });
//     } catch (err) {
//         console.log('helpers :::', 'cronJobs :::', 'busy api :::', 'ERROR :::', err);
//     }
// };

const keepAliveV2 = async () => {
    // console.log("starting")
    try {
        const agents = await getCallAgentNumbersForKeepAlive()
        // console.log("agents length",agents.length);
        // let allNumberCount = 0
        const keys = {
            mtn: { "isMTN": true },
            airtel: { "isAIRTEL": true }
        }
        const networks = ["mtn", "airtel"]
        let allAgentNumbers = {
            // "mtn":['2349131536409','2349131378257'],
            // "airtel":["2349122921254"]
            "airtel": [],
            "mtn": []
        }

        // const initial_count = allAgentNumbers.length
        let network_counts = {
            "mtn": 0,
            "airtel": 0
        }

        // uncomment this in production
        agents.forEach(agent => {
            agent.call_agents_numbers.forEach(number => {
                const network = getNetwork(number.msisdn).toLowerCase()

                allAgentNumbers[network].push(formatContact(number.msisdn))

                network_counts[network] += 1
            })

            // allNumberCount = index
        })

        networks.forEach(async (network) => {
            const queryString = `is${network.toUpperCase()} = 0 and is${network.toUpperCase()}RingToday = 0`

            const q = await getNumbersToKeepAlive(allAgentNumbers[network].length, queryString);
            // console.log(`[[[[[[[[[[[${network}]]]]]]]]]]]`)
            // console.log(q)
            if (q?.result?.length > 0) {
                const tk_numbers = q?.result?.map((i, index_) => {

                    setTimeout(async () => {
                        const call = await doCall(i.number, allAgentNumbers[network][index_], CALLBACKS.FLASH_.url, CALLBACKS.FLASH_.app_id)

                        // console.log("call response", call)

                        retryKeepAliveCall(i.number, allAgentNumbers[network][index_], CLIENT_KEEP_ALIVE_RETRIAL_COUNT)

                    }, 10000)

                    return i.number
                });


                const update = { "last_time_used": new Date().toISOString(), ...keys[network] }

                await updateLastTimeUsed(update, tk_numbers)

            }

        })



    } catch (error) {

    }
}

const bulkUpdateNumpoolIsRing = async () => {
    await bulkUpdateIsMTNIsAirtel()
}

const fillWithRandom = (max, total, len = 62) => {
    let arr = new Array(len);
    let sum = 0;
    do {
        for (let i = 0; i < len; i++) {
            arr[i] = Math.random();
        }
        sum = arr.reduce((acc, val) => acc + val, 0);
        const scale = (total - len) / sum;
        arr = arr.map(val => Math.min(max, Math.round(val * scale) + 1));
        sum = arr.reduce((acc, val) => acc + val, 0);
    } while (sum - total);
    return arr;
};

const createCallAgentSchedule = async () => {
    try {
        // console.log('cronJobs', ':::', 'createCallAgentSchedule');

        const agentNos = await getAllAgentNumbers(); //list of agent's numbers to be tested every week
        const agentNoLen = agentNos.length;
        const totalNoOfAgents = 50; //expected total number of agents
        const totalNoOfNumbersPerAgentPerDay = parseInt((agentNoLen / totalNoOfAgents) / 7);

        // const durationOfCallPerAgentPerDay = 120 * 60; //180mins = 10,800sec

        // const avgDurationOfCall = durationOfCallPerAgentPerDay / totalNoOfNumbersPerAgentPerDay; //in seconds
        const highestDurationPerCall = 7 * 60; //7mins
        // console.log('avgDurationOfCall', avgDurationOfCall);

        const q = await getCallAgentWithMSISDNs();
        // console.log('q', q);
        let agents
        try{
            agents = Object.groupBy(q, ({ agent_id }) => agent_id);
        }catch(error){
            agents = groupBy(q, ({agent_id})=> agent_id)
        }
        
        // console.log('agents', agents);

        const daysIndex = [2, 3, 4, 5, 6, 7, 8]; //this is the real run to run on saturday
        // const daysIndex = [1, 2, 3, 4, 5, 6, 7]; //[1, 2, 3, 4]; // [0, 1, 2, 3, 4, 5, 6] //day indexes
        // const daysIndex = [4, 5, 6, 7]; //[1, 2, 3, 4]; // [0, 1, 2, 3, 4, 5, 6] //day indexes
        // const daysIndex = [2, 3, 4, 5, 6, 7]; //[1, 2, 3, 4]; // [0, 1, 2, 3, 4, 5, 6] //day indexes --- this is dumy generation for 4 days.. to be used in case of mishaps

        for (let dayIndex = 0; dayIndex < daysIndex.length; dayIndex++) { //7 days of the week. create call duration for each day.
            const dt = new Date(new Date().setDate(new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).getDate() + daysIndex[dayIndex]));
            dt.setHours(0, 0, 0, 0);
            console.log(dt);

            const entries = Object.entries(agents);
            // console.log('entries', entries);
            for (let agentIndex = 0; agentIndex < entries.length; agentIndex++) { //loop through the agents
                const [agent_id, msisdns] = entries[agentIndex];


                // if (['666438', '666448', '666458', '666468', '666478'].includes(agent_id)) { //do for specific agent(s)
                const durationOfCallPerAgentPerDay = msisdns[0].daily_duration * 60;
                // console.log(durationOfCallPerAgentPerDay, ':::', durationOfCallPerAgentPerDay);
                const noOfSouceNosPerAgent = msisdns.length; //this should be gotten from the DB. Assuming 10 though, 5 MTN and 5 AIRTEL

                if (noOfSouceNosPerAgent > 0) { //the agent must have source number(s)
                    const noPerAgentPerWeek = totalNoOfNumbersPerAgentPerDay * 7;
                    const noToExclude = await getNumbersNotToAssign(agentNoLen - noPerAgentPerWeek); //get for a week
                    const noToExcludeArray = noToExclude.map(i => i.dest);
                    const noToExcludeSet = new Set(noToExcludeArray);
                    const noToInclude = [];
                    agentNos.forEach(el => {
                        if (!noToExcludeSet.has(el.number))
                            noToInclude.push({ number: el.number, sort: Math.floor(Math.random() * (6 - 1) + 1) }); //random between 1 and 6. 6 excluded
                    });
                    // console.log("//////////////////////////////////////////////////")
                    // console.log(agent_id, dt.toISOString());
                    // console.log("####################################################")


                    const noToShuffle = noToInclude.slice(0, noPerAgentPerWeek * 2); //get twice the number to shuffle
                    const shuffledNo = noToShuffle.sort((a, b) => a.sort - b.sort);

                    const dailyDurations = fillWithRandom(highestDurationPerCall, durationOfCallPerAgentPerDay, totalNoOfNumbersPerAgentPerDay);
                    // console.log('dailyDurations', dailyDurations);
                    // let dd = 0;
                    // dailyDurations.forEach(el => {
                    //     dd += el;
                    // });
                    // console.log('-------sum-------', dd);

                    const avgNoOfNumberPerAgentSimPerDay = parseInt(totalNoOfNumbersPerAgentPerDay / noOfSouceNosPerAgent);
                    const randNoOfCallsPerSimPerDay = fillWithRandom(avgNoOfNumberPerAgentSimPerDay + 3, totalNoOfNumbersPerAgentPerDay, noOfSouceNosPerAgent);

                    // console.log('msisdns', msisdns);

                    // const dailyCallList = [];
                    let index = 0;
                    for (let i = 0; i < noOfSouceNosPerAgent; i++) {
                        // console.log('sliced', dailyDurations.slice(index, index + msisdns[i].callsPerDay));
                        // index += msisdns[i].callsPerDay;
                        for (let j = 0; j < randNoOfCallsPerSimPerDay[i]; j++) {
                            // dailyCallList.push({ src: msisdns[i].msisdn, dest: shuffledNo[index].number, duration: dailyDurations[index], date: dt.toISOString() });
                            await setCallAgentDuration(msisdns[i].msisdn, shuffledNo[index].number, dailyDurations[index], dt.toISOString());
                            index++;
                        }
                    }
                    // console.log('index', index);

                    // console.log('dailyCallList', dailyCallList);
                    // console.log('dailyCallList', dailyCallList.length);
                }
                // }
            }
            console.log("createCallAgentSchedule :::: done ")
        }
    } catch (error) {
        console.log('cronJobs', ':::', 'createCallAgentSchedule', 'error', error);
    }
}

function groupBy(array, keyFn) {
    return array.reduce((result, item) => {
      const key = keyFn(item); // Get the key based on the function provided (e.g., `item.agent_id`)
      
      // If the key doesn't exist in `result`, create an empty array for this key
      if (!result[key]) {
        result[key] = [];
      }
  
      // Push the current item into the array for this key
      result[key].push(item);
      
      return result;
    }, {}); // Initialize `result` as an empty object
}

//  the next 6 functions are for outbound calls.
const doCall = async (from, to, callback_uri, app_id) => {
    // console.log("doCall:::")

    try {
        // https://<accountSid>:<authToken>@cloud.paicbd.com/restcomm/2012-04-24/Accounts/<accountSid>/Calls
        const body = {

            From: from,
            To: `sip:${to}@102.223.255.3:5060`,
            // To:`sip:${to}@sdp.tok9ja.com`,
            // Url: `https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/visual-designer/services/apps/${FLASH_CALL_APP_ID}/controller`,
            // Url: `http://${process.env.AGENT_CALL_SID}:${process.env.AGENT_CALL_TOKEN}@${process.env.SDP_DOMAIN}/visual-designer/services/apps/APc1f690f37a334b299de649ce36d22240/controller`,
            Url: `http://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/visual-designer/services/apps/${app_id}/controller`, //this one is used to make the calls answered
            StatusCallbackEvent: 'initiated,ringing,answered,completed,busy,canceled,failed,no-answer',
            StatusCallbackMethod: 'POST',
            // StatusCallback: 'https://todo-api-4vjn.onrender.com/api/brivas/TestCallback',
            StatusCallback: callback_uri,

        }
        const main_url = process.env.NODE_ENV != "development" ? `https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json` : `http://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json`
        const resp = await fetch(
            main_url,
            {
                method: "POST",
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams(body),
            }
        )
        // ).then(r=>{
        //     // console.log("status response:::  ",r.status)
        //     return r.json()
        // }).then((data) =>{
        //     // console.log("data:::: ", data)
        // })
        // .catch(error=>{
        //     // console.log("st")
        //     // console.log("error:::", error)
        // })

        // console.log("here here here::",await resp.text())

        const json_resp = await resp.json()
        // console.log("///////////////////////////////")
        // console.log(json_resp)
        return json_resp

        // move this to outside the function

    } catch (err) {
        // console.log("error when making call:::: ", err)

        return err.message
    }

}

const retryOutBoundCall = () => {


    let count = 0;

    const promise = async (arr) => {
        return new Promise(async (resolve, reject) => {
            arr.forEach(async log => {
                try {
                    console.log("inside arr", [log.msisdn, log.dest, log.retryCount])
                    const resp = await doCall(log.dest, formatContact(log.msisdn), CALLBACKS.OUTBOUND_.url, CALLBACKS.OUTBOUND_.app_id);
                    // console.log('Flash call', resp.status);
                    // if (resp.status == 200) {

                    await setCallRetryCountOutbound(log.msisdn, log.dest, log.retryCount + 1);
                    // }
                    // console.log('RESP :::', resp.status);
                } catch (err) { }
            });
            resolve();
        });
    }

    const retry = async () => {
        const q = await getCallForRetryOutbound(new Date().toISOString().split('T')[0]);
        const perPromise = 10;
        let tasks = [];
        let loop = 0;
        for (let i = 0; i < q.length; i += perPromise) {
            const arr = q.slice(i, i + perPromise);
            tasks.push(promise(arr));
            loop++;
        }
        await Promise.allSettled(tasks);
        count++;
    };

    const interval = setInterval(() => {
        retry();
        if (count >= 2) { clearInterval(interval) }
    }, 15000);
};

// this retries calls for the keepalive service
// differs from the previous  retries because this gets for only one record. 
// chigozie has to understnad this all the retrys
const retryKeepAliveCall = (number, dest, retryCount) => {
    let count = 0;

    const promise = async (rec) => {
        return new Promise(async (resolve, reject) => {
            // arr.forEach(async log => {
            try {
                await doCall(rec.number, formatContact(dest), CALLBACKS.KEEPALIVE_.url, CALLBACKS.FLASH_.app_id);
            } catch (err) { }
            // });
            resolve();
        });
    }

    const retry = async () => {
        const query = {
            keep_alive_retrial_count: { [Op.lt]: CLIENT_KEEP_ALIVE_RETRIAL_COUNT },
            number: number
        }
        const q = await getKeepAliveRetry(number, CLIENT_KEEP_ALIVE_RETRIAL_COUNT);
        // console.log("kp:::", q)
        // const perPromise = 10;
        let tasks = [];
        // let loop = 0;
        if (q) {
            // for (let i = 0; i < q.length; i += perPromise) {
            //     console.log(q[i])
            //     const arr = q.slice(i, i + perPromise);
            //     tasks.push(promise(arr));
            //     loop++;
            // }
            tasks.push(promise(q[0]))
            await Promise.allSettled(tasks);
            count++;
        }
    };

    const interval = setInterval(() => {
        retry();
        if (count >= CLIENT_KEEP_ALIVE_RETRIAL_COUNT) { clearInterval(interval) }
    }, 15000);
}

const makeCallToAgent = async (from, to) => {
    const resp = await doCall(from, formatContact(to), CALLBACKS.OUTBOUND_.url, CALLBACKS.OUTBOUND_.app_id)

    const data = {
        call_sid: resp.sid,
        msisdn: from,
        dest: to,
        start_time: getDateTime(),
        date: new Date().toISOString().split('T')[0],
        // call_status:"answered" //remove this later on
    }
    await logOutboundCallStart(data)
    retryOutBoundCall()
}

const generateOutboundSchedule = async () => {
    // const agentNos = await getAllAgentNumbersV2(); //list of agent's numbers to be tested every week
    // // console.log(agentNos)
    // const agentNoLen = agentNos.length;    
    const callAgents = await getCallAgents({
        // "is_active": true 
        uid: { [Op.in]: ["567895", "648759", "878867", "844487", "900234", "888990"] }
    }, ["uid", "tid"], {
        model: call_agents_numbers,
        where: { is_active: true },
        attributes: ["msisdn"]
    });


    const min_duration = 120; // 2 minutes
    const max_duration = 600; // 10 minutes
    const now = new Date().toISOString()



    // for (let i = 2; i < 9; i++) {
    const all_numbers = [];
    for (const agent of callAgents) {

        let minutes = 120

        // if (['844487'].includes(agent.uid)) {
        const minutesIncrease = 10
        for (const numbers of agent.call_agents_numbers) {
            minutes += minutesIncrease

            const timesToCall = generateCallTime(2, 4); //to get the number of times to call specifc number
            const user_durations = Array.from({ length: timesToCall }, () => generateCallTime(min_duration, max_duration)); //generates an array of durations based off timesToCall
            const numbersToCall = await getAllAgentNumbersV2(timesToCall); //gets tok9ja numbers to use to call agent numbers
            const day_to_run = new Date(new Date(new Date().setMinutes(minutes)).toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).toISOString()
            const nums = [];
            numbersToCall.forEach((val, index) => {
                all_numbers.push({
                    dest: val.number,
                    msisdn: numbers.msisdn,
                    // agent_id: agent.uid,
                    duration: user_durations[index],
                    date: day_to_run.split("T")[0],
                    time: day_to_run

                    // date: new Date(new Date().setDate(now.getDate() + i)).toISOString().split("T")[0],
                    // time: new Date(new Date(new Date().setDate(now.getDate() + i)).setMinutes(minutes)).toISOString()

                    // time: new Date(new Date().setMinutes(minutes)).toISOString().split("T")[1].split(".")[0]
                    // time: new Date().toISOString().split("T")[1].split(".")[0]

                    // time:new Date().toISOString(),
                });
                nums.push(val.number)
            });
            await updateLastTimeUsed(new Date().toISOString(), nums)
        }
        // }
    }
    await setDurationForOutbound(all_numbers)
    console.log(`Done day ${now}`)
    // console.log(`Done day ${i}`)
    // }


    // console.log(all_numbers);
    // return all_numbers;
};

const startOutBoundCalls = async () => {
    const today = new Date()

    // original start
    // const start = today.toISOString()
    const stop = new Date(new Date().setMinutes(today.getMinutes() + 10)).toISOString()

    // adjustedStaart    
    // const start = new Date(new Date().setMinutes(today.getMinutes() - 70)).toISOString()
    // const stop = new Date(new Date().setMinutes(today.getMinutes() - 60)).toISOString()

    // console.log(start, stop)
    const durations = await getOutBoundCallDurations(start, stop, today.toISOString().split("T")[0])
    // console.log(durations)
    durations.forEach(async (duration) => {
        await makeCallToAgent(duration.dest, duration.msisdn)
    })
}

const generateCallTime = (min, max) => {
    const random = Math.random()

    return Math.round((max - min) * random) + min
}

const checkOngoingOuboundAgentCall = async () => {
    // console.log('----------', 'cronJobs', ':::', 'checkOngoingAgentCall', '-------------');  
    // const fromTime = new Date(new Date().setDate(new Date().getDate() - 1)).toISOString();
    const todayDate = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).toISOString().split("T")[0]
    // console.log("Ongoing Outbound",todayDate)
    const q = await getOngoingOutBoundCall();
    // console.log(q)
    // console.log(q)
    //  Todo map every number in durations with when they were made.

    // console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'q', ':::', q.length);
    for (let i = 0; i < q.length; i++) {
        const call = q[i];

        // if (call.msisdn == '07077155903' && call.dest == '02013724777') { //for testing        
        // const q2 = await getCurrentCallHistory(call.msisdn, call.dest, todayDate);

        const q2 = await getSpecOutboundDuration(call.msisdn, formatContactReverse(call.dest), todayDate)
        // console.log("q2:;;",q2)

        if (q2.length > 0) { // console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'getCurrentCallHistory', ':::', q2.length);
            const ongoingDuration = new Date() - new Date(call.start_time);
            // const durationDone = q2[0].durations * 1000; //converted to milli
            const assignedDuration = q2[0].duration * 1000; //converted to milli
            // const totalDuratinDone = ongoingDuration + durationDone;
            // if (call.msisdn == '07077155903' && call.dest == '02013724826') { //for testing 
            //     console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'call', ':::', call);
            //     console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'q', ':::', q2);
            //     console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'done', ':::', totalDuratinDone / 1000);
            // }
            console.log("ongoing:::", ongoingDuration, "assigned:::", assignedDuration)

            const avgCheckInterval = (checkAgentCallInterval * 1000) / 2; //in milli
            if ((ongoingDuration + avgCheckInterval) >= assignedDuration) {

                await updateOutboundCall({ duration: ongoingDuration, call_status: CALL_STATUS.COMPLETED }, { call_sid: call.call_sid })
                // We use completed because the call is already answered
                fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${call.call_sid}.json`, {
                    method: 'POST',
                    headers: {
                        // 'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
                        'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: new URLSearchParams({ Status: 'completed' }),
                }).then(async r => {
                    // const j = await r.json();
                    // await updateOutboundCall({ call_status: CALL_STATUS.COMPLETED, duration: ongoingDuration }, { call_sid: call.call_sid })
                    // console.log(await r.text())
                    console.log('cronJobs', ':::', 'checkOngoingOutbound', 'status', r.status);

                }).catch(e => console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'Outbound', e.message));
            }
        }
        // }
    }
}

const generateFailedOutboundCalls = async () => {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).toISOString().split("T")[0]
    const failed_ = await getFailedOutbounds(now)

    failed_.forEach(async call => {
        console.log(call?.msisdn, call?.dest, now)
        console.log("///////////////////////////////////////////")
        await resetOutboundRetry(call?.msisdn, call?.dest, now)

        await makeCallToAgent(call?.msisdn, formatContact(call?.dest))
    });
}

const checkAgentCallInterval = 5;

const checkOngoingAgentCall = async () => {
    // console.log('----------', 'cronJobs', ':::', 'checkOngoingAgentCall', '-------------');  
    // const fromTime = new Date(new Date().setDate(new Date().getDate() - 1)).toISOString();
    const todayDate = getDateTime({ dOnly: true });
    const q = await getCallAgentOngoingCalls2(todayDate);

    //  Todo map every number in durations with when they were made.

    // console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'q', ':::', q.length);
    for (let i = 0; i < q.length; i++) {
        const call = q[i];
        // console.log('call', call);
        // if (call.msisdn == '07077155903' && call.dest == '02013724777') { //for testing        
        const q2 = await getCurrentCallHistory(call.msisdn, call.dest, todayDate);
        // console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'getCurrentCallHistory', ':::', q2.length);
        const ongoingDuration = new Date() - new Date(call.start_time);
        const durationDone = q2[0].durations * 1000; //converted to milli
        const assignedDuration = q2[0].duration * 1000; //converted to milli
        const totalDuratinDone = ongoingDuration + durationDone;
        // if (call.msisdn == '07077155903' && call.dest == '02013724826') { //for testing 
        //     console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'call', ':::', call);
        //     console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'q', ':::', q2);
        //     console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'done', ':::', totalDuratinDone / 1000);
        // }
        const avgCheckInterval = (checkAgentCallInterval * 1000) / 2; //in milli
        if ((totalDuratinDone + avgCheckInterval) >= assignedDuration) {
            // We suggest sending two requests, one with 'canceled' and one with 'completed'. Just in case the call is answered while the 'canceled' request is being sent.
            // fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${call.call_sid}.json`, {
            fetch(`https://${process.env.AGENT_CALL_SID}:${process.env.AGENT_CALL_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${process.env.AGENT_CALL_SID}/Calls/${call.call_sid}.json`, {
                method: 'POST',
                headers: {
                    // 'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
                    'Authorization': `Basic ${Buffer.from(`${process.env.AGENT_CALL_SID}:${process.env.AGENT_CALL_TOKEN}`).toString('base64')}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({ Status: 'canceled' }),
            }).then(r => {
                // const j = await r.json();
                // console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'status', r.status);
                // return r;
            })
                // .then(j => {
                //     // const j = await r.json();
                //     console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'j', j);
                // })
                .catch(e => console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'catch', e.message));
            // fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${call.call_sid}.json`, {
            fetch(`https://${process.env.AGENT_CALL_SID}:${process.env.AGENT_CALL_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${process.env.AGENT_CALL_SID}/Calls/${call.call_sid}.json`, {
                method: 'POST',
                headers: {
                    // 'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
                    'Authorization': `Basic ${Buffer.from(`${process.env.AGENT_CALL_SID}:${process.env.AGENT_CALL_TOKEN}`).toString('base64')}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({ Status: 'completed' }),
            }).then(async r => {
                // const j = await r.json();
                // console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'status 2', r.status);
            }).catch(e => console.log('cronJobs', ':::', 'checkOngoingAgentCall', 'catch', e.message));
        }
        // }
    }
}

const setCallAgentCallDuration = async () => {
    try {
        const todayDate = getDateTime({ dOnly: true });
        const q = await getCallAgentCallsWithoutDuration(todayDate);
        // console.log('setCallAgentCallDuration', 'duraions', q.length);
        q?.forEach(el => {
            fetch(`https://${process.env.AGENT_CALL_SID}:${process.env.AGENT_CALL_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${process.env.AGENT_CALL_SID}/Calls.json/${el.call_sid}`, {
            }).then(async r => {
                // console.log('status', r.status);
                if (r.status != 200) return;
                const j = await r.json();
                // console.log(el.id, ':::', j.status);
                const q2 = await setCallAgentCallHistoryDuration(el.id, j.status, j?.duration ?? 0);
                // console.log('setCallAgentCallDuration', 'q2', q2);
            }).catch(e => console.log('cronJobs', ':::', 'setCallAgentCallDuration', 'catch', e.message));
        });
    } catch (error) { }
}

const sendCallAgentWeeklyAssignedDuration = async () => {
    console.log("working::::");
    try {
        // const chat_id = '6046311680'
        // sendTelegramMsg(chat_id, url);
        const fromTime = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
        // fromTime.setHours(0, 0, 0, 0);
        // console.log('fromTime', fromTime);

        const q = await listCallAgents();
        // console.log('QQQ2', q);
        for (let i = 0; i < q.length; i++) {
            try {
                const agent = q[i];
                if (agent.tid != '') {
                    // if (['887648'].includes(agent.uid)) {
                    const q2 = await getCallAgentWeeklyAssignedDetails(agent.uid, fromTime);
                    // console.log('--------', q2, '--------');

                    const schedule_dir = "./schedule";
                    if (!fs.existsSync(schedule_dir)) fs.mkdirSync(schedule_dir);
                    const file_path = `${schedule_dir}/${agent.uid}.pdf`

                    const tbRows = [];
                    let sn = 0;
                    q2.forEach(data => {
                        sn++;
                        tbRows.push([sn, data.msisdn, data.dest, parseInt(data.duration / 60), data.duration, data.date]);
                    });
                    // console.log('tbRows', tbRows);

                    const doc = new PDFDocument(); // Create the PDFDocument instance
                    const table = {
                        title: "Weekly call schedule",
                        headers: ['S/N', "Number", "Destination", "Duration(min)", 'Duration(sec)', "Date"],
                        rows: tbRows,
                    };
                    const options = {}
                    const fileStream = fs.createWriteStream(file_path)

                    doc.pipe(fileStream);
                    doc.table(table, options);
                    doc.end();

                    fileStream.on("finish", async () => {
                        await sendTelegramDoc(agent.tid, file_path, "Weekly Call Schedule", "Weekly schedule.pdf");
                        console.log('finished');
                    }).on("error", (err) => {
                        console.log("error occured during write stream")
                    });
                    // }
                }
            } catch (error) { }
        }
    } catch (error) {
        console.log(':::', 'ERROR', ':::', error.message, ':::');
    }
    console.log("done working::::");
}

function calculate_margin_of_error(required_duration, completed_duration, error, count) {
    const margin = Math.floor(error * count)
    const high = required_duration + margin
    const low = required_duration - margin


    let return_difference = required_duration - completed_duration
    if (return_difference > 0) {
        if (required_duration > 10)
            if (return_difference < 5 || (high > completed_duration && completed_duration > low) || return_difference < 0) {
                return_difference = 0
            }
    } else {
        return_difference = 0
    }
    return return_difference

}

const sendCallAgentDailyReminder = async () => {

    const today = new Date().getUTCDate()
    console.log("from daily reminder", today)

    const today_moment = moment().date(today)
    const start_ = today_moment.format("YYYY-MM-DDT00:00:00")
    const stop_ = today_moment.format("YYYY-MM-DDT23:59:00")


    const callAgents = await getCallAgents({ is_active: true }, ["uid", "tid"],
        {
            model: call_agents_numbers,
            attributes: ["msisdn"]
        }
    )

    callAgents.map(async (callagent) => {
        const table_data = []
        const agent_numbers = callagent.toJSON().call_agents_numbers.map((numbers) => {
            return numbers.msisdn
        })


        if (agent_numbers.length > 0) {
            const durations = await getCallDurationForDailyReminder(
                {
                    "where": {
                        msisdn: {
                            [Op.in]: agent_numbers
                        },
                        time: {
                            [Op.between]: [start_, stop_]
                        }
                    },
                    attributes: ["msisdn", "dest", "duration"],
                    include: {
                        model: callAgentsCallHistory,
                        where: {
                            start_time: {
                                [Op.between]: [start_, stop_]
                            },
                            call_status: "completed",
                            msisdn: {
                                [Op.in]: agent_numbers
                            }
                        },
                        attributes: ["duration", "start_time", "dest"]
                    }

                }
            )

            durations.forEach((duration, index) => {
                const tem = duration.toJSON()
                const call_history_to_specific_number = tem.call_agents_call_histories.filter(item => item.dest === tem.dest)
                const duration_made = call_history_to_specific_number.map(item => item.duration).reduce((a, b) => a + b, 0)


                const difference = calculate_margin_of_error(duration.duration, duration_made, 2.5, call_history_to_specific_number.length)

                table_data.push([index, duration.msisdn, duration.dest, duration.duration, duration_made, difference])

            })

        }

        // console.log(table_data)
        if (table_data.length > 0) {

            const schedule_dir = "./schedule/daily";
            if (!fs.existsSync(schedule_dir)) fs.mkdirSync(schedule_dir);
            const file_path = `${schedule_dir}/${callagent.uid}.pdf`

            // console.log('tbRows', tbRows);

            const doc = new PDFDocument(); // Create the PDFDocument instance
            const table = {
                title: "Daily Call Report",
                headers: ['S/N', "Number", "Destination", "Required Duration(seconds)", 'Completed Duration(sec)', "Remaining"],
                rows: table_data,
            };
            const options = {}
            const fileStream = fs.createWriteStream(file_path)

            doc.pipe(fileStream);
            doc.table(table, options);
            doc.end();


            fileStream.on("finish", async () => {
                setTimeout(async () => {
                    await sendTelegramDoc(callagent.tid, file_path, "Daily Reminder", "dailyreminder.pdf");
                    // await sendTelegramDoc("-1002103923048", file_path, "Daily Reminder", "dailyreminder.pdf");

                }, 30000)


            }).on("error", (err) => {
                console.log("error occured during write stream")
            });

        }

    });

}

async function execute_scheduled_message() {
    const to_be_scheduled_messages = await get_scheduled_messages();
    if (to_be_scheduled_messages.length > 0) {
        to_be_scheduled_messages.forEach(async (message) => {

            const scheduled_moment = moment(message.scheduled_time)
            // rule.year = time.year();
            month = scheduled_moment.month() + 1;
            date = scheduled_moment.date();
            hour = scheduled_moment.hours() - 1;
            minute = scheduled_moment.minutes()
            const mnos = message.mnos
            const tok9ja = message.tok9ja
            const from = message.from
            // rule.second = time.seconds();
            const user_p = await getProfile(message.accountId, ["sdp_sid", "sdp_token"])
            const sdp_sid = user_p?.sdp_sid
            const sdp_token = user_p?.sdp_token
            const msg_type = message?.type

            const sdp_sms_token = sms_cred(msg_type)
            const ref_id = genReference(message.accountId, SMS_MT_USE_CASES_UID.BULK_SMS, "", 12)
            cron.schedule(`* ${minute} ${hour} ${date} ${month} *`, async () => { sendMessage(message.message, tok9ja, mnos, from, sdp_sid, sdp_token, sdp_sms_token, ref_id, message.id) })
            update = await update_bulk_sms(message.id, {
                "is_scheduled": true,
                "status": "scheduled"
            })

            console.log(`${message.id} has been scheduleed`);

        })
    }
}

async function split_messages() {
    const history = await getBulkHistory({
        isSplit: false,
        status: {
            [Op.in]: [P.status_delivered, P.status_failed, P.status_sent]
        }
    })
    const bulk_data = []

    if (history.length > 0) {
        history.forEach(async (item) => {
            item?.mnos.forEach(number => {
                data = {
                    to: number,
                    accountId: item?.accountId,
                    status: item?.status
                }
                bulk_data.push(data)
            })
            item?.tok9ja.forEach(number => {
                data = {
                    to: number,
                    accountId: item?.accountId,
                    status: item?.status
                }
                bulk_data.push(data)
            })
            await update_bulk_sms(item.id, { isSplit: true })
        })

        await bulk_write_sms(bulk_data)
    }
    console.log("messages split  ::: ");
}


function getNetwork(msisdn) {
    if (is9Mobile(msisdn)) return "9MOBILE";
    if (isAirtel(msisdn)) return "AIRTEL";
    if (isGLO(msisdn)) return "GLO";
    if (isMTN(msisdn)) return "MTN";
    if (isTOK9JA(msisdn)) return "TOK9JA";
}

//send new week generated schedule to Mr Tope
// this runs on saturday
const generateCallDurationReportForNewWeek = async () => {
    const all_agent_numbers = await getCallAgentWithMSISDNs();
    const fromDate = new Date(new Date().setDate(new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).getDate() + 3)).toISOString().split("T")[0]; //this runs on Saturday but report should start from Monday
    // const fromDate = new Date(new Date().setDate(new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).getDate())).toISOString().split("T")[0]; // this is used for tests

    console.log("fromDate :::", fromDate);
    const durations = await getCallDurations(fromDate);

    const data = [];
    const jsonData = []
    let total = 0;
    const payArr = [];

    for (var index = 0; index < all_agent_numbers.length; index++) {
        const spec_number = all_agent_numbers[index];
        // console.log('spec_number', spec_number);
        // if (['877867', '321765', '879967'].includes(spec_number.agent_id)) { //for manual purpose
        const agent_duration = durations
            .filter(item => item.msisdn === spec_number["msisdn"])
            .map(item => item.duration);

        const total_duration = agent_duration.reduce((accumulator, currentValue) => accumulator + currentValue, 0);

        const network = getNetwork(spec_number["msisdn"])

        charge_per_minute = CALL_AGENT_NETWORK_CHARGE_PER_MINUTE[network]

        const [price_, minutes, __price] = calc_price_per_duration(total_duration, charge_per_minute);

        // console.log([spec_number["msisdn"], minutes, total_duration.toLocaleString(), price_, getNetwork(spec_number["msisdn"])])
        // ["Network", "Msisdn", "Duration(seconds)", "Amount(N)"]
        jsonData.push({ "network": network, "msisdn": spec_number["msisdn"], "duration": total_duration, "amount": __price })
        data.push([index + 1, network, spec_number["msisdn"], minutes, total_duration.toLocaleString(), price_]);
        // console.log(price_, Math.ceil(__price), ':::', Math.floor(__price));
        // payArr.push({ network, msisdn: spec_number["msisdn"], price: __price });
        total += parseFloat(__price);
        // }
    }
    // console.log(payArr);


    // // options
    const options = {}; // Add any necessary options here
    // console.log(jsonData)

    // the magic
    if (data.length > 0) {
        await uploadCallAgentCreditReport(jsonData)


        const schedule_dir = "./schedule";
        if (!fs.existsSync(schedule_dir)) fs.mkdirSync(schedule_dir);
        const file_path = `${schedule_dir}/airtime_for_new_week_${fromDate}.pdf`;

        const doc = new PDFDocument(); // Create the PDFDocument instance
        const table = {
            title: `Airtime and Duration Report For New Week (N${total}), ${fromDate}`,
            headers: ["S/N", "Network", "Msisdn", "Duration(minutes)", "Duration(seconds)", "Amount(N)"],
            rows: data,
        };

        const fileStream = fs.createWriteStream(file_path);
        doc.pipe(fileStream);
        doc.table(table, options);
        doc.end();

        fileStream.on("finish", () => {
            try {
                sendEmail("Duration Report For New Week", process.env.WEEKLY_REPORT_EMAIL, "", [{
                    filename: `Airtime for new week, ${fromDate}.pdf`,
                    path: file_path,
                    contentType: 'application/pdf'
                }]);
            } catch (err) {
                console.error("Error occurred during sending email", err);
            }
        }).on("error", (err) => {
            console.error("Error occurred during write stream", err);
        });
    }

    console.log("done");
}

const generateCallDurationForNewWeekJSON = async () => {
    // const all_agent_numbers = await getCallAgentWithMSISDNs();
    // const fromDate = new Date(new Date().setDate(new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).getDate())).toISOString().split("T")[0]; //this runs on Saturday but report should start from Monday

    const fromDate = new Date(new Date().setDate(new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).getDate())).toISOString().split("T")[0]; // this is used for tests
    console.log(fromDate)
    const durations = await getAirtimesForDay(fromDate)

    // const data = [];
    // let total = 0;


    // for (var index = 0; index < all_agent_numbers.length; index++) {
    //     const spec_number = all_agent_numbers[index];
    //     // console.log('spec_number', spec_number);
    //     // if (['877867', '321765', '879967'].includes(spec_number.agent_id)) { //for manual purpose
    //     // const times = durations.map(time => time.time)
    //     // x.push(times)

    //     const agent_duration = durations
    //         .filter(item => item.msisdn === spec_number["msisdn"])
    //         .map(item => item.duration);

    //     const total_duration = agent_duration.reduce((accumulator, currentValue) => accumulator + currentValue, 0);

    //     const network = getNetwork(spec_number["msisdn"])

    //     charge_per_minute = CALL_AGENT_NETWORK_CHARGE_PER_MINUTE[network]

    //     const [price_, minutes, __price] = calc_price_per_duration(total_duration, charge_per_minute);


    //     const js_data = {
    //         network,
    //         msisdn: spec_number["msisdn"],
    //         price: parseFloat(__price),
    //         total_duration
    //     }
    //     data.push(js_data)
    //     total += parseFloat(__price);
    //     // }
    // }
    // console.log(x)


    // // options
    const options = {}; // Add any necessary options here

    // the magic
    if (durations.length > 0) {
        const schedule_dir = "./schedule";
        if (!fs.existsSync(schedule_dir)) fs.mkdirSync(schedule_dir);
        const file_path = `${schedule_dir}/pricing_${fromDate}.json`;
        fs.writeFileSync(file_path, JSON.stringify(durations, null, 2), "utf-8")
    }

    console.log("JSON", "done");
}


async function generateCallDurationReport(tag, report_file_name, report_title, file_name, subject) {
    let startDate, stopDate;

    if (tag == "month") {
        const today = new Date()
        const previousMonth = today.getMonth() - 1
        startDate = new Date(new Date((new Date(new Date().setMonth(previousMonth)).setHours(0, 59, 59))).setDate(1)).toISOString() //sets the start date to the 1st of each month.
        stopDate = new Date().toISOString()

    } else {

        const current_day = new Date()
        const new_ = new Date(current_day.setDate(current_day.getDate() - 6))
        // console.log("new_:::",new_.toISOString(), current_day)

        startDate = new Date(new_.setHours(0, 59, 59, 0)).toISOString()
        stopDate = new Date().toISOString()
    }

    // console.log("for monthly::", startDate, stopDate)

    const q = (await getCallAgents({}, ["uid", "name", "phone_no"], {
        model: call_agents_numbers,
        attributes: ["msisdn"]
    }))

    const data = q.map(async (call_agent, index) => {
        // const agent_ = call_agent.toJSON()
        const numbers = call_agent.call_agents_numbers.map((item) => { return item.msisdn })
        const assigned_durations = await getCallDurationForDailyReminder({
            where: {
                msisdn: {
                    [Op.in]: numbers
                },
                time: {
                    [Op.between]: [startDate, stopDate]
                }
            }
        });


        const x = assigned_durations.map((item) => {

            return item.duration
        })
        const total_duration = x.reduce((a, b) => a + b, 0)


        const achieved_durations = (await getCallAgentHistory(
            {
                msisdn: {
                    [Op.in]: numbers
                },
                call_status: "completed",
                start_time: {
                    [Op.between]: [startDate, stopDate]
                }
            }, ["duration", "start_time"]
        )).map((item) => {
            // console.log(item.start_time)
            return item.duration
        }).reduce((a, b) => Number(a) + Number(b), 0)

        return [index + 1, call_agent.name, call_agent.phone_no || "", total_duration, achieved_durations, total_duration - achieved_durations, calc_perc_per_agent(total_duration, achieved_durations)]

    })

    const report_data = await Promise.all(data)

    create_and_send_report_file(report_file_name, report_data, report_title, ["S/N", "Name", "Phone Number", "Required Duration(s)", "Total Made(s)", "Duration Difference", "% Made"], file_name, subject)
    // console.log(`${tag}LY REPORT DONE`)

}

async function generateCallDurationReportV2(report_file_name, report_title, file_name, subject) {

    const startDate = new Date(new Date().setDate(new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).getDate() - 3)).toISOString().split("T")[0]; //this runs on Saturday but report should start from Monday
    const stopDate = new Date(new Date().setDate(new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).getDate() - 1)).toISOString().split("T")[0]; //this runs on Saturday but report should start from Monday
    console.log("here::::: ", startDate, stopDate)
    // const durations = await getCallDurations(startDate, stopDate)

    // let startDate, stopDate;

    // if (tag == "month") {
    //     startDate = moment().startOf('month').toISOString(); // 'YYYY-MM-DDT00:00:00.000Z'
    //     stopDate = moment().endOf("month").toISOString();
    // } else {

    //     const current_day = new Date()
    //     const new_ = new Date(current_day.setDate(current_day.getDate() - 7))
    //     // console.log("new_:::",new_.toISOString(), current_day)

    //     startDate = new Date(new_.setHours(0, 59, 59, 0)).toISOString()
    //     stopDate = new Date(new Date().setHours(0, 59, 59, 0)).toISOString()
    //     // console.log("new_:::", startDate, stopDate)
    //     // console.log(current_day.toISOString(), new_.toISOString(), startDate, stopDate);
    // }


    // console.log(startDate, stopDate)

    const q = await getCallAgents({}, ["uid", "name", "phone_no"], {
        model: call_agents_numbers,
        attributes: ["msisdn"]
    })

    const data = q.map(async (call_agent, index) => {
        // const agent_ = call_agent.toJSON()
        // const numbers = call_agent.call_agents_numbers.map((item) => { return item.msisdn })
        const assigned_durations = await getCallDurationsV2(startDate, startDate)

        const x = assigned_durations.map((item) => {

            return item.duration
        })
        const total_duration = x.reduce((a, b) => a + b, 0)


        const achieved_durations = (await getCallHistoryV2(startDate, stopDate)).map((item) => {
            // console.log(item.start_time)
            return item.duration
        }).reduce((a, b) => Number(a) + Number(b), 0)

        return [index + 1, call_agent.name, call_agent.phone_no || "", total_duration, achieved_durations, total_duration - achieved_durations, calc_perc_per_agent(total_duration, achieved_durations)]

    })

    const report_data = await Promise.all(data)

    create_and_send_report_file(report_file_name, report_data, report_title, ["S/N", "Name", "Phone Number", "Required Duration(s)", "Total Made(s)", "Duration Difference", "% Made"], file_name, subject)
    console.log(`todayLY REPORT DONE`)

}

async function getMonthlyReportSingle(year_month) {

    const agents = await getCallAgents(
        { "is_active": true },
        ["uid", "name", "phone_no"],
        { model: call_agents_numbers, where: { "is_active": true }, attributes: ["msisdn"] }
    );

    const agent_summary = [];

    count = 0;
    for (const agent of agents) {
        count += 1;
        const agent_ = agent.toJSON();
        let history_sum = 0;
        let duration_sum = 0;

        for (const msisdn of agent_.call_agents_numbers) {
            const numb = msisdn.msisdn;
            try {
                const [history_, assigned_] = await Promise.all([
                    getCallHistorySpecMonthNew(numb, year_month),
                    getcallDurationSpecMonthNew(numb, year_month)
                ]);

                history_sum += Number(history_?.[0]?.history_sum || 0);
                duration_sum += Number(assigned_?.[0]?.duration_sum || 0);
            } catch (error) {
                console.error(`Error processing agent ${agent_.uid} (${agent_.name}) with MSISDN ${numb}:`, error);
            }
        }

        // Add agent summary to agent_summary array
        const [diff, perc] = calculate_percentage_completion_agent(duration_sum, history_sum);
        agent_summary.push([
            count,
            agent_.name || 'N/A',
            agent_.phone_no || 'N/A',
            duration_sum || 0,
            history_sum || 0,
            diff || 0,
            perc || 0
        ]);
    }

    const schedule_dir = "./schedule";
    if (!fs.existsSync(schedule_dir)) {
        try {
            fs.mkdirSync(schedule_dir);
        } catch (err) {
            console.error("Error creating directory:", err);
            return;
        }
    }

    const file_path = `${schedule_dir}/monthly_report_${year_month}.pdf`;
    const doc = new PDFDocument();
    const table = {
        title: "Call Duration Report for the Month",
        headers: ["S/N", "Name", "Phone", "Required duration(s)", "Total Made(s)", "Duration difference", "% Made"],
        rows: agent_summary,
    };

    const fileStream = fs.createWriteStream(file_path);
    doc.pipe(fileStream);
    doc.table(table, {});
    doc.end();

    fileStream.on("finish", () => {
        try {
            sendEmail("Call Agent Monthly Report", process.env.WEEKLY_REPORT_EMAIL, "", [{
                filename: `${year_month}_report.pdf`,
                path: file_path,
                contentType: 'application/pdf'
            }]);
            console.log("Email sent successfully");
        } catch (err) {
            console.error("Error occurred during sending email", err);
        }
    }).on("error", (err) => {
        console.error("Error occurred during write stream", err);
    });
}


function calculate_percentage_completion_agent(duration_sum, history_sum) {
    let dur_diff = duration_sum - history_sum
    if (dur_diff < 0) {
        dur_diff = 0
    }
    let perc = Math.round((history_sum / duration_sum) * 100)
    if (perc > 100) {
        perc = 100
    }
    return [dur_diff, perc]
}


async function run_now() {
    await generateCallDurationReportV2("today_report.pdf", "Call Agent today Report", "today Report", "Call Duration Report For The 3 days")
    console.log("tried end of the today")
}

// make it run at end of the month
async function run_at_end_of_month() {
    const currentDate = new Date()
    currentDate.getFullYear()
    currentDate.getMonth() + 1
    const check = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
    // console.log("check:::",check.getUTCDate(), "  current:::::",currentDate.toISOString())

    if (currentDate.getDate() == check.getUTCDate()) {
        splits = currentDate.toISOString().split("T")[0].split("-")
        year_month = `${splits[0]}-${splits[1]}`

        await getMonthlyReportSingle(year_month)
    }
    console.log("tried end of the month")
}

// makes it run at end of the week
async function run_at_end_of_week() {
    await generateCallDurationReport("week", "weekly_report.pdf", "Call Agent Weekly Report", "Weekly Report", "Call Duration Report For The Week")
    console.log("tried end of the week")
}

function calc_price_per_duration(duration, price_per_minute) {
    if (duration > 0) {
        const price_per_second = price_per_minute / 60
        const duration_in_minutes = Math.floor(duration / 60);
        const price = Math.floor(duration * price_per_second) //duration_in_minutes *price_per_minute

        return [price.toLocaleString(), duration_in_minutes.toLocaleString(), price]
    }
    return [0, 0, 0];
}

function calc_perc_per_agent(initial, current) {

    return Math.round((current / initial) * 100) || 0;
}

function create_and_send_report_file(report_path, data, file_title, headers, file_name, subject,) {
    if (data.length > 0) {
        const schedule_dir = "./schedule";
        if (!fs.existsSync(schedule_dir)) fs.mkdirSync(schedule_dir);
        const file_path = `${schedule_dir}/${report_path}`;

        const doc = new PDFDocument(); // Create the PDFDocument instance
        const table = {
            title: file_title,
            headers: headers,
            rows: data,
        };

        const fileStream = fs.createWriteStream(file_path);
        doc.pipe(fileStream);
        doc.table(table, {});
        doc.end();

        fileStream.on("finish", () => {
            try {
                sendEmail(subject, process.env.WEEKLY_REPORT_EMAIL, "", [{
                    filename: `${file_name}.pdf`,
                    path: file_path,
                    contentType: 'application/pdf'
                }]);
                console.log("reached here")
            } catch (err) {
                console.error("Error occurred during sending email", err);
            }
        }).on("error", (err) => {
            console.error("Error occurred during write stream", err);
        });
    }
}

function convertCsvToJSON() {

    const from_path = "C:/Users/OAUDA/Downloads/airtimeCredits_new.csv"

    const schedule_dir = "./schedule";
    const file_path = `${schedule_dir}/pricing_new.json`

    const data_st = Buffer.from(fs.readFileSync(from_path)).toString("utf-8")
    const data = json_converter.csv2json(data_st)

    // fs.writeFileSync(file_path, JSON.stringify(json, null, 2), 'utf-8')
    console.log(data)
    // console.log(JSON.parse(data))
    // console.log(data)

    // const j = json_converter.csv2json(data, {})
    // console.log(j)


    // fs.createReadStream(file_path)
}

// async function sender_id_request_mail() {
//     const q = await fetchSenderIds({ approved: false })

//     q.forEach(() => {
//         const html = `
//   <!DOCTYPE html>
//     <html lang="en">
//     <head>
//         <meta charset="UTF-8">
//         <meta name="viewport" content="width=device-width, initial-scale=1.0">
//         <title>Request for Whitelisting Sender ID</title>
//         <style>
//             body {
//                 font-family: Arial, sans-serif;
//                 line-height: 1.6;
//                 color: #333;
//             }
//             .container {
//                 width: 80%;
//                 margin: 0 auto;
//                 padding: 20px;
//                 border: 1px solid #ccc;
//                 border-radius: 10px;
//                 background-color: #f9f9f9;
//             }
//             h1 {
//                 text-align: center;
//                 color: #4CAF50;
//             }
//             .content {
//                 margin: 20px 0;
//             }
//             .content p {
//                 margin: 10px 0;
//             }
//             .signature {
//                 margin-top: 30px;
//             }
//         </style>
//     </head>
//     <body>
//         <div class="container">
//             <h1>Request for Whitelisting Sender ID</h1>
//             <p>Dear [Recipient's Name/Title],</p>
//             <div class="content">

//                 <h2>Details of the Sender ID</h2>
//                 <ul>
//                     <li><strong>Sender ID:</strong> ${q.sender_id}</li>

//                     <li><strong>Type of Messages:</strong> Promotional</li>
//                     <li><strong>Expected Volume of Messages:</strong> [e.g., Daily/Monthly estimate]</li>
//                 </ul>

//                 <h2>Compliance</h2>
//                 <p>Please be assured that our use of the Sender ID complies with all applicable regulations and guidelines. We are committed to maintaining the highest standards of data privacy and user consent. We ensure that all messages sent from this ID are fully compliant with the regulatory frameworks and best practices.</p>

//                 <h2>Contact Information</h2>
//                 <p>For any further information or clarification, please feel free to contact me directly:</p>
//                 <ul>
//                     <li><strong>Name:</strong> [Your Full Name]</li>
//                     // <li><strong>Position:</strong> [Your Position]</li>
//                     <li><strong>Email:</strong> [Your Email Address]</li>
//                     <li><strong>Phone Number:</strong> [Your Phone Number]</li>
//                 </ul>

//                 <p>We appreciate your prompt attention to this request and are looking forward to your positive response. Whitelisting this Sender ID will greatly assist us in providing uninterrupted and efficient service to our customers.</p>
//             </div>
//             <div class="signature">
//                 <p>Best regards,</p>
//                 <p><strong>[Your Full Name]</strong><br>
//                 <strong>[Your Position]</strong><br>
//                 <strong>[Your Company/Organization]</strong><br>
//                 <strong>[Your Email Address]</strong><br>
//                 <strong>[Your Phone Number]</strong><br>
//                 <strong>[Your Company Website]</strong></p>
//             </div>
//         </div>
//     </body>
//     </html>

//   `
//         const file_path = "";
//         sendEmail("Request To Whitelist", MNO_MAILS, html, [{
//             filename: 'business_documents.jpg',
//             path: file_path,
//             contentType: 'image/jpeg'
//         }])
//     })
// }
// startOutBoundCalls()

const deployBulkSMSResellerTemplate = async () => {
    
}



if (process.env.NODE_ENV != 'development') {
    // Use either 0, 7 or Sun to represent Sunday
    // enable this later on
    // cron.schedule('*/3 * * * * *', keepAlive); //every 3sec
    // cron.schedule('26-30 23 * * *', keepAliveV2, {timezone:"Africa/Lagos"}); //from 12am to 5am
    // cron.schedule('*/3 * * * * *', keepAliveV2, {timezone:"Africa/Lagos"});
    // cron.schedule('*/20 * * * * *', busyApi); //every 20sec
    cron.schedule("*/10 * * * * *", retryFlashCall, { timezone: "Africa/Lagos" })
    // cron.schedule("*/10 * 00-05 * * * ", keepAliveV2, { timezone: "Africa/Lagos" }) // uncomment 
    // cron.schedule('01 06 * * 6', createCallAgentSchedule, { timezone: "Africa/Lagos" }); //every Saturday at 6:01am. Use either 0, 7 or Sun to represent Sunday uncomment
    // cron.schedule('02 00 * * 6', generateOutboundSchedule, { timezone: "Africa/Lagos" }); //every Saturday at 12:01am. Use either 0, 7 or Sun to represent Sunday
    // cron.schedule('00 04 * * 6', generateCallDurationReportForNewWeek, { timezone: "Africa/Lagos" }); //every Saturday at 04:00am.
    // cron.schedule('00 18 * * 6', generateCallDurationReportForNewWeek, { timezone: "Africa/Lagos" }); //every Saturday at 04:00am.
    // cron.schedule('36 22 * * 6', generateCallDurationReportForNewWeek, { timezone: "Africa/Lagos" }); //every saturday by 10.
    // cron.schedule('00 20 * * *', sendCallAgentDailyReminder, { timezone: "Africa/Lagos" }); //everyday at 8:00pm.
    // cron.schedule(`*/${checkAgentCallInterval} * * * * *`, setCallAgentCallDuration, { timezone: "Africa/Lagos" }); //everyday 10sec.
    // cron.schedule(`*/${checkAgentCallInterval} * * * * *`, checkOngoingAgentCall); //every 5sec
    // cron.schedule("00 00 * * 1", sendCallAgentWeeklyAssignedDuration, { timezone: "Africa/Lagos" }) //every monday by 12:25am

    // cron.schedule("*/10 * * * *", startOutBoundCalls, { timezone: "Africa/Lagos" }) //every 7 minutes
    // cron.schedule("01 * * * *", startOutBoundCalls, { timezone: "Africa/Lagos" }) //every 1 minutes
    // cron.schedule("*/5 */16 * * *", generateFailedOutboundCalls, { timezone: "Africa/Lagos" }) //every 7 minutes

    // cron.schedule(`*/10 * * * * *`, checkOngoingOuboundAgentCall, { timezone: "Africa/Lagos" });

    // cron.schedule(`20 * * * * *`, execute_scheduled_message, { timezone: "Africa/Lagos" }); //every 20sec
    // cron.schedule(`*/2 * * * * *`, split_messages, { timezone: "Africa/Lagos" }); //every 40sec
    // cron.schedule("00 23 28-31 * *", run_at_end_of_month, { timezone: "Africa/Lagos" }); //run at the end of the day by 11:01 pm i think?
    // cron.schedule('59 00 * * 0', run_at_end_of_week, { timezone: "Africa/Lagos" }); //every Sunday at 12:59am.
    // cron.schedule("00 00 00 * * *", bulkUpdateNumpoolIsRing, { timezone: "Africa/Lagos" });

    // cron.schedule("24 22 * * *", generateCallDurationForNewWeekJSON, { timezone: "Africa/Lagos" });
    // cron.schedule(`*/${checkAgentCallInterval} * * * * *`, async () => {
    //     try {
    //         await checkOngoingOuboundAgentCall()
    //     } catch (err) {
    //         console.log(err)
    //     }
    // }, {timezone:"Africa/Lagos"}); // checks for outbound calls every check 5 seconds

    // cron.schedule("*/10 * * * *", async () => {
    //     try {
    //         await startOutBoundCalls()
    //     } catch (error) {
    //         console.log(err)
    //     }
    // }, { timezone: "Africa/Lagos" }) //this runs every 8 minutes
} else {
    cron.schedule("*/7 * * * * *", retryFlashCall, {timezone: "Africa/Lagos"} )
}



// cron.schedule("*/1 * * * *", generateFailedOutboundCalls, { timezone: "Africa/Lagos" }) //every 7 minutes
// cron.schedule('54-58 22 * * *', keepAliveV2);

// cron.schedule('*/10 * * * * *', keepAliveV2);
// cron.schedule("40 22 * * *", bulkUpdateNumpoolIsRing)



// cron.schedule(`*/${checkAgentCallInterval} * * * * *`, async () => {
//     try {
//         await checkOngoingOuboundAgentCall()
//     } catch (err) {
//         console.log(err)
//     }
// }, {timezone:"Africa/Lagos"});

// cron.schedule("01 * * * *", startOutBoundCalls, { timezone: "Africa/Lagos" }) //every 1 minutes
// cron.schedule("30 * * * *", generateFailedOutboundCalls, { timezone: "Africa/Lagos" }) //every 7 minutes
// cron.schedule(" */5 * * * * *", bulkUpdateNumpoolIsRing, {timezone:"Africa/Lagos"} )



// cron.schedule("", checkOngoingOuboundAgentCall, )

// remove this
// cron.schedule('00 57 12 * * *', keepAliveV2); //every 3sec
// cron.schedule('* 10 12 * * *', sendCallAgentDailyReminder, { timezone: "Africa/Lagos" }); //everyday at 11:400am.
// keepAliveV2()

// generateCallDurationReport("month")
// console.log(isGLO("2349024077014"))
// generateCallDurationReportForMonth()
// sendCallAgentDailyReminder()
// startOutBoundCalls()
// retryKeepAliveCall("02013742215", "2349122921254", 4)

exports.generateCallDurationForNewWeekJSON = generateCallDurationForNewWeekJSON;

exports.generateCallDurationReportForNewWeek = generateCallDurationReportForNewWeek;
exports.doCall = doCall;
exports.keepAliveV2 = keepAliveV2;
exports.makeCallToAgent = makeCallToAgent
// run_at_end_of_week()
exports.run_at_end_of_month = run_at_end_of_month
exports.getNetwork = getNetwork;
exports.startOutBoundCalls = startOutBoundCalls
exports.generateOutboundSchedule = generateOutboundSchedule
exports.sendCallAgentDailyReminder = sendCallAgentDailyReminder;
exports.createCallAgentSchedule = createCallAgentSchedule;
exports.sendCallAgentWeeklyAssignedDuration = sendCallAgentWeeklyAssignedDuration;
exports.sendCallAgentDailyReminder = sendCallAgentDailyReminder;
exports.generateFailedOutboundCalls = generateFailedOutboundCalls