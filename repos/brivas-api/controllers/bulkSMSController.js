const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');
const randToken = require("rand-token")
const { pExCheck, isTOK9JA, formatContact, calculate_discount, genReference, sendMessageV2, pInCheck, calculateRatesPerReciepient } = require('../helpers/utils');
const { SMS_PRICING, PAGE_FETCH_LIMIT, SMS_MT_USE_CASES_UID, SMSC_V2_SYSTEM_ID, APP_TYPES, DEFAULT_SMS_BULK_SENDER, BALANCE_RESPONSES, DEFAULT_senderIds } = require('../helpers/consts');
const { updateAccount, upload_bulk_sms, getBulkHistory, usableSenderIds, bulk_sms_insights, getContacts, deductUserBalanceLive, bulkUploadSMS, deductUserBalanceTest, getSMSHistory, updateSpecApp, isServiceEnabled, createApp, getSpecificSenderId, getUserSmsRates } = require('../db/base/query');
const { BULKSMSSettingValidator } = require('../helpers/validator');
const { getNetwork } = require('../helpers/cronJobs');
const { lmdb_collections } = require('../db/lmdb/models');
const { bulkInsertSms } = require('../db/lmdb/query');

// by default, bulksms is promotional
exports.bulkSend = catchAsync(async (req, res, next) => {
  console.log("bulkSend :::: body ::::", req?.body);

  const user_id = req?.user?.id
  const missing = pExCheck(req?.body, [P.message, P.to, P.type])
  // const valid_ = bulkSMSValidator.validate(req?.body)

  // if (valid_?.error){
  //   return next(new AppError(400, `${valid_?.error?.message}`))
  //   // return res.status(400).json({msg:`${valid_.error?.message}`})
  // } 
  if (missing?.length > 0) {
    return next(new AppError(400, `Missing fields: ${missing.toString()}`));
  }

  // const isType = req?.body?.type ? true : false

  let reciepients = req.body.to;
  // let sms_type = "promotional"
  let sender  // = "BILRONKP"
  let reciepient_network = []
  // let reciepients_
  const sms_type = req?.body?.type
  let user_bucket_rates
  let totalCost = 0
  let testCost = 0
  let smsRate = 1 // by default for test.
  let live_balance_update_list = []


  if (!Array.isArray(req.body.to)) {
    reciepients = reciepients.split(",");
  }
  let allow_break = false
  try {
    reciepients?.forEach((reciepient, index) => {
      let msisdn = formatContact(reciepient, "234")
      reciepients[index] = msisdn
      network = getNetwork(reciepient)
      if(!network){
        allow_break = true
        return next(new AppError(400, `Invalid number: ${reciepient}.`))
      }

      reciepient_network.push(
        {
          msisdn: msisdn,
          network: network,
        }
      )
    })


    console.log("bulkSend :::: reciepients ::::", reciepient_network);
  } catch (error) {
    console.log("bulkSend :::: ERROR 1 ::::", error);
  }

  if (allow_break){
    return
  }

  // console.log("reciepient:::::ERER:::",reciepient_r)

  if (!req.user.islive && reciepients.length > 5) return next(new AppError(400, 'You can only send to 5 numbers in test environment.'))
  if (reciepients.length > 1000) return next(new AppError(400, "A Maximum of 1000 reciepients are required"))

  if (req?.body?.from) {
    const q = (await getSpecificSenderId(req?.body?.from, sms_type))?.toJSON();

    if (!q) {
      return next(new AppError(400, `Sender, '${req?.body?.from}', not approved or valid.`))
    }

    if (!q?.isGeneral && !q?.isPublic) {
      if (q?.accountId !== req?.user?.id) {
        return next(new AppError(400, `Sender, '${req?.body?.from}', not approved for type '${sms_type}'.`))
      }
    }

    sender = req?.body?.from;


  } else {
    const spec = DEFAULT_senderIds.find((item) => item.type == sms_type);
    // console.log("spec:::", spec)
    sender = spec?.sender;
  }


  if (req?.user?.islive) {

    user_bucket_rates = await getUserSmsRates(user_id, sms_type)
    if(user_bucket_rates.length < 1){
      return next(new AppError(402, BALANCE_RESPONSES.live));
    }

    const response_r = calculateRatesPerReciepient(sms_type, reciepient_network, user_bucket_rates)

    // console.log("respons_r:::",response_r)

    if (!response_r.balance_sufficient) {
      return next(new AppError(402, BALANCE_RESPONSES.live));
    }

    reciepient_network = response_r.reciepients
    // console.log("respons_r:::",reciepient_network)

    live_balance_update_list = response_r.bucket_update


  } else {

    limit = req?.app?.app?.limit ? req?.app?.app?.limit : 0;
    testCost = Number(reciepients.length)


    // console.log("limit:::", limit)
    if (limit <= 0) {
      return next(new AppError(402, BALANCE_RESPONSES.test));
    } else if (totalCost > limit) {
      return next(new AppError(400, "Test number length exceeds remaining trial unit."))
    }
  }

  const sid = req?.body?.sid ? req?.body?.sid : genReference(randToken.generate(4, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890"), SMS_MT_USE_CASES_UID.BULK_SMS, "", 10);

  console.log("reciepient::::", reciepients)
  const response = await sendMessageV2(SMSC_V2_SYSTEM_ID[sms_type].sys_id, sender, reciepients, req?.body?.message, "bulk");
  // console.log("bulkSend :::: response ::::", response);
  let up_d
  if (!response[1]) {


    up_d = reciepient_network.map((reciepient, index) => {
      return {
        sid: sid,
        to: reciepient.msisdn,
        status: "failed",
        type: APP_TYPES.BULK_SMS,
        from: sender,
        islive: req.user.islive,
        accountId: user_id,
        ratePerSMS: 1,
        // ratePerSMS: req.user.islive ? reciepient.rate : 1,
        uAID: req?.app?.app?.id,
        originBucketId:reciepient.originBucketId,
        sms_type:sms_type,
        // network:network,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toISOString().split('T')[1],
      }
    })
    // console.log()
    await bulkUploadSMS(up_d)
    return next(new AppError(400, response[0]))
}

res.status(200).json({ "msg": "", "status": "success", "data": { sid } })

  // // maps each response id to the specific phone number and does a bbulk upload
const promise_list = []

try {

    r_ids = response[0].message_id

    // let up_d

    up_d = reciepient_network.map((reciepient, index) => {
      return {
        sid: sid,
        to: reciepient.msisdn,
        rid: r_ids[index],
        status: "pending",
        type: APP_TYPES.BULK_SMS,
        from: sender,
        islive: req.user.islive,
        accountId: user_id,
        ratePerSMS: req.user.islive ? reciepient.rate : 1,
        sms_type:sms_type,
        // ratePerSMS: 1,
        originBucketId:reciepient.originBucketId,
        uAID: req?.app?.app?.id,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toISOString().split('T')[1],
      }
    }
    )

    promise_list.push(bulkUploadSMS(up_d))

    if (response[1] && req?.user?.islive) {
      console.log("live_balance_update_list:;;::::", live_balance_update_list)

      live_balance_update_list.map((update_item) => {

        promise_list.push(deductUserBalanceLive(user_id, update_item.param, update_item.ammount_used, update_item.id))
      })
      // await deductUserBalanceLive(user_id, totalCoest)
      // add transaction Id to the buslk sms history
    } else if (response[1] && !req?.user?.islive) {
      promise_list.push(deductUserBalanceTest(user_id, APP_TYPES.BULK_SMS, testCost))
    }
    const pr_rep = await Promise.allSettled(promise_list)
    pr_rep.forEach((item, index) => {
      console.log(`::::bulkSMS:: ${index} :::status::::`)
      console.log(item.status)
      console.log(`::::bulkSMS::${index}:::reason::::`)
      console.log(item.reason)
      // console.log(`::::bulkSMS::${index}::value::::`)
      // console.log(item.value)
    })
    console.log("::::::::p")

} catch (error) {
  console.log("error:::bulksend::::", error)
}
})

exports.bulkSendLmdb = catchAsync(async (req, res, next) => {
// console.log("user ===> ", req.user)
// console.log("\n")
// console.log("app=>" ,req.app)

//   console.log("bulkSend :::: body ::::", req?.body);

  const user_id = req?.user?.id
  const missing = pExCheck(req?.body, [P.message, P.to, P.type])
  
  if (missing?.length > 0) {
    return next(new AppError(400, `Missing fields: ${missing.toString()}`));
  }

  // const isType = req?.body?.type ? true : false

  let reciepients = req.body.to;
  // let sms_type = "promotional"
  let sender  // = "BILRONKP"
  let reciepient_network = []
  // let reciepients_
  const sms_type = req?.body?.type
  let user_bucket_rates
  let totalCost = 0
  let testCost = 0
  let smsRate = 1 // by default for test.
  let live_balance_update_list = []


  if (!Array.isArray(req.body.to)) {
    reciepients = reciepients.split(",");
  }
  let allow_break = false
  try {
    reciepients?.forEach((reciepient, index) => {
      let msisdn = formatContact(reciepient, "234")
      reciepients[index] = msisdn
      network = getNetwork(reciepient)
      if(!network){
        allow_break = true
        return next(new AppError(400, `Invalid number: ${reciepient}.`))
      }

      reciepient_network.push(
        {
          msisdn: msisdn,
          network: network,
        }
      )
    })


    console.log("bulkSend :::: reciepients ::::", reciepient_network);
  } catch (error) {
    console.log("bulkSend :::: ERROR 1 ::::", error);
  }

  if (allow_break){
    return
  }

  // console.log("reciepient:::::ERER:::",reciepient_r)

  if (!req.user.islive && reciepients.length > 5) return next(new AppError(400, 'You can only send to 5 numbers in test environment.'))
  if (reciepients.length > 1000) return next(new AppError(400, "A Maximum of 1000 reciepients are required"))

  if (req?.body?.from) {
    const q = (await getSpecificSenderId(req?.body?.from, sms_type))?.toJSON();

    if (!q) {
      return next(new AppError(400, `Sender, '${req?.body?.from}', not approved or valid.`))
    }

    if (!q?.isGeneral && !q?.isPublic) {
      if (q?.accountId !== req?.user?.id) {
        return next(new AppError(400, `Sender, '${req?.body?.from}', not approved for type '${sms_type}'.`))
      }
    }

    sender = req?.body?.from;


  } else {
    const spec = DEFAULT_senderIds.find((item) => item.type == sms_type);
    // console.log("spec:::", spec)
    sender = spec?.sender;
  }


  if (req?.user?.islive) {

    user_bucket_rates = await getUserSmsRates(user_id, sms_type)
    if(user_bucket_rates.length < 1){
      return next(new AppError(402, BALANCE_RESPONSES.live));
    }

    const response_r = calculateRatesPerReciepient(sms_type, reciepient_network, user_bucket_rates)

    // console.log("respons_r ===> ",response_r)

    if (!response_r.balance_sufficient) {
      return next(new AppError(402, BALANCE_RESPONSES.live));
    }

    reciepient_network = response_r.reciepients
    // console.log("respons_r:::",reciepient_network)

    live_balance_update_list = response_r.bucket_update


  } else {

    limit = req?.app?.app?.limit ? req?.app?.app?.limit : 0;
    testCost = Number(reciepients.length)


    // console.log("limit:::", limit)
    if (limit <= 0) {
      return next(new AppError(402, BALANCE_RESPONSES.test));
    } else if (totalCost > limit) {
      return next(new AppError(400, "Test number length exceeds remaining trial unit."))
    }
  }

  const sid = req?.body?.sid ? req?.body?.sid : genReference(randToken.generate(4, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890"), SMS_MT_USE_CASES_UID.BULK_SMS, "", 10);

  console.log("reciepient::::", reciepients)
  const response = await sendMessageV2(SMSC_V2_SYSTEM_ID[sms_type].sys_id, sender, reciepients, req?.body?.message, "bulk");
  // console.log("bulkSend :::: response ::::", response);
  let up_d
  if (!response[1]) {


    up_d = reciepient_network.map((reciepient, index) => {
      return {
        sid: sid,
        to: reciepient.msisdn,
        status: "failed",
        type: APP_TYPES.BULK_SMS,
        from: sender,
        islive: req.user.islive,
        accountId: user_id,
        ratePerSMS: 1,
        // ratePerSMS: req.user.islive ? reciepient.rate : 1,
        uAID: req?.app?.app?.id,
        originBucketId:reciepient.originBucketId,
        sms_type:sms_type,
        // network:network,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toISOString().split('T')[1],
      }
    })
    // console.log()
    await bulkUploadSMS(up_d)
    return next(new AppError(400, response[0]))
}

res.status(200).json({ "msg": "", "status": "success", "data": { sid } })

// maps each response id to the specific phone number and does a bbulk uploa
const promise_list = []

try {
    const lmdb_data = []


    r_ids = response[0].message_id

    up_d = reciepient_network.map((reciepient, index) => {
      lmdb_data.push(
        {
        sid: sid,
        to: reciepient.msisdn,
        rid: r_ids[index],
        status: "pending",
        type: APP_TYPES.BULK_SMS,
        from: sender,
        islive: req.user.islive,
        accountId: user_id,
        ratePerSMS: req.user.islive ? reciepient.rate : 1,
        sms_type:sms_type,
        // ratePerSMS: 1,
        originBucketId:reciepient.originBucketId,
        uAID: req?.app?.app?.id,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toISOString().split('T')[1],
        webhook: req?.app?.app?.webhook,
        [P.live_secret_key]: req.user.live_secret_key,
        [P.test_secret_key]: req.user.test_secret_key
      }
      )

      return {
        sid: sid,
        to: reciepient.msisdn,
        rid: r_ids[index],
        status: "pending",
        type: APP_TYPES.BULK_SMS,
        from: sender,
        islive: req.user.islive,
        accountId: user_id,
        ratePerSMS: req.user.islive ? reciepient.rate : 1,
        sms_type:sms_type,
        // ratePerSMS: 1,
        originBucketId:reciepient.originBucketId,
        uAID: req?.app?.app?.id,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toISOString().split('T')[1],
      }
    }
    )

    promise_list.push(bulkUploadSMS(up_d))

    await bulkInsertSms(lmdb_data)

    if (response[1] && req?.user?.islive) {
      console.log("live_balance_update_list:;;::::", live_balance_update_list)

      live_balance_update_list.map((update_item) => {

        promise_list.push(deductUserBalanceLive(user_id, update_item.param, update_item.ammount_used, update_item.id))
      })
      // await deductUserBalanceLive(user_id, totalCoest)
      // add transaction Id to the buslk sms history
    } else if (response[1] && !req?.user?.islive) {
      promise_list.push(deductUserBalanceTest(user_id, APP_TYPES.BULK_SMS, testCost))
    }
    const pr_rep = await Promise.allSettled(promise_list)
    pr_rep.forEach((item, index) => {
      console.log(`::::bulkSMS:: ${index} :::status::::`)
      console.log(item.status)
      console.log(`::::bulkSMS::${index}:::reason::::`)
      console.log(item.reason)
      // console.log(`::::bulkSMS::${index}::value::::`)
      // console.log(item.value)
    })
    console.log("::::::::p")

} catch (error) {
  console.log("error:::bulksend::::", error)
}

// return res.status(200).json({"msg": "working"})
})

exports.setupBulkSMSService = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id
  const slug = APP_TYPES.BULK_SMS
  const not_required = pInCheck(req?.body, [P.webhook])
  if (not_required?.length > 0) {
    return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`))
  }
  const valid_ = BULKSMSSettingValidator.validate(req?.body)
  if (valid_?.error) {
    return next(new AppError(400, valid_?.error?.message.replace(/['"]/g, '')))
  }
  const isAlreadyenabled = isServiceEnabled(user_id, slug)
  if (isAlreadyenabled) {
    return next(new AppError(400, `${slug.toUpperCase()} already enabled`))
  }
  const body = {
    webhook: req?.body?.webhook,
    // meta:{digit:req?.body?.digit ?? DEFAULT_OTP_LENGTH},
    slug,
    accountId: user_id
  }
  // req.body.accountId = req?.user?.id
  await createApp(body)
  return res.status(200).json({ "msg": "Service Enabled", status: "success" })
})

exports.updateBulkService = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id

  const not_required = pInCheck(req?.body, [P.webhook])

  if (not_required?.length > 0) {
    return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`))
  }

  const valid_ = BULKSMSSettingValidator.validate(req.body)
  if (valid_?.error) {
    return next(new AppError(400, `${valid_.error.message}`))
  }

  const update = await updateSpecApp(user_id, slug, update_body)

  if (!update[0]) {

    return next(new AppError(304, "No update made"))
  }
  return res.status(200).json({ "msg": "OTP service settings updated updated", "status": "success" })

})

