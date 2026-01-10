
const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');
const { DEFAULT_OTP_LENGTH, SMS_PRICING, SMS_MT_USE_CASES_UID, PAGE_FETCH_LIMIT, SMSC_V2_SYSTEM_ID, APP_TYPES, BALANCE_RESPONSES, DEFAULT_senderIds } = require("../helpers/consts")
const { pExCheck, genReference, sendMessageV2, pInCheck, checkSlug, formatContact, calculateRatesPerReciepient } = require('../helpers/utils');

const randtoken = require('rand-token');
const { getUserAppBySlug, logSMSOtp, getSMSOtp, check_senderId, deductUserBalanceLive, deductUserBalanceTest, usableSenderIds, createApp, updateApp, updateSpecApp, getApp, isServiceEnabled, getSMSHistory, getSMSOTPHistory, rowCountForSMSService, rowCountForService, getSpecificSenderId, getUserSmsRates } = require('../db/base/query');
const randToken = require("rand-token");
const { SMSOTPSettingValidator } = require('../helpers/validator');
const { webhook } = require('./inboundCallController');
const { getNetwork } = require('../helpers/cronJobs');
// const { lmdb_collections } = require('../db/alternate');



let otpSentTimes = {}
const slug = APP_TYPES.SMS_OTP

exports.otp = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id
  const params_ = [P.to];

  const missing = pExCheck(req.body, params_);
  let sms_type = "transactional"
  let sender = SMSC_V2_SYSTEM_ID.transactional.sender

  if (missing.length != 0) return next(new AppError(400, `Missing fields: ${missing.toString()}.`));
  const numbers = req.body[P.to].split(",")
  if (numbers.length > 1) return res.status(406).json({ "msg": "Multiple numbers not acceptable." })

  if (req.account?.msisdns && !req.account?.msisdns.includes(req.body[P.to])) return next(new AppError(400, 'You can only send to your registered numbers in test environment.'));

  let reciepient = formatContact(req.body[P.to], "234")
  let live_balance_update_list
  

  network = getNetwork(reciepient)
  if(!network){
    return next(new AppError(400, `Invalid number: ${reciepient}.`))
  }
  let reciepient_network = {
    msisdn: reciepient,
    network: network,
  }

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
    // console.log(sms_type, reciepient_network, user_bucket_rates)
    const response_r = calculateRatesPerReciepient(sms_type, [reciepient_network], user_bucket_rates)

    // console.log("respons_r:::",response_r)

    if (!response_r.balance_sufficient) {
      return next(new AppError(402, BALANCE_RESPONSES.live));
    }

    reciepient_network = response_r.reciepients
    // console.log("respons_r:::",reciepient_network)

    live_balance_update_list = response_r.bucket_update


  } else {

    limit = req?.app?.app?.limit ? req?.app?.app?.limit : 0;
    testCost = 1


    // console.log("limit:::", limit)
    if (limit <= 0) {
      return next(new AppError(402, BALANCE_RESPONSES.test));
    } else if (totalCost > limit) {
      return next(new AppError(400, "Test number length exceeds remaining trial unit."))
    }
  }


  if (otpSentTimes[req?.body?.to]) {
    const currentTime = new Date().getTime();
    const twoMinutesInMs = 2 * 60 * 1000;
    if (otpSentTimes[req?.body?.to] && (currentTime - otpSentTimes[req?.body?.to]) < twoMinutesInMs) {
      const timeRemaining = Math.ceil((twoMinutesInMs - (currentTime - otpSentTimes[req?.body?.to])) / 1000);

      return next(new AppError(400, `Please wait ${timeRemaining} seconds before requesting a new OTP.`)) // { canRequest: false, message: `Please wait ${timeRemaining} seconds before requesting a new OTP.` };
    }
  }

  const otp = req.body?.otp ?? randtoken.generator().generate(parseInt(req.body?.digit ?? DEFAULT_OTP_LENGTH), "0123456789987654321097324340987776546");

  // change sender
  if (req?.user?.islive) {
    const app_name = req.body?.app_name ?? 'BRIVAS'; //"BRIVAS";

    req.body.message = `<#>${app_name}\n Use ${otp} for your verification.`;

  } else {

    req.body.message = `<#>TEST_BRIVAS\n Use ${otp} for your verification.`;
  }

  

  const up_data = {
    accountId: user_id,
    msg: otp,
    from: sender,
    to: reciepient,
    islive: req?.user?.islive,
    type: APP_TYPES.SMS_OTP,
    ratePerSMS: req.user.islive ? reciepient_network[0].rate : 1,
    originBucketId:reciepient_network[0].originBucketId,
    sms_type:sms_type,
    uAID: req?.app?.app?.id,
    date: new Date().toISOString().split('T')[0],
    time: new Date().toISOString().split('T')[1],
  }

  const sid = req?.body?.sid ? req?.body?.sid : genReference(randToken.generate(4, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890"), SMS_MT_USE_CASES_UID.OTP, "", 10)
  up_data.sid = sid

  const system_id = SMSC_V2_SYSTEM_ID[sms_type].sys_id

  if (!system_id) return next(new AppError(400, "Unable to process request at current time"))

  const response = await sendMessageV2(system_id, sender, up_data.to, req?.body?.message, "bulk");

  const promise_list= []

  if (response[1]) {

    res.status(200).json({ status: 'success', msg: 'SMS OTP sent', data: { sid: sid } });
    // console.log("response::::::",response[0])
    up_data.rid = response[0].message_id
    up_data.status = "pending"

    // console.log(up_data)
    // await logSMSOtp(up_data)

    promise_list.push(logSMSOtp(up_data))
    otpSentTimes[up_data.to] = new Date().getTime()

    // res.status(200).json({ status: 'success', msg: 'SMS OTP sent' });

  } else {

    up_data.status = "failed"

    // await logSMSOtp(up_data)
    promise_list.push(logSMSOtp(up_data))

    return next(new AppError(400, 'Request was not successful.'));
  }
  // console.log("updata:::",up_data)

  if (req?.user?.islive) {

    // await updateUserBalance(req?.user?.id , req?.user?.balance?.amount - req?.user?.rates?.otp)
      live_balance_update_list.map((update_item) => {

        promise_list.push(deductUserBalanceLive(user_id, update_item.param, update_item.ammount_used, update_item.id))
      })

  } else {
    live_balance_update_list.map((update_item) => {

      promise_list.push(deductUserBalanceTest(req?.user?.id, "sms-otp"))
    })
    
  }

  const pr_rep = await Promise.allSettled(promise_list)
    pr_rep.forEach((item, index) => {
      console.log(`::::SMS OTP:: ${index} :::status::::`)
      console.log(item.status)
      console.log(`::::SMS OTP::${index}:::reason::::`)
      console.log(item.reason)
      // console.log(`::::bulkSMS::${index}::value::::`)
      // console.log(item.value)
    })
    // console.log("::::::::p")

  // return res.status(200).json({ status: 'success', msg: 'SMS OTP sent' });
});

