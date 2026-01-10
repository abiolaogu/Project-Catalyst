const fetch = require('node-fetch');
const randToken = require("rand-token");
const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');
const { pExCheck, formatContact, generateSignature, pInCheck, calculateRatesPerReciepient } = require('../helpers/utils');
const { logFlashCall, verifyFlashCall, getCallForRetry, increaseRetryCount, getFlashCall, updateServiceBalance, getFlashCallHistory, updateFlashCall, refundUserFlashCall, deductUserBalanceLive, getFlashCallForCallBack, topUpUserBalanceLive, deductUserBalanceTest, topUpUserBalanceTest, isServiceEnabled, createApp, updateSpecApp, getUserAppBySlug, rowCountForService, getUserSmsRates, getUSerSingleRate } = require('../db/base/query');
const { getNumFromPool } = require('../db/numpool/numPoolQuery');
const { FLASH_CALL_ACCT_SID, FLASH_CALL_APP_ID, FLASH_CALL_ACCT_TOKEN, FLASH_CALL_MIN_BALANCE, PAGE_FETCH_LIMIT, BR_PRODUCTS, CALL_STATUS, CLIENT_KEEP_ALIVE_RETRIAL_COUNT, CALL_PRICING, BALANCE_RESPONSES, APP_TYPES } = require('../helpers/consts');
const { FlashCallSettingValidator } = require('../helpers/validator');

const slug = APP_TYPES.FLASH_CALL

const flashCall = async (from, to) => {
  // console.log('Calling...', to);
  // ACa87e8b33d2fc44d72b6a32e72456c097
  // const resp = await fetch(`http://AC937891493934b2aaaba30661c84cc459:4be08342312df5f036f8dcb1d13fef49@sdp.brivas.io/restcomm/2012-04-24/Accounts/AC937891493934b2aaaba30661c84cc459/Calls.json`, {
  // const resp = await fetch(`http://${req.account.sdp_sid}:${req.account.sdp_token}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${req.account.sdp_sid}/Calls.json`, {
  // const resp = await fetch(`http://ACa87e8b33d2fc44d72b6a32e72456c097:4be08342312df5f036f8dcb1d13fef49@sdp.brivas.io/restcomm/2012-04-24/Accounts/ACa87e8b33d2fc44d72b6a32e72456c097/Calls.json`, {
  // return await fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json`, { // this is for live
  const main_url = process.env.NODE_ENV != "development" ? `https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json` : `http://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json`
  // console.log("main)url::", main_url)
  return await fetch(main_url, {

    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      From: from,
      To: `sip:${to}@102.223.255.3:5060`,
      Url: `http://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/visual-designer/services/apps/${FLASH_CALL_APP_ID}/controller`, //this is the original for flash call
      StatusCallbackEvent: 'initiated,ringing,answered,completed,busy,canceled,failed,no-answer',
      StatusCallbackMethod: 'POST',
      StatusCallback: `${process.env.BASE_URL}/flash-call/callback`,
    }),
  });
};