exports.enableDisable = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id
  const { status } = req?.body


  if (!status) {
    return next(new AppError(400, "Missing fields: status"))
  }

  const isEnabled = status == 'enabled' ? true : false

  const update = await updateSpecApp(user_id, slug, { isEnabled })
  if (!update[0]) {

    return next(new AppError(304, "No update made"))
  }
  return res.status(200).json({ "msg": "OTP service settings updated updated", "status": "success" })

})

exports.getBalance = catchAsync(async (req, res, next) => {
  if (!req?.user?.islive) return next(new AppError(403, 'Kindly use your live credentials.'));
  balance = req.user.balance
  res.status(200).json({ status: 'success', msg: 'Bulk SMS Unit Balance', data: balance ?? 0.0 });
});

exports.schedule = catchAsync(async (req, res, next) => {

  const user_id = req.user?.id;

  const missing = pExCheck(req.body, [P.from, P.message, P.scheduled_date, P.type]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields: from, message, to, type or scheduled_date'));

  const to_missing = !req.body.to && !req.body.label_id;

  if (to_missing) {
    return next(new AppError(400, "reciepients(to) or label_id required"));
  }

  if (!req?.user?.islive && req?.app?.limit?.bulk_sms_trial_limit <= 0) {
    return res.status(400).json({ "msg": "Trial limit reached" })
  }

  const tok9ja = [];
  const mnos = [];

  let reciepients = req.body.to;

  if (!Array.isArray(req.body.to)) {
    reciepients = reciepients.split(",");
  }

  if (!req?.user?.islive && reciepients.length > 5) return next(new AppError(400, 'You can only send to 5 numbers in test environment.'))

  reciepients.forEach((item) => {

    if (!req?.user?.islive) {
      if (!req?.account?.msisdns.includes(formatContact(item.trim()))) return next(new AppError(400, 'You can only send to your registered numbers in test environment.'))
    }

    if (isTOK9JA(item)) {
      tok9ja.push(formatContact(item.trim()));
    } else {
      mnos.push(formatContact(item.trim()));
    }
  });
  const sender_q = await usableSenderIds({ "accountId": user_id, "sender": req.body.from, "status": P.sender_id_status_approved })

  if (!sender_q.includes(req.body.from)) {
    return next(new AppError(400, "Selected sender not approved or valid."))
  }
  let newBalance
  if (req?.user?.islive) {
    const unitPerSMS = 1;
    const totalCost = mnos.length * unitPerSMS; // Only charging for MNO numbers and not tok9ja
    const currentBalance = req?.user?.bulk_sms_unit ?? 0;
    newBalance = currentBalance - totalCost;

    if (totalCost > currentBalance) return next(new AppError(402, 'Insufficient unit. Kindly topup.'));
  } else if (req?.app?.limit?.bulk_sms_trial_limit ?? 0 <= 0) {
    return next(new AppError(400, 'Trial limit reached.'))
  }

  let schedule_data = {
    accountId: user_id,
    mnos: mnos.toString(),
    tok9ja: tok9ja.toString(),
    message: req.body[P.message],
    to_be_scheduled: true,
    is_scheduled: false,
    scheduled_time: req.body[P.scheduled_date],
    islive: req?.user?.islive,
    type: req?.body?.type.toLowerCase(),
    from: req?.body?.from
  }

  await upload_bulk_sms(schedule_data);
  if (req?.user?.islive) {
    await updateAccount({ id: user_id }, { "bulk_sms_unit": newBalance })
  } else {
    await updateAccount({ id: user_id }, { "bulk_sms_trial_limit": req?.app?.limit?.bulk_sms_trial_limit - 1 })
  }

  res.status(200).json({ "msg": "Message Scheduled" });
})

exports.calculate_price = catchAsync(async (req, res, next) => {
  const units = req.body.units
  const price_per_unit = calculate_discount(units)
  const total = (price_per_unit * units) + SMS_PRICING.TRX_FEE
  return res.status(200).json({
    total, price_per_unit, trx_fee: SMS_PRICING.TRX_FEE
  });
});

exports.history = catchAsync(async (req, res, next) => {

  // const page = Number(req.query.page) || 1;
  const { id } = req?.user
  const { page, start, stop } = req?.query
  let startTime, stopTime
  let query = `accountId = '${id}' AND type = '${APP_TYPES.BULK_SMS}'`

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

  const history_ = await getSMSHistory(query, PAGE_FETCH_LIMIT, skip)

  return res.status(200).json({ "status": "success", "data": history_, "msg": "fetched successfully" })
})

exports.insights = catchAsync(async (req, res, next) => {

  const user_id = req?.user?.id;
  const items = await bulk_sms_insights(user_id);
  const contacts = await getContacts(user_id);
  let insight_d = items.bulk_sms_histories[0].toJSON()
  let contact_count = 0
  contacts.forEach(item => { contact_count += item.numbers.length })
  insight_d.contacts = contact_count

  return res.json({ "data": insight_d })
})

exports.selectTemplate = catchAsync(async (req, res, next) => {

})

exports.loogTablesData = catchAsync(async (req, res, next) =>{
  const q = lmdb_collections.user_service_info.get("234012000024979")
  // const q = lmdb_collections.smsHistory.get("1752424901134-18941546280783433")
  console.log("q ==> ", q)

  return res.status(200).json({data: q})
})