exports.verifyOtp = catchAsync(async (req, res, next) => {
  // console.log('verifySmsOtp', req.body);
  const missing = pExCheck(req.body, [P.to, P.otp]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));
  where_q = {
    "accountId": req.user.id,
    "to": req.body.to,
    // msg:req.body.otp,
    type: "sms-otp"
  }

  const q = await getSMSOtp(where_q);

  if (!q) return next(new AppError(400, 'No OTP history.'));

  if (q?.toJSON()?.msg != req?.body?.otp) {
    return next(new AppError(400, `Invalid OTP`))
  }
  return res.status(200).json({ status: 'success', msg: 'OTP verified' });

});

exports.setupOtpService = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id
  const slug = APP_TYPES.SMS_OTP
  const not_required = pInCheck(req?.body, [P.webhook, P.digit])
  if (not_required?.length > 0) {
    return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`))
  }
  const valid_ = SMSOTPSettingValidator.validate(req?.body)
  if (valid_?.error) {
    return next(new AppError(400, valid_?.error?.message.replace(/['"]/g, '')))
  }
  const isAlreadyenabled = await isServiceEnabled(user_id, slug)

  if (isAlreadyenabled) {
    return next(new AppError(400, `${slug.toUpperCase()} already enabled`))
  }
  const body = {
    webhook: req?.body?.webhook,
    meta: { digit: req?.body?.digit ?? DEFAULT_OTP_LENGTH },
    slug,
    accountId: user_id
  }
  // req.body.accountId = req?.user?.id
  try {
    await createApp(body)
    return res.status(200).json({ "msg": "Service Enabled", status: "success" });
  } catch (error) {
    res.status(400).json({ "msg": error.message, status: "error" })
  }


})

exports.getOtpSetting = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id
  const app = await getUserAppBySlug(user_id, slug)
  if (!app) {
    return res.status(400).json({ "status": "error", "msg": "SMS otp details found", "data": { webhook: " " } })
  }
  return res.status(200).json({ "status": "success", "msg": "SMS otp details found", "data": app })
})

exports.updateOTPService = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id

  const not_required = pInCheck(req?.body, [P.webhook, P.digit])

  if (not_required?.length > 0) {
    return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`))
  }

  const valid_ = SMSOTPSettingValidator.validate(req.body)
  if (valid_?.error) {
    return next(new AppError(400, `${valid_.error.message}`))
  }

  let meta = {}

  let update_body = {}
  if (req?.body?.webhook) {
    update_body.webhook = req?.body?.webhook
  }
  if (req?.body?.digit) {
    meta.digit = req?.body?.digit
    update_body.meta = meta
  }

  if (Object.keys(update_body).length === 0) {
    return res.status(200).json({ "status": "success", "msg": "OTP service settings are up to date" })
  }

  const update = await updateSpecApp(user_id, slug, update_body)
  if (!update) {
    return next(new AppError(400, "Unable to update OTP service settings"))
  }
  return res.status(200).json({ "status": "success", "msg": "OTP service settings updated" })
})


