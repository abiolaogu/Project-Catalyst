const fetch = require('node-fetch');

const catchAsync = require('../helpers/catchAsync');
const { getDateTime } = require('../helpers/utils');
const { incKeepAliveCount, updateRing } = require('../db/numpool/numPoolQuery');
const { NUMPOOL_RING_UPDATES, CALL_STATUS, FLASH_CALL_ACCT_SID, FLASH_CALL_ACCT_TOKEN } = require("../helpers/consts");
const { getNetwork } = require('../helpers/cronJobs');

// exports.keepAlive = catchAsync(async (req, res, next) => {
//   res.sendStatus(req.body?.clients ? 200 : 405);
//   console.log(req.body);

//   const dests = {
//     mtn: ['2349131536409', '2349131428511', '2349131650528'],
//     airtel: [''],
//   };

//   const index = {
//     mtn: 0,
//     airtel: 0,
//   };

//   const clients = !Array.isArray(req.body.clients) ? [req.body.clients] : req.body.clients;

//   for (let i = 0; i < clients.length; i++) {
//     try {
//       const x = index[clients[i].network];
//       console.log('x', x);
//       const dest = dests[clients[i].network][x];
//       console.log('dest', dest);
//       if (dest) {
//         fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls.json`, {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//           body: new URLSearchParams({
//             From: clients[i].client,
//             To: `sip:${dest}@102.223.255.3:5060`,
//             Url: `https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/visual-designer/services/apps/APa41bb66960044df88d481f7c70da0df6/controller`,
//             StatusCallbackEvent: 'initiated,ringing,answered,completed,busy,canceled,failed,no-answer',
//             StatusCallbackMethod: 'POST',
//             StatusCallback: 'http://102.217.214.2:9000/flash-call/callback',
//           }),
//         });
//         index[clients[i].network]++;
//       }
//     } catch (err) {
//       console.log(err);
//     }
//     console.log('index', index);
//   }

//   clients.forEach(client => {

//   });
// });

exports.callback = catchAsync(async (req, res, next) => {
  // res.sendStatus(200);
  // console.log(`--------------------keepAlivecontroller------------------`);
  // console.log('flashCallcontroller', 'callback', req.body.CallStatus);

  // fetch('https://api.tok9ja.com/client/keep-alive/callback', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' }, 
  //   body: JSON.stringify({ client: req.body.From, status: req.body.CallStatus }),
  // });
  const q = await incKeepAliveCount(req.body.From, getDateTime());
  // if(req.body.CallStatus == 'initiated') {

  // console.log('incKeepAliveCount', q);
  // }
  // console.log(req.body.То)
  // console.log (getNetwork(req.body.То))
  if (req.body.CallStatus == "ringing") {
    // do an upload here to update the status of a call for keepalive which stops it from being retried.
    const To = req.body['To']; //Kindly leave like this
    const network = getNetwork(To);
    console.log("got ringing, proceed to terminating :::", network, ':::', To);
    const update = NUMPOOL_RING_UPDATES[network.toLowerCase()]
    await updateRing(update, req.body.From)

    try {
      setTimeout(()=>{
        fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${req.body.CallSid}.json`, {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({ Status: CALL_STATUS.CANCELED }),
        }).then(async resp => {
          
          console.log('keepaliveController', 'callback', "terminated", resp.status);
          if (resp.status != 200){console.log("txt:::", await resp.text())}
        }).catch(err => { });
      }, 2000)
      // fetch(`https://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${req.body.CallSid}.json`, {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
      //     'Content-Type': 'application/x-www-form-urlencoded',
      //   },
      //   body: new URLSearchParams({ Status: CALL_STATUS.CANCELED }),
      // }).then(async resp => {
        
      //   console.log('keepaliveController', 'callback', "terminated", resp.status);
      //   console.log("txt:::", await resp.text())
      // }).catch(err => { });
    } catch (error) { }
  }
});

exports.testCallback = catchAsync(async (req, res, next) => {
  res.sendStatus(200)

  if (req.body.CallStatus == "answered") {
    // log call in callhistory for outbound
  }


})