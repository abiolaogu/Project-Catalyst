const catchAsync = require('../helpers/catchAsync');
const { account_counts } = require('../db/query/user');
const { success } = require('../helpers/statusCodes');
const { countTemplateUsers } = require('../db/query/templates');
const { countSenderIds } = require('../db/query/senderId');
const { getSMSServicesTotals, getSenderIdMetrics } = require('../db/query/services');



exports.user_metrics_2 = catchAsync(async (req, res) =>{
  const total = await account_counts({})
  const total_active_users = await account_counts({is_blacklist: false})
  const resellerCount = await countTemplateUsers()
  const senderId = await countSenderIds({status: "pending"})
  return success(res, {total: total, active: total_active_users, resellerCount: resellerCount, senderId: senderId})
})

exports.service_metrics = catchAsync( async (req, res) =>{

  const SMS_services = await getSMSServicesTotals()
  // console.log(SMS_services)
  const data  = {
    "sms-otp":Number(SMS_services.otp),
    "bulk-sms":Number(SMS_services.bulk),
    "flash-call":0,
    "self-hosted": Number(SMS_services.mt)
  }
  return success(res, data, "fetched")
})

exports.senderId_metrics = catchAsync( async(req, res) =>{
  const metric = await getSenderIdMetrics()
  return success(res, metric, "")
})

