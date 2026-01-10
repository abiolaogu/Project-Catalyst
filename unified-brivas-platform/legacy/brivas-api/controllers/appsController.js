const catchAsync = require('../helpers/catchAsync');
const { createApp, updateApp, isServiceEnabled, updateSpecApp, getUserAppBySlug, rowCountForService } = require('../db/base/query');
const { checkSlug, pExCheck } = require('../helpers/utils');
const { APP_TYPES_LIST, APP_TYPES } = require('../helpers/consts');
const { appCreationValidator, appUpdateValidator } = require('../helpers/validator');
const AppError = require('../helpers/appError');
const P = require("../helpers/params")

exports.ivrWebhook = catchAsync(async (req, res, next) => {
  console.log(req.body);
  res.sendStatus(200);
});


// how app creation will work...
// 1. enable service
// 2. callbacks are optional
// 3. if callbacks exist, forward status to callbacks
// 4. if not, skip


exports.enableService = catchAsync(async (req, res, next) => {
  // console.log(req?.user)
  // P.slug,webhook
  // req?.apps

  const valid_ = appCreationValidator.validate(req.body)
  // console.log(valid_)

  if (valid_?.error) {
    err = valid_.error.message
    return next(new AppError(400, err))

  }
  if (!APP_TYPES_LIST.includes(req?.body?.slug)) {
    return next(new AppError(400, `Invalid slug: ${req?.body?.slug}`))

  }

  if (checkSlug(req, req?.body?.slug)?.length > 0) {
    return next(new AppError(400, "Service already enabled"))

  }

  req.body.accountId = req?.user?.id
  await createApp(req.body)
  return res.status(200).json({ "msg": "Service Enabled", status: "success" })

})

exports.updateService = catchAsync(async (req, res, next) => {

  const valid_ = appUpdateValidator.validate(req.body)
  if (valid_?.error) {

    return next(new AppError(400, `${valid_.error.message}`))

  }
  const spec_app = req?.user?.user_apps ? checkSlug(req, req?.body?.slug) : []

  if (!spec_app) {

    return next(new AppError(400, `${req.body.slug} not enabled`))
  }
  let update = await updateApp(req?.user?.id, req?.body?.slug, req?.body?.webhook)
  console.log(update)

  if (!update[0]) {

    return next(new AppError(400, "No update made"))
  }
  return res.status(200).json({ "msg": "Webhook updated", "status": "success" })

})

exports.fetchServices = catchAsync(async (req, res, next) => {

})

exports.checkIfAppEnabled = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id
  const { slug } = req?.query
  if (!slug) {
    return next(new AppError(400, `Missing parameter: slug`))
  }
  let enabled = await isServiceEnabled(user_id, slug)
  if (!enabled){
    enabled = false
  }

  return res.status(200).json({"msg":"", "status":"success", "data":{service: slug, enabled: enabled}})

})

exports.enableDisable = catchAsync(async(req, res, next) =>{
  const user_id = req?.user?.id
  const missing = pExCheck(req?.body, [P.status, P.slug])
  
  

  if (missing?.length > 0){
    return next(new AppError(400, `Missing fields: ${missing.toLocaleString()}`))
  }
  const {status, slug} = req?.body

  const isAppExist = await getUserAppBySlug(user_id, slug)
  if (!isAppExist){
    return next(new AppError(400, "Kindly setup service to proceed."))
  }

  const isEnabled = status == 'enabled' ? true : false
  
  const update = await updateSpecApp(user_id, slug, {isEnabled})
  if (!update[0]) {
  
    return next(new AppError(304, "No update made"))
  }
  return res.status(200).json({ "msg": `${slug} service ${status}`, "status": "success" })
  
})

exports.getTotalPerformance = catchAsync(async (req, res, next) =>{
  const user_id = req?.user?.id
  let span = Number(req?.query?.span) || 7
  const today = new Date()
  const startTime = new Date(new Date().setDate(today.getDate() - span))

  
  

  const promises = [
    rowCountForService("flash_call_histories", `WHERE ${P.accountId} = "${user_id}" and (${P.status} = "canceled" OR ${P.status} = "ringing" ) AND  DATE_FORMAT(date, '%Y-%m-%d') > '${startTime.toISOString().split("T")[0]}'`),  //for success
    rowCountForService("sms_histories", `WHERE ${P.accountId} = "${user_id}" and ${P.type}="${APP_TYPES.SMS_OTP}" and ${P.status} = "delivered" AND  DATE_FORMAT(date, '%Y-%m-%d') > '${startTime.toISOString().split("T")[0]}'`),  // for success
    rowCountForService("flash_call_histories", `WHERE ${P.accountId} = "${user_id}" AND  DATE_FORMAT(date, '%Y-%m-%d') > '${startTime.toISOString().split("T")[0]}'`),  // for total succes  of sms
    rowCountForService("sms_histories", `WHERE ${P.accountId} = "${user_id}" and ${P.type}="${APP_TYPES.SMS_OTP}" AND  DATE_FORMAT(date, '%Y-%m-%d') > '${startTime.toISOString().split("T")[0]}' `), //  for total sucess of shell

    rowCountForService("sms_histories", `WHERE ${P.accountId} = "${user_id}" and ${P.type}="${APP_TYPES.SMS_CONTENT}" and ${P.status} = "delivered" AND  DATE_FORMAT(date, '%Y-%m-%d') > '${startTime.toISOString().split("T")[0]}'`),  // for success MT
    rowCountForService("sms_histories", `WHERE ${P.accountId} = "${user_id}" and ${P.type}="${APP_TYPES.SMS_CONTENT}" AND  DATE_FORMAT(date, '%Y-%m-%d') > '${startTime.toISOString().split("T")[0]}' `) //  for total sucess of MT
  ]

  const [flashCall_success, otp_success, flashCall_total, otp_total, mt_success, mt_total] = await Promise.allSettled(promises)
  

  const data = {
    "flash_call": (((flashCall_success.value[0].count / flashCall_total.value[0].count) * 100 ) || 0.0).toFixed(1), 
    "sms-otp": ((otp_success.value[0].count / otp_total.value[0].count) * 100 || 0.0 ).toFixed(1), 
    "sms-mt": (((mt_success.value[0].count / mt_total.value[0].count) * 100 ) || 0.0).toFixed(1)
  }

  return res.status(200).json({msg:"fetched", data, status:"success"})

})