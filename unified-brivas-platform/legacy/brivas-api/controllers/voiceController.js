const catchAsync = require('../helpers/catchAsync');
const { FLASH_CALL_ACCT_TOKEN, FLASH_CALL_ACCT_SID, SMS_MT_USE_CASES_UID } = require('../helpers/consts');
const { createCallAgentSchedule, sendCallAgentWeeklyAssignedDuration, generateCallDurationReportForNewWeek, sendCallAgentDailyReminder, run_at_end_of_week, generateOutboundSchedule, fillWithRandomForOutbound, startOutBoundCalls, generateCallDurationForNewWeekJSON, keepAliveV2, run_at_end_of_month, makeCallToAgent, generateFailedOutboundCalls } = require('../helpers/cronJobs');
const { createCallAgentCallHistory, searchCallAgentSource, getCallAgents } = require('../db/tok9ja/tok9jaPlusQuery');
const { getDateTime, refreshZohoToken, pushServiceToZoho } = require('../helpers/utils');
const { sendTelegramMsg } = require("../helpers/telegrambot");
const { vasEvent, VAS_EVENT_SUBSCRIBED } = require('../events/vas');
const { Op } = require("sequelize");

exports.createClient = catchAsync(async (req, res, next) => {
  console.log(req.body);

  res.status(200).json({ status: 'success', msg: 'Message sent' });
});

exports.bustApiTestCallback = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  console.log('voiceController', 'bustApiTestCallback', 'req.body', req.body.CallStatus);
  if (req.body.CallStatus == 'ringing') {
    // fetch(`http://${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${FLASH_CALL_ACCT_SID}/Calls/${req.body.CallSid}.json`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Basic ${Buffer.from(`${FLASH_CALL_ACCT_SID}:${FLASH_CALL_ACCT_TOKEN}`).toString('base64')}`,
    //     'Content-Type': 'application/x-www-form-urlencoded',
    //   },
    //   body: new URLSearchParams({ Status: 'canceled' }),
    // }).then(resp => {
    //   // console.log('flashCallcontroller', 'callback', resp.status);
    // });
  } else if (req.body.CallStatus == 'busy') {
    console.log('voiceController', 'bustApiTestCallback', 'req.body', req.body);
    // console.log('req.body', req.body);
    const prefixes = { '23440': 'MTN', '23441': 'AIRTEL', '23442': 'GLO', '23449': '9MOBILE' };
    const mnpPrefix = req.body.To.slice(0, 5);
    // fetch(`https://api.brivas.io/busy/api/test/callback`, {
    fetch(`https://webhook.site/32c2da80-c595-4dac-a109-96435964a581?mnp=${mnpPrefix}&number=${req.body.To.slice(5)}&network=${prefixes[mnpPrefix]}&status=busy&timestamp=${req.body.Timestamp}`

      // , {
      // method: 'POST',
      // headers: {
      //   'Content-Type': 'application/json',
      // },
      // body: JSON.stringify({
      //   mnp: mnpPrefix,
      //   number: req.body.To.slice(5),
      //   network: prefixes[mnpPrefix],
      //   status: 'busy',
      //   timestamp: req.body.Timestamp,
      // }),
      // }
    );

    // InstanceId: 'IDdecf51bea6b54eb1a0c587c22ea55eb9',
    // 1|brivas-api  |   AccountSid: 'ACae6e420f425248d6a26948c17a9e2acf',
    // 1|brivas-api  |   CallSid: 'IDdecf51bea6b54eb1a0c587c22ea55eb9-CAaeff2e22f52e49e3a5ec46335718dfda',
    // 1|brivas-api  |   From: '212000000000',
    // 1|brivas-api  |   To: '234408165661377',
    // 1|brivas-api  |   Direction: 'outbound-api',
    // 1|brivas-api  |   CallerName: '212000000000',
    // 1|brivas-api  |   ForwardedFrom: '',
    // 1|brivas-api  |   CallStatus: 'busy',
    // 1|brivas-api  |   Timestamp: 'Wed, 10 Jan 2024 11:12:31 America/New_York',
    // 1|brivas-api  |   CallbackSource: 'call-progress-events',
    // 1|brivas-api  |   SequenceNumber: '0'
  }
});

exports.callAgentServiceCallback = catchAsync(async (req, res, next) => {
  // if (req.body.source == '09039227583')
  // console.log('voiceController', 'callAgentServiceCallback', req?.body);

  const { source, destination } = req.body;

  const q = await searchCallAgentSource(source);
  // console.log('callAgentServiceCallback', q);

  // const min_value = "013725000";
  // const max_value = "013725990";
  const min = q?.length > 0 ? 6 : 1;
  const max = q?.length > 0 ? 15 : 5;

  // const validation_result = min_value <= destination && destination <= max_value ? 1 : 0;
  // const validation_result = q?.length > 0 ? 0 : 1;
  const ivr_id = Math.floor(Math.random() * (max - min + 1) + min); // The maximum is inclusive and the minimum is inclusive
  const resp = { validation_result: 1, ivr_id };
  // if (req.body.source == '09039227583')
  // console.log('resp', resp);

  res.status(200).json(resp);
});

