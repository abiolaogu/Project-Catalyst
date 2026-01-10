const catchAsync = require('../helpers/catchAsync');
const { countUsersForPeriod, highestPayingUsers, totalDeliveryRate, getDailyTotals, getTotalCreditsPurchased } = require('../db/query/user');
const { success } = require('../helpers/statusCodes');
const { getSMSServicesTotals, getRevenueSMSServices } = require('../db/query/services');
const { APP_TYPES } = require('../helpers/consts');
const { getDailyTotalTransactions } = require('../db/query/transactions');
const { fetchMostUsedSenderIds, countApproved } = require('../db/query/senderId');
// const { countTemplateUsers } = require('../db/query/templates');
// const { countSenderIds } = require('../db/query/senderId');
// const { getSMSServicesTotals, getSenderIdMetrics } = require('../db/query/services');


exports.growthEngagement = catchAsync(async (req, res) => {
    const period = req.query?.period ?? 7

    const newUsers = await countUsersForPeriod(period)
    const active_users = await highestPayingUsers(8)

    // console.log("lssssss ===> ", active_users)
    const data = {
        usersOverTime: newUsers,
        activeUsers: active_users
    }

    return success(res, data, "Testing")
})

exports.getDeliveryRate = catchAsync(async (req, res) => {
    const startDate = new Date()
    const endDate = new Date(new Date().setDate(startDate.getDate() - 1000))

    const totals = await totalDeliveryRate()

    // const dt = await 

    const promises = await Promise.allSettled([
        getDailyTotals(APP_TYPES.SMS_CONTENT, endDate.toISOString().split("T")[0], startDate.toISOString().split("T")[0]),
        getDailyTotals(APP_TYPES.SMS_OTP, endDate.toISOString().split("T")[0], startDate.toISOString().split("T")[0]),
        getDailyTotals(APP_TYPES.BULK_SMS, endDate.toISOString().split("T")[0], startDate.toISOString().split("T")[0])
    ])

    const dt_content_line = promises[0].value
    const dt_otp_line = promises[1].value
    const dt_bulk_line = promises[2].value

    const dt_content_bar = dt_content_line.reduce((sum, item) => sum + Number(item.count), 0)
    const dt_otp_bar = dt_otp_line.reduce((sum, item) => sum + Number(item.count), 0)
    const dt_bulk_bar = dt_bulk_line.reduce((sum, item) => sum + Number(item.count), 0)




    return success(res, { total_deliv_rate: totals, lineGraph: { "SMS OTP": dt_otp_line, "SELF HOSTED": dt_content_line, "bulk SMS": dt_bulk_line }, barGraph: { "SMS OTP": dt_otp_bar, "SELF HOSTED": dt_content_bar, "bulk SMS": dt_bulk_bar } }, "")

})

exports.senderIdAnalytics = catchAsync(async (req, res) => {
    const [mostUsed, approved] = await Promise.allSettled([fetchMostUsedSenderIds(), countApproved()])



    const data = {
        mostUsed:mostUsed.value,
        totalApproved: approved.value
    }

    return success(res, data, "Fetched")
})

exports.revCredits = catchAsync(async (req, res) => {
    const total = (await getTotalCreditsPurchased())[0]
    const top3 = await highestPayingUsers(3)

    return success(res, {
        "total_purchased": total.totalAmount,
        "top_buyers": top3
    }, "msg")
})

exports.revCreditsGraph = catchAsync(async (req, res) => {
    const period = req.query?.period ?? 7

    const endDate = new Date()

    const startDate = new Date( new Date().setDate(endDate.getDate()-period))

    const data = await getDailyTotalTransactions(startDate.toISOString().split("T")[0], endDate.toISOString().split("T")[0])

    return success(res, data, "msg")
})

exports.revCreditsBar = catchAsync(async (req, res) => {
    const [bulk_sms, sms_otp, sms_content ] = await Promise.allSettled([getRevenueSMSServices(APP_TYPES.BULK_SMS), getRevenueSMSServices(APP_TYPES.SMS_OTP), getRevenueSMSServices(APP_TYPES.SMS_CONTENT)])


    return success(res, {
        bulk_sms: bulk_sms.value[0].total,
        sms_otp: sms_otp.value[0].total,
        sms_content: sms_content.value[0].total
    }, "")
})