exports.retryFlashCall = () => {
  // console.log("flashCall::::running")
  let count = 0;

  const promise = async (arr) => {
    return new Promise(async (resolve, reject) => {
      arr.forEach(async log => {
        try {
          const resp = await flashCall(log.from_number, log.to_number);
          // console.log('Flash call', resp.status);
          if (resp.status == 200) {
            await increaseRetryCount(log.from_number, log.to_number, count);
            await updateFlashCall(log.from_number, log.to_number, "pending", new Date().toISOString().split('T')[0])
          }
          // console.log('RESP :::', resp.status);
        } catch (err) { }
      });
      resolve();
    });
  }

  const retry = async () => {
    const q = await getCallForRetry(new Date().toISOString().split('T')[0]);
    // console.log("q:::", q.length)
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

  retry()

  // const interval = setInterval(() => {
  //   retry();
  //   if (count >= 2) { clearInterval(interval) }
  // }, 15000);  
};

exports.setupFlashCall = catchAsync(async (req, res, next) => {
  // console.log("user::::", req?.user, slug)
  const user_id = req?.user?.id

  const not_required = pInCheck(req?.body, [P.webhook, P.digit])
  if (not_required?.length > 0) {
    return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`))
  }
  const valid_ = FlashCallSettingValidator.validate(req?.body)
  if (valid_?.error) {
    return next(new AppError(400, valid_?.error?.message.replace(/['"]/g, '')))
  }
  const exists = req?.user?.user_apps?.filter(item => { return item.slug == slug })


  if (exists?.length > 0) {
    return next(new AppError(400, `${slug.toUpperCase()} already setup`))
  }
  const body = {
    webhook: req?.body?.webhook,
    slug,
    accountId: user_id
  }
  await createApp(body)
  return res.status(200).json({ "msg": "Service Enabled", status: "success" })

})

// exports.enableDisableFlashCall  = catchAsync(async(req, res, next)=>{
//   const user_id = req?.user?.id
//   const {status} = req?.body

//   if (!status){
//     return next(new AppError(400, "Missing fields: status"))
//   }

//   const isEnabled = status == 'enabled' ? true : false

//   const update = await updateSpecApp(user_id, slug, {isEnabled})
//   if (!update[0]) {
//     return next(new AppError(304, "No update made"))
//   }
//   return res.status(200).json({ "msg": `Service ${status}`, "status": "success" }) 
// })

exports.updateFlashCallService = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id

  const not_required = pInCheck(req?.body, [P.webhook])

  if (not_required?.length > 0) {
    return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`))
  }

  const valid_ = FlashCallSettingValidator.validate(req.body)
  if (valid_?.error) {
    return next(new AppError(400, `${valid_.error.message}`))
  }

  const update = await updateSpecApp(user_id, slug, req?.body)

  if (!update[0]) {

    return next(new AppError(304, "No update made"))
  }

  return res.status(200).json({ "msg": "Webook updated", "status": "success" })
})

exports.getFlashCallSetting = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id
  const app = await getUserAppBySlug(user_id, slug)
  if (!app) {
    return next(new AppError(404, " "))
  }
  return res.status(200).json({ "status": "success", "msg": "flash call details found", "data": app })
})

