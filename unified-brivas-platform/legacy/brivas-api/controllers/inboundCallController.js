const fetch = require('node-fetch');

const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');

const { getInboundCallWebhook } = require('../db/base/query');
const { pExCheck, validateClientSid } = require('../helpers/utils');
const { registerClient, assignClientToProduct } = require('./ocsController');
const { temp, temp2 } = require('../db/numpool/numPoolQuery');

exports.temp = catchAsync(async (req, res, next) => {
  try {
    const q = await temp();
    console.log('Q :::', q);
    q?.forEach(async el => {
      const q2 = await temp2(el?.number);
      console.log(q2);
    });
  } catch (error) {
    console.log('inboundCallController', 'temp', error);
  }
  res.sendStatus(200);
});

// exports.temp = catchAsync(async (req, res, next) => {
//   try {
//     //   const q = await temp();
//     //   console.log('Q :::', q);

//     // LIST SDP CLIENTS FOR TOK9JA
//     const resp = await fetch(`https://ACad0b9211242dde2a72cf17a5e8e57b70:ec9e400be64e44127aa7e673783d3165@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/ACad0b9211242dde2a72cf17a5e8e57b70/Clients.json`);
//     const json = await resp.json();
//     console.log('json.length', json.length);

//     // UPDATE TOK9JA CLIENTS' PASSWORD
//     const pwdNotChanged = [];
//     const pwdChanged = [];
//     json.forEach(async el => {
//       const updatePwd = await fetch(`https://ACad0b9211242dde2a72cf17a5e8e57b70:ec9e400be64e44127aa7e673783d3165@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/ACad0b9211242dde2a72cf17a5e8e57b70/Clients/${el.sid}.json`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//         body: new URLSearchParams({
//           Password: `${el.login}@tok9ja.com`
//         }),
//       });
//       console.log('updatePwd.status', el.login, updatePwd.status);
//       // if(updatePwd.status == 200 || updatePwd.status == 201) {
//       //   pwdChanged.push(el.login);
//       // } else {
//       //   pwdNotChanged.push(el.login);
//       // }
//     });

//     // const failedSDP = [];
//     // const failedOCS = [];
//     // const failedOCS2 = [];
//     // const failedTOPUP = [];
//     // const ocsCLIENTS = [];

//     // q.forEach(async i => {
//     //   // Create Client on SDP
//     //   const client = i.number;
//     //   const url = `https://AC92ec3e6fb79285884c625ff23f8e35f6:1e07dbc79bb4dedd0135c575fa1217d6@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/AC92ec3e6fb79285884c625ff23f8e35f6/Clients.json`;
//     //   const resp = await fetch(url, {
//     //     method: 'POST',
//     //     headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//     //     body: new URLSearchParams({
//     //       Login: client,
//     //       Password: `${client}@tok9japlus.com`,
//     //       VoiceApplicationSid: 'AP969116e2dd6043fdb34e13c2d5041e4e',
//     //     }),
//     //   });

//     //   if (resp.status == 200) {
//     //     //Create client on the OCS
//     //     const ocsResp = await registerClient(client);
//     //     if (ocsResp.status == 201) {
//     //       const ocsResp2 = await assignClientToProduct('Nigerian Rates', client);
//     //       if (ocsResp2.status != 201) failedOCS2.push(client);
//     //     } else {
//     //       failedOCS.push(client);
//     //     }
//     //   } else {
//     //     failedSDP.push(i);
//     //   }
//     // });

//     // 013720011
//     // 013720199

//     // // CREATE SDP, OCS CLIENT
//     // for (let i = 191; i <= 199; i++) { //11 to 199
//     //   const client = `013720${i < 100 ? `0${i}` : i}`;
//     //   const url = `https://AC92ec3e6fb79285884c625ff23f8e35f6:1e07dbc79bb4dedd0135c575fa1217d6@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/AC92ec3e6fb79285884c625ff23f8e35f6/Clients.json`;
//     //   const resp = await fetch(url, {
//     //     method: 'POST',
//     //     headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//     //     body: new URLSearchParams({
//     //       Login: client,
//     //       Password: `${client}@tok9japlus.com`,
//     //       VoiceApplicationSid: 'AP969116e2dd6043fdb34e13c2d5041e4e',
//     //     }),
//     //   });

