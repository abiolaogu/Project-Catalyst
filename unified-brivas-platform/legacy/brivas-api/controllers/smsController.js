const fetch = require('node-fetch');

const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');
const { DEFAULT_OTP_LENGTH, SMS_PRICING, SMS_MT_USE_CASES_UID, SMS_MT_SENDERS, PAGE_FETCH_LIMIT, SMSC_V2_SYSTEM_ID, APPS_SLUG, APP_TYPES, BALANCE_RESPONSES } = require("../helpers/consts")
const { pExCheck, isTOK9JA, formatContact, genReference, generateSignature, sendMessageV2, sendMessagetok9ja } = require('../helpers/utils');
const { getNetwork } = require("../helpers/cronJobs");
const randtoken = require('rand-token');
const { logSMSOtp, getSMSOtp, check_senderId, logSMSMT, update_sms, getServiceAndAccount, deductUserBalanceLive, topUpUserBalanceLive, deductUserBalanceTest, topUpUserBalanceTest, getUserApp, usableSenderIds, getSMSForCallbackRaw, getSMSHistory, update_sms_status_from_callback, update_sms_status_rid, update_sms_status_rid_bulk } = require('../db/base/query');
const randToken = require("rand-token")
const { stagingEvent, sms_events } = require("../events/staging");
const { Op } = require('sequelize');
const { lmdb_collections } = require('../db/lmdb/models');


let buffer_temp = {
  "delivered":[],
  "failed":[],
  // "expired":[]
};

function queueWrite(responseId, type) {
  buffer_temp[type].push(responseId);
  if (buffer_temp[type].length >=25) flushToDb(type);
}

function flushToDb(type) {
  const toWrite = [...buffer_temp[type]];
  
  buffer_temp[type] = []

  // update_sms(
  //   {
  //     rid: {
  //       [Op.in]: toWrite
  //     }
  //   }, 
  //   {status: type}
  // )
  const sqlInClause = `(${toWrite.map(id => `"${id}"`).join(',')})`
  update_sms_status_rid_bulk(sqlInClause, type)
  .then((resp) =>{
    console.log("\n")
    console.log("#########################done with update#######################")
    console.log("\n")
  }).catch(error =>{
    // console.log("error:::queue:::",error)
    buffer_temp[type].unshift(...toWrite)
  })
  // writeToDatabase(toWrite);
  // writeToDiskBackup(toWrite); // optional
}

setInterval(() => {
  // if (buffer.length > 0) flushToDb();

  ["delivered", "failed"].forEach((status) =>{
    if (buffer_temp[status].length > 0) flushToDb(status);
  })

}, 30000); // flush every 10 seconds