exports.history = catchAsync(async (req, res, next) => {
  const { id } = req?.user
  const { page, start, status } = req?.query
  let startTime
  let query = `accountId = '${id}' AND type = '${APP_TYPES.SMS_OTP}'`

  if (start) {
    startTime = new Date(new Date(start).setHours(0, 59, 60)).toISOString()
    query = query + ` AND DATE_FORMAT(date, '%Y-%m-%d') > '${startTime}'`
  }
  if (status) {
    query = query + ` AND status=${status}`
  }

  let skip = 0

  if (page) {
    skip = (Number(page) - 1) * PAGE_FETCH_LIMIT
  }

  const history = await getSMSOTPHistory(query, PAGE_FETCH_LIMIT, skip)
  if (history.length < 1) {
    return next(new AppError(404, "No history Found"))
  }

  return res.status(200).json({ status: "success", data: history, msg: "Fetched successfully" })
})

exports.testOTP = catchAsync(async (req, res, next) => {

  // console.log("req?.user:::", req?.user)

  const user_id = req?.user?.id

  let sms_type = "transactional"
  let sender = SMSC_V2_SYSTEM_ID.transactional.sender
  const digit = req?.body?.digit ?? DEFAULT_OTP_LENGTH
  const reciepient = req?.user?.phone_number

  if (!reciepient) {
    return next(new AppError(400, "Kindly add phone number to profile to make test."))
  }

  if (req?.app?.app?.limit <= 0) return next(new AppError(402, BALANCE_RESPONSES.test))

  // if (req?.user?.islive && req?.user?.balance < SMS_PRICING.UNIT_PRICE) return next(new AppError(402, BALANCE_RESPONSES.live))

  // if (req?.body?.from) {
  //   let sender_q = Array.isArray(req?.user?.senderIds) ? req?.user?.senderIds : null;

  //   if (!sender_q || sender_q.length < 1) {
  //     sender_q = await usableSenderIds({
  //       accountId: user_id,
  //       sender: req?.body?.from,
  //       status: P.sender_id_status_approved
  //     });
  //   }

  //   if (sender_q.length < 1) {
  //     return next(new AppError(400, "Selected sender not approved or valid for sending OTPs."))
  //   }
  //   sender = req?.body?.from
  //   sms_type = sender_q[0].type
  // }
  const senderId = await usableSenderIds({ isPublic: true })
  if (senderId?.length > 0) {
    sender = senderId[0]?.sender
  }


  const otp = randtoken.generator().generate(parseInt(digit), "0123456789987654321097324340987776546");

  // change sender


  req.body.message = `<#>TEST_BRIVAS\n Use ${otp} for your verification.`;


  const up_data = {
    accountId: user_id,
    msg: otp,
    from: sender,
    to: reciepient,
    islive: req?.user?.islive,
    type: APP_TYPES.SMS_OTP,
    ratePerSMS: req?.user?.rates?.otp,
    uAID: req?.app?.app?.id
  }

  const sid = req?.body?.sid ? req?.body?.sid : genReference(randToken.generate(4, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890"), SMS_MT_USE_CASES_UID.OTP, "", 10)
  up_data.sid = sid

  const system_id = SMSC_V2_SYSTEM_ID[sms_type].sys_id

  if (!system_id) return next(new AppError(400, "Unable to process request at current time"))

  const response = await sendMessageV2(system_id, sender, up_data.to, req?.body?.message, "bulk");

  if (response[1]) {

    res.status(200).json({ status: 'success', msg: 'SMS OTP sent', data: { sid: sid } });
    // console.log("response::::::",response[0])
    up_data.rid = response[0].message_id
    up_data.status = "pending"

    // console.log(up_data)
    await logSMSOtp(up_data)
    otpSentTimes[up_data.to] = new Date().getTime()

    // res.status(200).json({ status: 'success', msg: 'SMS OTP sent' });

  } else {

    up_data.status = "fail"

    await logSMSOtp(up_data)

    return next(new AppError(400, 'Request was not successful.'));
  }
  // console.log("updata:::",up_data)

  // if (req?.user?.islive) {

  //   // await updateUserBalance(req?.user?.id , req?.user?.balance?.amount - req?.user?.rates?.otp)
  //   await deductUserBalanceLive(req?.user?.id, Number(req?.user?.rates?.otp))
  // } else {

  await deductUserBalanceTest(req?.user?.id, "sms-otp")
  // }
})

exports.performanceMetricPercentages = catchAsync(async (req, res, next) => {
  const id = req?.user?.id
  let { span } = req?.query



  if (!span) {
    span = 7
  }
  const startTime = new Date() //.toISOString()
  const stopTime = new Date(new Date().setDate(startTime.getDate() - span)) //new Date(startTime.getDate() - span)
  // console.log(startTime, stopTime)
  // stopTime
  let default_query = `WHERE accountId = '${id}' AND type = '${APP_TYPES.SMS_OTP}' AND  DATE_FORMAT(date, '%Y-%m-%d') > '${stopTime.toISOString().split("T")[0]}' AND DATE_FORMAT(date, '%Y-%m-%d') < '${startTime.toISOString().split("T")[0]}' `
  // console.log(default_query)
  const promises = [rowCountForService("sms_histories", default_query)]

  const delivered_query = default_query + ` AND status="delivered"`

  promises.push(rowCountForService("sms_histories", delivered_query))

  const pending_query = default_query + ` AND status="pending"`

  promises.push(rowCountForService("sms_histories", pending_query))

  const failed_query = default_query + ` AND status="failed"`

  promises.push(rowCountForService("sms_histories", failed_query))

  const [all, delivered, pending, failed] = await Promise.allSettled(promises)

  // console.log(`here:::: ${all.value[0]}`)
  const data = {
    delivered: delivered.value[0].count ? (delivered.value[0].count / all.value[0].count) * 100 : 0.0,
    pending: pending.value[0].count ? (pending.value[0].count / all.value[0].count) * 100 : 0.0,
    failed: failed.value[0].count ? (failed.value[0].count / all.value[0].count) * 100 : 0.0
  }
  const index_data = {
    delivered: delivered.value[0].count ?? 0.0,
    pending: pending.value[0].count ?? 0.0,
    failed: failed.value[0].count ?? 0.0,
    total: all.value[0].count ?? 0.0
  }

  return res.status(200).json({ "msg": "fetched", data: { "percentages": data, index: index_data } })

  // query  = query + ` AND `

  // }

  // if (stop) {
  // stopTime = new Date(new Date(stop).setHours(0, 59, 60)).toISOString()
  // query  = query + ` AND DATE_FORMAT(date, '%Y-%m-%d') > '${stopTime}' `
  // }


})