//     //   if (resp.status == 200) {
//     //     //Create client on the OCS
//     //     const ocsResp = await registerClient(client);
//     //     if (ocsResp.status == 201) {
//     //       const ocsResp2 = await assignClientToProduct('S PBX RATES', client);
//     //       // console.log('ocsResp2.status', ocsResp2.status);
//     //       if (ocsResp2.status == 201) {
//     //         const xcxcx = await ocsResp2.json();
//     //         // console.log('xcxcx', xcxcx);
//     //         const topup = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/balanceManagement/v1/balanceAdjustment`, {
//     //           method: 'POST',
//     //           headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}`, 'Content-Type': 'application/json' },
//     //           body: JSON.stringify({
//     //             amount: {
//     //               units: 'cents',
//     //               amount: '2000',
//     //             },
//     //             product: {
//     //               id: xcxcx.id
//     //             }
//     //           }),
//     //         });
//     //         // console.log('topup.text', await topup.text());
//     //         if (topup.status != 204) failedTOPUP.push(client);
//     //       } else {
//     //         failedOCS2.push(client);
//     //       }
//     //     } else {
//     //       failedOCS.push(client);
//     //     }
//     //   } else {
//     //     failedSDP.push(i);
//     //   }
//     // };
//     // // END CREATE SDP, OCS CLIENT

//     // LIST SDP CLIENTS
//     // const resp = await fetch(`https://AC92ec3e6fb79285884c625ff23f8e35f6:1e07dbc79bb4dedd0135c575fa1217d6@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/AC92ec3e6fb79285884c625ff23f8e35f6/Clients.json`);
//     // const json = await resp.json();

//     // DELETE SDP CLIENT
//     // const notDel = [];
//     // json.forEach(async el => {
//     //   if (el.login >= '013720011' && el.login <= '013720199') {
//     //     const del = await fetch(`https://AC92ec3e6fb79285884c625ff23f8e35f6:1e07dbc79bb4dedd0135c575fa1217d6@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/AC92ec3e6fb79285884c625ff23f8e35f6/Clients/${el.sid}.json`, {
//     //       method: 'DELETE',
//     //     });
//     //     if (del.status != 200) notDel.push(el.sid);
//     //   }
//     // });

//     // // LIST OCS CLIENTS
//     // const list = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/serviceInventoryManagement/v2/service`, {
//     //   method: 'GET',
//     //   headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}`, 'Content-Type': 'application/json' },
//     // });
//     // const json = await list.json();

//     // //DELETE OCS CLIENT
//     // const notDel = [];
//     // json.forEach(async el => {
//     //   if (el.id >= '013720011' && el.id <= '013720199') {
//     //     const del = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/serviceInventoryManagement/v2/service/${el.id}`, {
//     //       method: 'DELETE',
//     //       headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}`, 'Content-Type': 'application/json' },
//     //     });
//     //     if (del.status != 200) notDel.push(el.id);
//     //   }
//     // });

//     res.status(200).json({ status: 'success', msg: 'Done', pwdChanged, pwdNotChanged });
//     // res.status(200).json({ status: 'success', msg: 'Listed', ocsCLIENTS, failedSDP, failedOCS, failedOCS2 });
//     // res.status(200).json({ status: 'success', msg: 'Listed', notDel, json });
//   } catch (error) {
//     res.status(500).json({ status: 'error', msg: error.message });
//   }
// });