exports.callback = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  // console.log(`--------------------flashCallcontroller------------------`);
  // console.log('flashCallcontroller', 'callback', req.body);
  try {
    let body_to_be_forwarded = {
      to: req?.body?.To,
      time: new Date().toISOString(),
    }
    const dateToday = new Date().toISOString().split('T')[0];
    const call = (await getFlashCallForCallBack(req?.body.From, body_to_be_forwarded.to, dateToday))?.toJSON()
    body_to_be_forwarded.sid = call?.sid
    const secret = call?.islive ? call?.account?.live_secret_key : call?.account?.test_secret_key
    // console.log("call_record::::", call)
    // console.log("secret::::", secret)

    // {
    //    to: '2348115776482',
    //    from: 'BR_PRO',
    //    time: '2024-09-18T15:26:05.534Z',
    //    status: 'expred',
    //    sid: 'BV233753772-7dht35-123458-QqdKhOLiLF'
    //  }

    const promise_list = []

    if (req.body.CallStatus == CALL_STATUS.RINGING || req.body.CallStatus == CALL_STATUS.ANSWERED) { //terminate the call via api
      console.log(`inside::::${req.body.CallStatus}:::::`)
      try {
        const main_url = process.env.NODE_ENV != "development" ? `https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${req.body.CallSid}.json` : `http://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${req.body.CallSid}.json`
        setTimeout(() => (

          fetch(main_url, {
            method: 'POST',
            headers: {
              'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({ Status: CALL_STATUS.CANCELED }),
          }).then(resp => {
            // console.log('flashCallcontroller', 'callback', resp.status);
          }).catch(err => { })
        ), 5000
        )
      } catch (error) {

      }

      body_to_be_forwarded.status = "success"

      promise_list.push(increaseRetryCount(req.body.From, req.body.To))
      promise_list.push(updateFlashCall(req.body.From, req.body.To, req.body.CallStatus, dateToday))

      if (call?.user_app?.webhook) {
        promise_list.push(fetch(call?.user_app?.webhook,
          {
            method: "POST",
            body: JSON.stringify(body_to_be_forwarded),
            headers: {
              "content-type": "application/json",
              "BR-X-Signature": generateSignature(secret, body_to_be_forwarded)
            }
          }
        ))
      }

    } else if (req.body.CallStatus == CALL_STATUS.BUSY) {
      promise_list.push(updateFlashCall(req.body.From, req.body.To, req.body.CallStatus, dateToday))
    } else if (req.body.CallStatus == CALL_STATUS.FAILED) {
      console.log(`inside::::${req.body.CallStatus}:::::`)
      // await updateFlashCall(req.body.From, req.body.To, req.body.CallStatus, dateToday);
      // const call = await getFlashCallForCallBack(req.body.From, req.body.To, dateToday)
      body_to_be_forwarded.status = "failed"
      promise_list.push(updateFlashCall(req.body.From, req.body.To, req.body.CallStatus, dateToday))
      try {
        // const promise_list = [updateFlashCall(req.body.From, req.body.To, req.body.CallStatus, dateToday), increaseRetryCount(req.body.From, req.body.To) ]
        // console.log(call?.retry_count)

        if ((call?.retry_count + 1) >= CLIENT_KEEP_ALIVE_RETRIAL_COUNT) {
          const call_rate = call?.ratePerCall ? call?.ratePerCall : CALL_PRICING.UNIT_PRICE
          if (call?.islive) {
            promise_list.push(topUpUserBalanceLive(call?.accountId, call_rate)) // update to account for test unit9
          } else {
            promise_list.push(topUpUserBalanceTest(call?.accountId, "flash-call"))
          }

          if (call?.user_app?.webhook) {
            promise_list.push(fetch(call?.user_app?.webhook,
              {
                method: "POST",
                body: JSON.stringify(body_to_be_forwarded),
                headers: {
                  "content-type": "application/json",
                  "BR-X-Signature": generateSignature(secret, body_to_be_forwarded)
                }
              }
            ))
          }
        }
      } catch (error) {
        console.log("callback::::flashcall:::failed:::", error)
      }
    }

    // console.log(promise_list)
    await Promise.allSettled(promise_list)
    // console.log("promise_responses", promise_responses)

  } catch (error) {
    console.log("error on flashcallCallback::::", error)
  }
});

exports.call = catchAsync(async (req, res, next) => {

  const missing = pExCheck(req.body, [P.to]);

  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));
  let user_bucket_rate
  let flash_cal_unit
  let f_c_u
  let user_balance

  if (!req?.user?.islive && !req?.account?.msisdns.includes(formatContact(req.body.to.trim()))) return next(new AppError(400, 'You can only send to your registered numbers in test environment.'))
  
  if(req?.user?.islive){

    // update this logic to  something similar for sms calculation

    user_bucket_rate = await getUSerSingleRate(req?.user?.id)
    if(!user_bucket_rate){
      return next(new AppError(402, BALANCE_RESPONSES.live));
    }

    user_balance = user_bucket_rate.balance || 0.0

    flash_cal_unit = user_bucket_rate?.call_rates?.wallet?.flashCall ?? CALL_PRICING.UNIT_PRICE

    if ((user_balance <= FLASH_CALL_MIN_BALANCE) || (flash_cal_unit > user_balance) ) {
      return next(new AppError(402, BALANCE_RESPONSES.live))
    }

  }else {
    if (req?.app?.app?.limit <= 0) {
      return next(new AppError(402, BALANCE_RESPONSES.test))
    }
  }

  const q = await getNumFromPool(); //Get a random source number

  if (!q.result) return next(new AppError(500, 'Flash call error')); //If no number is returned from the pool

  const from = q.result.number;
  // const from  = "02013727930"
  // console.log('before call', from);
  const resp = await flashCall(from, req.body.to);
  // console.log("resp::::", resp)
  const sid = req?.body?.sid ? req?.body?.sid : randToken.generate(13, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890-")
  const ratePerCall = req?.user?.islive ? flash_cal_unit : req?.app?.app?.limit

  if (!resp.ok) {
    // console.log("reason::::", await resp.text())

    const d = {
      accountId: req?.user?.id,
      from_number: from,
      to_number: req.body.to,
      sid: sid,
      islive: req?.user?.islive,
      uAID: req?.app?.app?.id,
      status: "failed",
      ratePerCall: ratePerCall
    }
    await logFlashCall(d);

    return next(new AppError(400, "Unable to make flash call at current time"))
  }


  res.status(200).json({ status: 'success', msg: 'Flash call placed', data: { "sid": sid } });

  try {
    const d = {
      accountId: req?.user?.id,
      from_number: from,
      to_number: req.body.to,
      sid: sid,
      islive: req?.user?.islive,
      uAID: req?.app?.app?.id,
      ratePerCall: ratePerCall
    };

    await logFlashCall(d);

    if (req?.user?.islive) {
      await deductUserBalanceLive(req?.user?.id, P.balance, ratePerCall, user_bucket_rate.id);
    } else {
      await deductUserBalanceTest(req?.user?.id, "flash-call");
    }
  } catch (error) {
    console.log("error:::flashCall::: ", error)
  }
});

