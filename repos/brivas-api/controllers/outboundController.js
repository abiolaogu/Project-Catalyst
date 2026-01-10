const fetch = require('node-fetch');

const catchAsync = require('../helpers/catchAsync');

const { CALL_STATUS } = require('../helpers/consts');
const { updateOutboundCall, updateSpecOutboundDuration, logOutboundCallStart } = require('../db/tok9ja/tok9jaPlusQuery');
const { formatContactReverse } = require("../helpers/utils")


exports.callback = catchAsync(async (req, res, next) => {
  try {
    res.sendStatus(200);

    // const dateToday = new Date().toISOString().split('T')[0];

    if (req.body.CallStatus == CALL_STATUS.BUSY) {

    } else if (req.body.CallStatus == CALL_STATUS.FAILED) {
      const update = {
        // start_time: new Date().toISOString(),
        call_status: req.body.CallStatus,
      }
      await updateOutboundCall(update, { call_sid: req.body.CallSid });

    } else if (req.body.CallStatus == CALL_STATUS.ANSWERED) {
      console.log('outboundController---------------', req.body, '--------------outboundController');
      try {
        let update = {
          start_time: new Date().toISOString(),
          call_status: req.body.CallStatus,
        }
        const uq = await updateOutboundCall(update, { call_sid: req.body.CallSid })

        if (!uq[0]) {
          update.call_sid = req?.body?.CallSid,
            update.msisdn = req?.body?.From
          update.dest = req?.body?.To
          update.date = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' })).toISOString().split("T")[0]
          await logOutboundCallStart(update)
        }


        await updateSpecOutboundDuration(formatContactReverse(req.body?.To), formatContactReverse(req.body?.From))
      } catch (error) {

        console.log("Outbound error:::::answered::::", error)
      }
    } else if (req.body.CallStatus == CALL_STATUS.COMPLETED) {
      const update = {
        // start_time:new Date().toISOString(),
        call_status: req.body.CallStatus,
      }
      await updateOutboundCall(update, { call_sid: req.body.CallSid })
    } else if (req.body.CallStatus == CALL_STATUS.RINGING) {
      try {
        const update = {
          call_status: req.body.CallStatus,
        }
        await updateOutboundCall(update, { call_sid: req.body.CallSid })

      } catch (error) {
        console.log("error on ringing::: ", error)
      }
    }
  } catch (error) {
    console.log('outboundController', 'callback', 'error', error.message);
  }
});