exports.createClient = catchAsync(async (req, res, next) => {
  console.log('createClient :::', 'req.user :::', req.user);
  console.log('createClient :::', 'req.body :::', req.body);
  const missing = pExCheck(req.body, [P.client, P.password, P.plan]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));

  //Create client on the SDP 
  // const url = `https://${req.user.sdp_sid}:${req.user.sdp_token}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${req.user.sdp_sid}/Clients.json`;
  const url = `https://${req.user.sdp_sid}:${req.user.sdp_token}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${req.user.sdp_sid}/Clients.json`;
  // const url = `http://${req.user.sdp_sid}:${req.user.sdp_token}@${process.env.SDP_STAGING}/restcomm/2012-04-24/Accounts/${req.user.sdp_sid}/Clients.json`; // currently should point to sdp_staging
  const body = {
    Login: req.body[P.client],
    Password: req.body[P.password],
  };
  if (req.body?.[P.voice_app_sid]) {
    body.VoiceApplicationSid = req.body[P.voice_app_sid];
  }
  console.log('createClient :::', 'body :::', body);
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });
  console.log('createClient', ':::', 'resp.status :::', resp.status);

  if (resp.status != 200) {
    const text = await resp.text();
    console.log('createClient', ':::', 'text :::', text);
    return next(new AppError(400, text));
  };

  const json = await resp.json();
  console.log('createClient', ':::', 'json', ':::', json);

  //Create client on the OCS
  const ocsResp = await registerClient(req.body[P.client]);
  console.log('registerClient', ':::', 'ocsResp.status :::', ocsResp.status);
  if (ocsResp.status != 201) return next(new AppError(400, 'Incomplete registration'));

  const ocsResp2 = await assignClientToProduct(req.body[P.plan], req.body[P.client]);
  console.log('assignClientToProduct', ':::', 'ocsResp2.status :::', ocsResp2.status);
  if (ocsResp2.status != 201) return next(new AppError(400, 'Unable to add client to default offering'));
  const ocsJson2 = await ocsResp2.json();
  console.log('assignClientToProduct', ':::', 'ocsJson2 :::', ocsJson2);

  res.status(200).json({ status: 'success', msg: 'Client created', data: { ...json, [req.body[P.plan]]: ocsJson2.id } });
});

exports.webhook = catchAsync(async (req, res, next) => {
  console.log('inboundCallController', 'webhook', 'body', req?.body);
  // res.sendStatus(200);

  const json = req.body;
  const q = await getInboundCallWebhook(json.core_AccountSid);
  // if q?.length
  q.push({ webhook: 'https://s5qsmr8bo0.execute-api.us-east-1.amazonaws.com/dev/webhook/inbound-call' })

  // if (q?.length > 0) { 
  for (i = 0; i < q?.length; i++) {
    fetch(q[i].webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        caller_name: json.core_CallerName,
        call_sid: json.core_CallSid,
        call_status: json.core_CallStatus,
        call_timestamp: json.core_CallTimestamp,
        dial_call_duration: json.core_DialCallDuration,
        dial_call_sid: json.core_DialCallSid,
        digits: json.core_Digits,
        direction: json.core_Direction,
        forwarded_from: json.core_ForwardedFrom,
        from: json.core_From,
        instance_id: json.core_InstanceId,
        to: json.core_To,
        transferee: json.core_Transferee,
        transferor: json.core_Transferor,
        sip_client: json.sip_client,
      }),
    });
  }
  // };

  setTimeout(() => res.sendStatus(200), 3000); //Tomide wanted it this way
});

exports.assignClientToProduct = catchAsync(async (req, res, next) => {
  // check if user exists on sdp before continuing
  const missing = pExCheck(req.body, [P.client_sid, P.plan_id])
  if (missing.length > 0) {
    return next(new AppError(400, "Missing Parameters"))
  }

  const resp = await validateClientSid(req?.user?.sdp_sid, req?.user?.sdp_token, req.body[P.client_sid])
  if (!resp) {
    return next(new AppError(404, "Unable to validate client credentials"))
  }
  // console.log(resp)
  const client = resp.login
  // return res.statusCode(200)
  console.log("resp::::", client, req.body[P.plan_id])
  const ocsResp = await assignClientToProduct(req.body[P.plan_id], client);
  console.log(await ocsResp.text())
  if (ocsResp.status != 201) return next(new AppError(400, 'Unable to add client to selected offering'));
  const ocsJson = await ocsResp.json();
  // console.log('assignClientToProduct', ':::', 'ocsJson', ocsJson);

  res.status(200).json({ status: 'success', msg: 'Client created', data: { ...json, [req.body[P.plan]]: ocsJson.id } });
  // console.log('assignClientToProduct', ':::', 'ocsResp2.status', ocsResp2.status);
  // if (ocsResp2.status != 201) return next(new AppError(400, 'Unable to add client to default offering'));
  // const ocsJson2 = await ocsResp2.json();
})
// exports.callback = catchAsync(async (req, res, next) => {
//   console.log('body', req?.body);
//   // res.sendStatus(200);
// });