async function processCallback(body, type) {

  // sample of expected body from MNO
  // {
  //   "message_id": '1725012170152-9678626679435783',
  //   "source_addr_ton": 1,
  //   "source_addr_npi": 1,
  //   "source_addr": '2348110193020',
  //   "dest_addr_ton": 5,
  //   "dest_addr_npi": 0,
  //   "destination_addr": 'BR_PRO',
  //   "esm_class": 4,
  //   "data_coding": 0,
  //   "short_message": 'id:1725012170152-9678626679435783 sub:000 dlvrd:000 submit date:2408301102 done date:2408301102 stat:DELIVRD err:000 text:Test #5 Message from',
  //   "status": 'DELIVRD',
  //   "error_code": '000',
  //   "optional_parameters": [ { "tag": 1063, "value": '2' }, { "tag": 30, "value": '1465407568' } ]
  // }

  // "sample of expected body from message_q"
  // {
  //   ratePerSMS: 2,
  //   islive: 1,
  //   accountId: 'BV540990769',
  //   sid: 's47o-axscdvf3-7SPrpCVYh3',
  //   serviceId: null,
  //   type: 'sms-otp',
  //   uAID: 8,
  //   contentDeliveryCallbackUrl: null,
  //   serviceAccountId: null,
  //   serviceServiceId: null,
  //   webhook: 'https://webhook.site/3792525c-ef4b-476f-b913-278910eae998',
  //   userAppAccountId: 'BV540990769',
  //   slug: 'sms-otp',
  //   live_secret_key: 'WBZjZovD7A6dAHgjjawe58xeZgAMTHx',
  //   test_secret_key: 'tk_3lfjPjR1TJP10dwI0GuKpNMEhkLvR9r'
  // }

  let to = body["source_addr"]
  let from = body["destination_addr"]

  const channel = from && to ? "mno" : "tok9ja"
  // console.log("this is channel:::::", channel)
  try {
    let status = channel == "mno" ? body?.status : body?.MessageStatus
    let message_id = channel == "mno" ? body?.message_id : body?.MessageSid
    let payload_status
    let webhook;

    if (channel == "mno") {
      if (!body?.message_id) {
        const msg_resp_list = body?.short_message.split(" ");

        status = msg_resp_list[7].split(":")[1];
        message_id = msg_resp_list[0].split(":")[1]
      }

      if (status == "DELIVRD" || status == "sent") {
        payload_status = "delivered"
        // await update_sms({rid:message_id}, {status:P.status_delivered})
      } else if (status == "UNDELIV") {
        payload_status = "failed"
      } else {
        payload_status = "failed"
      }
    } else {
      payload_status = status
      to = body["To"]
      from = body["From"]
    }
    let body_to_be_forwarded = {
      to: to,
      from: from,
      time: new Date().toISOString(),
      status: payload_status
    }
    
    // const promise_list = [update_sms_status_rid(message_id, payload_status)]

    const promise_list = []

    queueWrite(message_id, payload_status)

    // console.log("que:::buffer::::", buffer_temp)

    let message_q = lmdb_collections.smsHistory.get(message_id)
    let source  = "lmdb"

    // let message_q

    if(!message_q){
      source = "normalDb"
      message_q = (await getSMSForCallbackRaw(message_id))[0]
    }

    // console.log("source ===> ", source)

    if (message_q) {
      const secret = message_q?.islive ? message_q?.live_secret_key : message_q?.test_secret_key

      body_to_be_forwarded.sid = message_q?.sid
      if (message_q?.serviceId) { //this is for messages sent  via content delivery
        webhook = message_q?.contentDeliveryCallbackUrl
      } else {

        if (message_q?.uAID && !message_q?.webhook) {
          const spec_app = await getUserApp(message_q?.accountId, message_q?.uAID)
          webhook = spec_app?.toJSON()?.webhook
        } else {
          webhook = message_q?.webhook
        }
      }


      if (payload_status != "delivered") {
        if (message_q?.islive) {
          // param_ = `sms_${message_q?.sms_type}_unit_balance`
          param_ = "balance"
          originBucketId = message_q?.originBucketId
          promise_list.push(topUpUserBalanceLive(param_, originBucketId, message_q?.accountId, message_q?.ratePerSMS))
        } else {
          promise_list.push(topUpUserBalanceTest(message_q?.accountId, message_q?.type))
        }
      }
      console.log(body_to_be_forwarded, webhook)
      if (webhook) {
        promise_list.push(
          fetch(webhook, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "BR-X-Signature": generateSignature(secret, JSON.stringify(body_to_be_forwarded))
            },
            body: JSON.stringify(body_to_be_forwarded)
          })
        )
      }
    }


    const responses = await Promise.allSettled(promise_list)
    // console.log("CALLBACK RESPONSE results ::::::: ", JSON.stringify(response, null, 2))    
    responses.forEach((item) =>{
      console.log(":::::::status::::::")
      console.log(item.status)
      console.log(":::::::reason::::::")
      console.log(item.reason)
      console.log(":::::::value::::::")
      console.log(item.value?.status, item.value?.url)
      // console.log(item.value?.status)

    })
    
  } catch (error) {
    console.log(`error::::smsc:::${type}:::`, error)

  }
}