exports.callAgentStatusWebhook = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  console.log('voiceController', 'callAgentStatusWebhook', 'req?.body', req?.body);

  if (req.body.core_CallStatus = 'ringing') {
    await createCallAgentCallHistory(req.body.core_From, req.body.core_To.replace('234', '0'), getDateTime(), req.body.core_CallSid);
  }
});

exports.sendMsgTocallAgent = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  // console.log('voiceController', 'sendMsgTocallAgent', 'req?.body', req?.body);
  // exports.CALL_AGENT_TELEGRAM_BOT_TOKEN = '7185065057:AAEsSFE5b0Vc4PEpPnp9Jr8Buw0orEbawvg';
  // const msg = `
  // **Dear Call Agent**,/n

  // We apologize for any inconvenience caused by the recent issues. You may have received two schedules. Please disregard the first schedule and adhere to the most recent one sent, as we discovered an error in the initial schedule./n

  // Regarding the delay in crediting your SIMs, we assure you that this will be done promptly moving forward to ensure a smoother experience for you./n

  // Thank you for your understanding and cooperation. Enjoy the rest of your week and Happy Holidays!/n

  // Cheers,/n
  // BillyRonks Team/n
  // `

  // const msg = `
  // Dear Call Agent,

  // We hope this message finds you well. We apologize for any recent inconvenience.

  // To enhance your service experience, we recommend changing your plan on your Airtel SIM to Airtel SMART TALK. Simply dial 315# and select option 1 to migrate.

  // For any complaints, please message (no calls) 09070705037, and we will attend to them promptly.

  // Thank you for your understanding and cooperation. Enjoy the rest of your week!

  // Best regards,
  // BillyRonks Team`;

  // const msg = `
  // Dear call agent,

  // We hope this message finds you well.

  // Kindly send you account details to be credited for the month in the format below,

  // bank: the name of your bank.
  // account number: your valid account number.
  // account name: name attached to the accotheunt provided.

  // **Do ensure that the account details provided are correct and bear your name.**

  // For any complaints or changes, please message (no calls) 09070705037 and we will attend to them promptly.

  // Best regards,
  // BillyRonks Team
  // `

  // const msg = `
  // Dear call agent,

  // We hope this message finds you well.

  // Kindly send the number of SIMs and the amounts spent on getting them to 09070705037.


  // Best regards,
  // BillyRonks Team
  // `;

  const msg = `
  Hello Agents, 
  
  This is to inform you that, the agency calling will be stop my the end of this month.\n 
  We want to say a big thank you for all you have done and if we need your service again you will be contacted.
  
  Cheers, BRTeam
  `;

  const agents = await getCallAgents({ is_active: 1 }, ["tid"]);
  // const agents = await getCallAgents({ uid: {[Op.in]:["567895","648759","878867","836887","844487","900234","888990"]} }, ["tid"]);

  // console.log('agents.length', agents.length);

  for (let index = 0; index < agents.length; index++) {
    const element = agents[index];
    if (element?.tid && element?.tid != '') {
      // if (['6953419852'].includes(element?.tid)) { //do for specific agent(s)
      sendTelegramMsg(element["tid"], msg);
      console.log('msg sent');
      // }
    }
  }
});

exports.callAgentTest = catchAsync(async (req, res, next) => {
  // const refId = genReference("aswedxnr", SMS_MT_USE_CASES_UID.BULK_SMS, "",10)
  // console.log(refId)
  // console.log(genReference(20))

  // const x = await uploadDocsToS3(`C:/users/oauda/desktop/workspace/brivas-api/schedule/weeklyReport.pdf`, "firstUpload.pdf")
  // console.log(x)

  // res.status(200).json(getKAgent())
  // console.log('voiceController', 'callAgentTest', 'req?.body', req?.body);

  await generateCallDurationReportForNewWeek();


  // sendCallAgentDailyReminder();

  // await generateCallDurationForNewWeekJSON();
  // await startOutBoundCalls()
  // await generateFailedOutboundCalls()
  // refreshZohoToken();
  // const r = await pushServiceToZoho();
  // await generateOutboundSchedule()

  res.sendStatus(200);
  // await run_at_end_of_month()
  // await sendCallAgentWeeklyAssignedDuration();
  // console.log(req.body)
  // await createCallAgentSchedule();
  // res.status(200).json(r);
  // await run_at_end_of_month();
  // await keepAliveV2()

  // await makeCallToAgent("02093720011", "2348028045500")
  // await makeCallToAgent("2349122921254", "2347082145888")

  // res.status(200).json();
  // 08165661377
  // 2348027587389

  // console.log(fillWithRandomForOutbound(10, 20, 40, 5))
});

exports.airtelPPOCallback = catchAsync(async (req, res, next) => {
  console.log('req?.body :::', req?.body);
  console.log('req?.query :::', req?.query);
  res.sendStatus(200);
});