exports.verify = catchAsync(async (req, res, next) => {

  const missing = pExCheck(req.body, [P.to, P.otp]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));

  const q = await getFlashCall(req.user.id, req.body.to);
  // console.log(q);
  if (q.length != 1) return next(new AppError(400, 'Unknown call.'));

  if (!q[0].from_number.endsWith(req.body[P.otp])) return next(new AppError(400, 'Invalid OTP.'));

  await verifyFlashCall(req.user.id, q[0].from_number, req.body.to);

  res.status(200).json({ status: 'success', msg: 'OTP verified' });
});

exports.history = catchAsync(async (req, res, next) => {
  const { id } = req?.user
  const { page, start, status } = req?.query;
  let query = `accountId = '${id}'`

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


  const history = await getFlashCallHistory(query, PAGE_FETCH_LIMIT, skip)
  if (history.length < 1) {
    return next(new AppError(404, "No history Found"))
  }

  return res.status(200).json({ status: "success", data: history, msg: "Fetched successfully" })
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
  let default_query = `WHERE accountId = '${id}' AND  DATE_FORMAT(date, '%Y-%m-%d') > '${stopTime.toISOString().split("T")[0]}' AND DATE_FORMAT(date, '%Y-%m-%d') < '${startTime.toISOString().split("T")[0]}' `
  // console.log(default_query)
  const promises = [rowCountForService("flash_call_histories", default_query)]

  const delivered_query = default_query + ` AND (status="ringing" OR status = "busy")`

  promises.push(rowCountForService("flash_call_histories", delivered_query))

  const pending_query = default_query + ` AND status="initiated"`

  promises.push(rowCountForService("flash_call_histories", pending_query))

  const failed_query = default_query + ` AND status="failed"`

  promises.push(rowCountForService("flash_call_histories", failed_query))

  const [all, delivered, pending, failed] = await Promise.allSettled(promises)

  // console.log(`here:::: ${all.value}, ${delivered.value}, ${pending.value}, ${failed.value}`)
  const data = {
    delivered: delivered.value[0].count ? (delivered.value[0].count / all.value[0].count) * 100 : 0.0,
    pending: pending.value[0].count ? (pending.value[0].count / all.value[0].count) * 100 : 0.0,
    failed: failed.value[0].count ? (failed.value[0].count / all.value[0].count) * 100 : 0.0
  }
  const index_data = {
    delivered: delivered.value[0].count ?? 0.0,
    pending: pending.value[0].count ?? 0.0,
    failed: failed.value[0].count ?? 0.0,
    total: all.value[0].count
  }

  return res.status(200).json({ "msg": "fetched", data: { "percentages": data, index: index_data } })




})


// exports.test = catchAsync(async (req, res, next) =>{
//   const today = new Date()
//   startTime =  today.toISOString().split("T")[1].split("Z")[0];

//   stopTime = new Date(today.setMinutes(today.getMinutes() - 10)).toISOString().split("T")[1].split("Z")[0];

//   console.log(startTime, stopTime)

//   const z = await getFlashCallForRetry("02013700949", "2349122921254", "2024-09-06")

//   console.log("h::", z?.toJSON())

//   return res.status(200).json({"msg":"working"})
// })