exports.send = catchAsync(async (req, res, next) => {
  console.log('send ::: req.body :::', req.body);
  const user_id = req?.user?.id
  const missing = pExCheck(req.body, [P.to, P.message]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));

  let sender
  let isTok9jaSender = false
  if (req.body.from) {
    if (!isTOK9JA(req.body?.from)) {
      const sender_q = await check_senderId({ "accountId": user_id, "sender": req.body.from, "status": P.sender_id_status_approved })
      if (!sender_q) {
        return next(new AppError(400, "Provided sender not approved or valid."))
      }
      sender = req?.body?.from

    } else {
      isTok9jaSender = true
      sender = req?.body?.from
    }
  }

  const numbers = req.body[P.to].split(",")
  if (numbers.length > 1) return res.status(406).json({ "msg": "Multiple numbers not acceptable." })

  let up_data = {
    accountId: req.user.id,
    to: req.body.to,
    from: sender,
    islive: req?.user?.islive,
    type: APP_TYPES.SMS,
    ratePerSMS: req?.user?.rates?.otp,
    uAID: req?.app?.app?.id,
    date: new Date().toISOString().split('T')[0],
    time: new Date().toISOString().split('T')[1],
  }


  // const sms_token = sms_cred("corporate");
  const isTok9jaReciepient = isTOK9JA(req?.body?.to) ? true : false

  const refId = genReference(req?.user?.id, SMS_MT_USE_CASES_UID.P2P, "", 5);

  if (isTok9jaSender && isTok9jaReciepient) {

    const sdp_sid = req.user.sdp_sid
    const sdp_token = req.user.sdp_token

    const response = await sendMessagetok9ja(req?.body?.message, req?.body?.to, sender, sdp_sid, sdp_token);
    if (!response) {
      up_data.status = "fail";
      await logSMSMT(up_data)
      return next(new AppError(400, 'Request was not successful.'));
    }
    up_data.status = "pending"
    up_data.rid = response.transactionId
    up_data.ratePerSMS = 0
    up_data.sid = refId
    await logSMSMT(up_data)
    return res.status(200).json({ status: 'success', msg: 'SMS sent', data: { sid: refId } });
  } else if (!isTok9jaSender && isTok9jaReciepient) {
    return res.status(500).json({ status: "error", "msg": "Unable to initiate sms delivery", })
  } else {

    const system_id = SMSC_V2_SYSTEM_ID.mt.sys_id
    if (req.account?.msisdns && !req.account?.msisdns.includes(req.body[P.to])) return next(new AppError(400, 'You can only send to your registered numbers in test environment.'));

    if (!req?.user?.islive && req?.app?.app?.limit <= 0) return next(new AppError(402, BALANCE_RESPONSES.test))

    if (req?.user?.islive && req?.user?.balance < SMS_PRICING.UNIT_PRICE) return next(new AppError(402, BALANCE_RESPONSES.live))

    const spec_number = formatContact(req.body.to)
    const network = getNetwork(spec_number)
    sender = req?.body?.from ? req?.body?.from : SMS_MT_SENDERS[network] || "BRIVAS"

    up_data.sid = refId;

    const response = await sendMessageV2(system_id, sender, req?.body?.to, req.body.message);

    if (response) {
      up_data.rid = response[0].message_id
      up_data.status = "pending"
      await logSMSMT(up_data)

    } else {
      up_data.status = "fail";

      await logSMSMT(up_data)
      return next(new AppError(400, 'Request was not successful.'));
    }
    // console.log("updata:::", up_data);
    res.status(200).json({ status: 'success', msg: 'SMS sent', data: { sid: refId } });

    if (req?.user?.islive) {
      await deductUserBalanceLive(req?.user?.id, SMS_PRICING.UNIT_PRICE)
    } else {
      await deductUserBalanceTest(req?.user?.id, "sms")
    }
  }

});

exports.history = catchAsync(async (req, res, next) => {
  const { id } = req?.user
  const { page, start, stop } = req?.query
  let startTime, stopTime
  let query = `accountId = '${id}' AND type = '${APP_TYPES.SMS_OTP}'`

  if (start) {
    startTime = new Date(new Date(start).setHours(0, 59, 60)).toISOString()
    query = query + ` AND DATE_FORMAT(date, '%Y-%m-%d') < '${startTime}'`
  }
  if (stop) {
    stopTime = new Date(new Date(stop).setHours(0, 59, 60)).toISOString()
    query = query + ` AND DATE_FORMAT(date, '%Y-%m-%d') > '${stopTime}' `
  }

  let skip = 0

  if (page) {
    skip = (Number(page) - 1) * PAGE_FETCH_LIMIT
  }



  const history = await getSMSHistory(query, PAGE_FETCH_LIMIT, skip)
  if (history.length < 1) {
    return next(new AppError(404, "No history Found"))
  }

  return res.status(200).json({ status: "success", data: history, msg: "Fetched successfully" })
})

// all the dlrs would be unified so the signatures would be
exports.tok9jaSmsMtDlr = catchAsync(async (req, res, next) => {
  console.log('tok9jaSmsMtDlr', 'req.body', req.body);
  res.sendStatus(200);

  try {
    await processCallback(req.body, "tok9jaSMS")
  } catch (error) {
    console.log("error on tok9jaSMS::::", error)
  }

});

exports.mtnSmsMtDlr = catchAsync(async (req, res, next) => {
  console.log('mtnSmsMtDlr', 'req.body', req.body);
  res.sendStatus(200);
  // NOTE: clientCorrelatorId will be in this pattern: BV084669857-7dht35-234102200007111-WMBm5h9nxp
  // BV084669857 - Account ID
  // 7dht35 - SMS MT use case ID
  // 234102200007111 - Use case unique ID (e.g service ID)
  // WMBm5h9nxp - Random unique ID
  // await update_sms(
  //   { "sid": req.body.clientCorrelatorId },
  //   { "status": req.body.deliveryStatus.toLowerCase() }
  // )

  await update_sms_status_rid(req.body.clientCorrelatorId,req.body.deliveryStatus.toLowerCase())

  if (req.body?.clientCorrelatorId) {
    const arr = req.body.clientCorrelatorId.split('-');
    if (arr[1] == SMS_MT_USE_CASES_UID.SERVICE_CONTENT) {
      const body_to_be_forwarded = {
        to: req?.body?.receiverAddress,
        from: req?.body?.senderAddress,
        time: new Date().toISOString(),
        status: req?.body?.deliveryStatus?.toLowerCase(),
        sid: req?.body?.clientCorrelatorId
      }
      const q = await getServiceAndAccount(arr[2]);
      if (q?.contentDeliveryCallbackUrl) {
        const signature = generateSignature(q?.account?.live_secret_key, req.body)
        fetch(q.contentDeliveryCallbackUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', "BR-X-Signature": `${signature}` },
          body: JSON.stringify(body_to_be_forwarded),
        });
      }


    }
  }
});

exports.airtelSmsMtDlr = catchAsync(async (req, res, next) => {
  console.log('airtelSmsMtDlr', 'req.body', req.body);

  res.sendStatus(200);

  const req_body = req.body;
  // console.log("IRTEL BIDY ::", req_body.sms)
  const short = req_body.sms.shortmessage[0];
  const msg_resp_list = short.split(" ");
  // console.log("resp_list:::",msg_resp_list)
  const msg_status = msg_resp_list[7].split(":")[1];

  // console.log("msg status", msg_status)

  let update_s = "failed"
  if (msg_status == "DELIVRD") { update_s = "delivered" }
  else { update_s = msg_status }

  await update_sms({ rid: req_body.sms?.messageid[0] }, { status: update_s });
});

exports.gloSmsMtDlr = catchAsync(async (req, res, next) => {
  console.log('gloSmsMtDlr', 'req.body', req.body);
  res.sendStatus(200);
});

exports._9MobileSmsMtDlr = catchAsync(async (req, res, next) => {
  console.log('_9MobileSmsMtDlr', 'req.body', req.body);
  res.sendStatus(200);
});

// Staging events shouldn't be used in staging environment hence why commented out 
//For the new version of SMSC
exports.smscDlrPromotional = catchAsync(async (req, res, next) => {
  console.log('smscDlrPromotional', 'req.body', req.body);
  res.sendStatus(200);
  // if (process.env.NODE_ENV != 'development') { stagingEvent.emit(sms_events.promotional, req.body) }
  try {
    await processCallback(req.body, "promotional")
  } catch (error) {
    console.log("error on promotional", error)
  }


});

//For the new version of SMSC
exports.smscDlrTransactional = catchAsync(async (req, res, next) => {
  console.log('smscDlrTransactional', 'req.body', req.body);
  res.sendStatus(200);
  // if (process.env.NODE_ENV != 'development') { stagingEvent.emit(sms_events.transactional, req.body) }
  try {
    await processCallback(req.body, "transactional")
  } catch (error) {
    console.log("error on transactional", error)
  }

});

//For the new version of SMSC
exports.smscDlrCorporate = catchAsync(async (req, res, next) => {
  console.log('smscDlrCorporate', 'req.body', req.body);
  res.sendStatus(200);
  // if (process.env.NODE_ENV != 'development') { stagingEvent.emit(sms_events.corporate, req.body); }
  try {
    await processCallback(req.body, "corporate");
  } catch (error) {
    console.log("error on corporate", error);
  }
});

//For the new version of SMSC
exports.smscDlrMT = catchAsync(async (req, res, next) => {
  console.log('smscDlrMT', 'req.body', req.body);
  res.sendStatus(200);
  // if (process.env.NODE_ENV != 'development') { stagingEvent.emit(sms_events.mt, req.body); }
  try {
    await processCallback(req.body, "MT");
  } catch (error) {
    console.log("error on MT", error);
  }
});
