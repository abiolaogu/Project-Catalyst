const randtoken = require('rand-token');
const { getService, getServiceWithCode, getServiceAndAccount, logSMSOtp, createUsssdSession, getUssdSession, closePreviousSessions, logServiceErrors, getUssdSessionRaw, logSubscription, fetchUserServices, getSubscriptions, countSubscriptions, getProfileByKey, get_SelfHostedSMS_History, insertSubscription } = require('../db/base/query');
const catchAsync = require('../helpers/catchAsync');
const { pExCheck, generateSignature, sendMessageV2, createSessionId } = require('../helpers/utils');
const P = require("../helpers/params");
const { SMS_MT_USE_CASES_UID, SMSC_V2_SYSTEM_ID, SERVICE_SUBSCRIPTION_TYPE, APP_TYPES, PAGE_FETCH_LIMIT } = require('../helpers/consts');
const AppError = require('../helpers/appError');
// const { vasEvent, VAS_EVENT_SUBSCRIBED } = require('../events/vas');

const fetch = require("node-fetch");
const { lmdb_collections } = require('../db/lmdb/models');

let temp_ussd_sessions = {}
let temp_serviceId_webhook = {
}

exports.brHostedVas = catchAsync(async (req, res, next) => {
  console.log('brHostedVas', req.body);
  res.sendStatus(200);
});

// This endpoint should just forward the request to the service provider and return the response from the service provider
exports.selfHostedUssd = catchAsync(async (req, res, next) => {
  // messageType: String - 0-Begin|1-Continue|2-End|3-Notification|4-Cancel|5-Timeout
  // Details from ticket BIL-213

  const initialLogTime = Date.now()

  console.log("[[[[[[[[[[[[[[[[[[[[[[[[[")
  console.log('selfHostedUssd:::', { bdoy: req.body, timestamp: new Date() });
  console.log("[[[[[[[[[[[[[[[[[[[[[[[[[")

  const timeStamp = new Date().toISOString();

  const lmdb_code_response = await lmdb_collections.service_code.get(req.body.serviceCode)
  let q

  if(lmdb_code_response){

    q = lmdb_code_response.expiry > Date.now() ? null : lmdb_code_response.data

  }

  if(!q){
    q = await getServiceWithCode(req.body?.serviceCode);

    await lmdb_collections.service_code.put(req.body.serviceCode, {data: q, expiry: Date.now() + 24 * 60 * 60 * 1000})
    
  }

  if (q?.ussdCallbackUrl && q.ussdCallbackUrl != '') {
    let sessionId
    if (req?.body?.messageType == 0) {
      sessionId = createSessionId()
      temp_ussd_sessions[`${req.body.msisdn}_${req.body.serviceCode}`] = sessionId
    } else {
      try {
        sessionId = temp_ussd_sessions[`${req.body.msisdn}_${req.body.serviceCode}`] ?? (await getUssdSessionRaw(req?.body?.msisdn, req.body.serviceCode))[0]?.sessionId
      } catch (error) {
        console.log("error:: fetch data::::", error)
        sessionId = (await getUssdSession(req?.body?.msisdn, req.body.serviceCode))?.sessionId
      }
    }

    // console.log("sessionId", sessionId)

    const startTime = Date.now();
    const timeStarted = new Date().toISOString();
    const callbackBody = { ...req.body, messageType: JSON.stringify(req.body.messageType), sessionId }
    // console.log('====selfHostedUssd==startTime===', timeStarted, '==========');
    const resp = await fetch(q.ussdCallbackUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(callbackBody),
    });
    const endTime = Date.now();
    const timeEnded = new Date().toISOString();
    
    const json = await resp.json();
    if (req.body.msisdn == "2348106949217" || req.body.serviceCode == "44004") {

      console.log("$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$")
      console.log("sessionId:::", sessionId)
      console.log("callbackBody:::", callbackBody)
      console.log('selfHostedUssd', 'timeStamp:::', timeStamp);
      console.log('selfHostedUssd:::', req.body);
      console.log('====selfHostedUssd==startTime===', timeStarted, '==========');
      console.log('====selfHostedUssd==resp_status===', resp.status, '==========');
      console.log('====selfHostedUssd==endTime===', timeEnded, '==========');
      console.log('Response time:', endTime - startTime, 'ms');
      console.log('json:::ussd::interaction ====', json, resp.status, resp?.url);
      console.log("$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$")

    }
    const endLogTime = Date.now()
    res.status(200).json(json);
    if( req.body.serviceCode == "44004"){
      console.log("log Times", {initialLogTime, endLogTime, diff: `${(endLogTime-initialLogTime)/1000 } ms`})
    }

    if (req?.body?.messageType == 0) {
      // console.log("sessionId", sessionId)
      await Promise.allSettled([createUsssdSession(req?.body?.msisdn, req.body.serviceCode, sessionId), closePreviousSessions(req?.body?.msisdn, req.body.serviceCode, sessionId)])
    }
  } else {
    // console.log('here');
    if (req.body.messageType == 0) {
      res.status(200).json({
        messageType: 1,
        msisdn: req.body.msisdn,
        serviceCode: req.body.serviceCode,
        // ussdString: 'Welcome to Lucky Bag\n1. Japa Deluxe (#100)\n2. Oshofri (#50)\n3. Big Bag (#200)\n4. Mega Flex (#500)\n5. Cashout\n6. Winnings\n7. Unsubscribe.',
        // ussdString: 'Hello, choose a menu\n1. Balance\n2. Exit',
        ussdString: 'Hello, Service currently unavailable ',

      });
    } else if (req.body.messageType == 1) {

      // if (req.body.ussdString == 1) {
      //   res.status(200).json({
      //     messageType: 1,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Hello, choose a menu\n1. Balance\n2. Exit',
      //   });
      // } else if (req.body.ussdString == 2) {
      //   res.status(200).json({
      //     messageType: 2,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Thank you for testing!',
      //   });
      // } else if (req.body.ussdString == 3) {
      //   res.status(200).json({
      //     messageType: 2,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Thank you for testing!',
      //   });
      // } else if (req.body.ussdString == 4) {
      //   res.status(200).json({
      //     messageType: 2,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Thank you for testing!',
      //   });
      // } else if (req.body.ussdString == 5) {
      //   res.status(200).json({
      //     messageType: 2,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Thank you for testing!',
      //   });
      // } else if (req.body.ussdString == 6) {
      //   res.status(200).json({
      //     messageType: 2,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Thank you for testing!',
      //   });
      // } else if (req.body.ussdString == 7) {
      //   res.status(200).json({
      //     messageType: 2,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Thank you for testing!',
      //   });
      // } else {
      //   res.status(200).json({
      //     messageType: 2,
      //     msisdn: req.body.msisdn,
      //     serviceCode: req.body.serviceCode,
      //     ussdString: 'Invalid response',
      //   });
      // }

    } else {
      res.status(200).json({
        messageType: 2,
        msisdn: req.body.msisdn,
        serviceCode: req.body.serviceCode,
        ussdString: 'Unknown message type',
      });
    }
  }
});

// This endpoint should just forward the request to the service provider and return the response from the service provider
exports.selfHostedSms = catchAsync(async (req, res, next) => {
  // messageType: String - 0-Begin|1-Continue|2-End|3-Notification|4-Cancel|5-Timeout
  // Details from ticket BIL-213
  console.log('selfHostedSms ',{ body: req.body, timestamp: new Date()});


  const lmdb_code_response = await lmdb_collections.service_code.get(req.body.serviceCode)
  let q

  if(lmdb_code_response){
    q = lmdb_code_response.expiry > Date.now() ? null : lmdb_code_response.data
  }

  if(!q){
    q = await getServiceWithCode(req.body?.serviceCode);

    await lmdb_collections.service_code.put(req.body.serviceCode, {data: q, expiry: Date.now() + 24 * 60 * 60 * 1000})
    
  }



  if (q?.smsCallbackUrl) {
    try {
      // const resp = 
      const resp = await fetch(q.smsCallbackUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...req.body, messageType: JSON.stringify(req.body.messageType) }),
      })
      console.log('selfHostedSms ::: resp.status :::', resp.status);
      if (resp.status == 200 || resp.status == 201) {
        const json = await resp.json();
        // console.log('json', json, resp.status);
        console.log('selfHostedSms::::::::;;', 'json:::::::::', json);
        res.status(200).json({ ...json, messageType: parseInt(json.messageType) });
      } else {
        res.status(200).json(
          {
            messageType: 1,
            msisdn: req.body.msisdn,
            serviceCode: req.body.serviceCode,
            // ussdString: 'Welcome to Lucky Bag\n1. Japa Deluxe (#100)\n2. Oshofri (#50)\n3. Big Bag (#200)\n4. Mega Flex (#500)\n5. Cashout\n6. Winnings\n7. Unsubscribe.',
            // ussdString: 'Hello, choose a menu\n1. Balance\n2. Exit',
            ussdString: 'Hello, Service currently unavailable ',

          }
        )
      }
      // .then(resp => {
      //   console.log('selfHostedSms ::: resp.status :::', resp.status);
      //   if (resp.status == 200 || resp.status == 201) {
      //     return resp;
      //   } else {
      //     throw new Error('invalid response');
      //   }
      // }).then(json => {
      //   // const json = await resp.json();
      //   // console.log('json', json, resp.status);
      //   console.log('selfHostedSms::::::::;;', 'json:::::::::', json);
      //   res.status(200).json({ ...json, messageType: parseInt(json.messageType) });
      // }).catch(err => console.log('selfHostedSms ::: ERROR :::', err));
    } catch (error) {
      console.log('selfHostedSms ::: ERROR 2 :::', error);
      res.sendStatus(500);
    }
  } else {
    if (req.body.messageType == 0) {
      res.status(200).json({
        messageType: 1,
        msisdn: req.body.msisdn,
        serviceCode: req.body.serviceCode,
        ussdString: 'Hello, choose a plan\n1. BUGA\n2. APROKO\n3. JOLLY 9JA',
      });
    } else if (req.body.messageType == 1) {
      if (req.body.ussdString == '1' || req.body.ussdString?.toLowerCase() == 'buga') {
        res.status(200).json({
          messageType: 2,
          msisdn: req.body.msisdn,
          serviceCode: req.body.serviceCode,
          ussdString: 'You will be charged N2000.',
        });
      } else if (req.body.ussdString == '2' || req.body.ussdString?.toLowerCase() == 'aproko') {
        res.status(200).json({
          messageType: 2,
          msisdn: req.body.msisdn,
          serviceCode: req.body.serviceCode,
          ussdString: 'You will be charged N1000.',
        });
      } else if (req.body.ussdString == '3' || req.body.ussdString?.toLowerCase() == 'jolly 9ja') {
        res.status(200).json({
          messageType: 2,
          msisdn: req.body.msisdn,
          serviceCode: req.body.serviceCode,
          ussdString: 'You will be charged N500.',
        });
      } else {
        res.status(200).json({
          messageType: 2,
          msisdn: req.body.msisdn,
          serviceCode: req.body.serviceCode,
          ussdString: 'Invalid option',
        });
      }
    } else {
      res.status(200).json({
        messageType: 2,
        msisdn: req.body.msisdn,
        serviceCode: req.body.serviceCode,
        ussdString: 'Invalid message type',
      });
    }
  }
});

exports.serviceSubscribe = catchAsync(async (req, res, next) => {
  console.log('::::::::::::::serviceSubscribe:::::::::::::::', req.body, '::::::::::::::serviceSubscribe:::::::::::::::');
  const q = await getService(req.user.id, req.body.serviceId);
  // console.log('::::::::::::::serviceSubscribe:::Q::::::::::::', q, '::::::::::::::serviceSubscribe::::Q:::::::::::');
  if (!q) return next(new AppError(404, 'Service does not exist.'));

  // console.log("q ===> ", (await getServiceAndAccount(req.body.serviceId))?.toJSON())
  if (q?.operator?.toLowerCase() == 'mtn') {
    let request_body = {
      subscriptionProviderId: 'CSM',
      subscriptionId: req.body.serviceId,  // serviceId in our table
      nodeId: "BILLYRONKS",
      subscriptionDescription: req.body.subscriptionDescription, //productID in our table
      registrationChannel: req.body.registrationChannel,
      amountCharged: req.body?.amountCharged
    }
    // console.log(q)
    if (q?.isOnDemand) {
      request_body.bundleType = "Y"
    }

    console.log("request_body-------> ", request_body)

    let resp
    try {
      resp = await fetch(`${process.env.MTN_API}/v2/customers/${req.body.msisdn}/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-API-Key': process.env.MTN_X_API_Key, 'transactionId': req.body.transactionId },
        body: JSON.stringify(request_body),
      });
      console.log(':::serviceSubscribe:::resp.status:::', resp.status, ':::serviceSubscribe:::resp.status:::');
    } catch (error) {
      await logServiceErrors(q?.accountId, req.body.msisdn, req.body.serviceId, req.body.subscriptionDescription, `socket Error: ${error}`, q?.operator)
      return next(new AppError(400, "Unable to initiate subscription."))
    }

    const json = await resp.json();

    if (resp.status == 200 || resp.status == 201) {
      console.log('serviceSubscribe', 'json', json);
      const successResponse = {
        "serviceId": req.body.serviceId,
        "subscriptionDescription": json?.subscriptionDescription,
        "from": json?.customerId,
        "transactionId": req.body.transactionId,
        "amountCharged": req.body?.amountCharged
      }
      console.log("\n subscriptionInitiated")
      console.log({ completed_time: new Date().toISOString(), msisdn: successResponse.from })
      console.log("subscriptionInitiated\n")

      res.status(resp.status).json({ data: successResponse, msg: "Charge initiated", status: "success" })
      try {
        const d = await getServiceAndAccount(req.body.serviceId);
        await lmdb_collections.user_service_info.put(req.body.serviceId, d)
      } catch (error) {
        console.log("d ====> ", error)
      }

    } else {
      const errorResponse = {
        msg: json?.statusMessage,
        status: "error",
        data: {}
      }
      res.status(400).json(errorResponse)
      try {
        await logServiceErrors(q?.accountId, req.body.msisdn, req.body.serviceId, req.body.subscriptionDescription, json?.statusMessage, q?.operator)
      } catch (error) {
        console.log("error:::logging subscription Error MTN::::", error)
      }

    }

  } else if (q?.operator == 'glo') {
    res.sendStatus(200);
  }

});

exports.serviceUnsubscribe = catchAsync(async (req, res, next) => {
  console.log('::::::::::::::serviceSubscribe:::::::::::::::', req.body, '::::::::::::::serviceSubscribe:::::::::::::::');
  const q = await getService(req.user.id, req.body.serviceId);
  // console.log('::::::::::::::serviceSubscribe:::Q::::::::::::', q, '::::::::::::::serviceSubscribe::::Q:::::::::::');
  if (!q) return next(new AppError(404, 'Service does not exist.'));
  if (q?.operator == 'mtn') {
    const transaction_id = req.body?.transactionId || createSessionId()

    const resp = await fetch(`${process.env.MTN_API}/v2/customers/${req.body.msisdn}/subscriptions/${req.body.serviceId}?subscriptionProviderId=CSM&nodeId=BILLYRONKS&description=${req.body.subscriptionDescription}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-API-Key': process.env.MTN_X_API_Key, 'transactionId': transaction_id },
    });
    console.log(':::serviceSubscribe:::resp.status:::', resp.status, ':::serviceSubscribe:::resp.status:::');
    const json = await resp.json();
    console.log('serviceSubscribe', 'json', json);
    if (resp.status == 200) {
      res.status(resp.status).json({
        status: 'success', msg: 'You have successfully unsubscribed', data: {
          subscriptionId: json?.subscriptionId,
          msisdn: json?.customerId,
          transactionId: json?.transactionId
        }
      });
    } else {
      res.status(resp.status).json({ status: 'error', msg: json?.description ?? 'Sorry unable to complete request' });
    }
  } else if (q?.operator == 'glo') {
    res.sendStatus(200);
  }
});

exports.serviceSubscriptionCallback_Get = catchAsync(async (req, res, next) => {
  console.log('serviceSubscriptionCallback ::: GET', req.body);
  res.sendStatus(200);
});

exports.serviceSubscriptionCallback = catchAsync(async (req, res, next) => {
  // console.log('serviceSubscriptionCallback', req.body);
  const timeStamp_recieved = new Date().toISOString();
  let timestamp_processed
  let timestamp_webhookInitiated
  let timestamp_webhookFinished
  let inserttime


  let zoho = {};
  let response = {};
  let type;
  // let push_to_zoho = true
  let payload = req?.body
  let network
  let productId

  // let data = {
  //   payload: req?.body,
  // }


  if (req.body?.serviceNode) { //MTN
    res.sendStatus(200);
    network = "MTN"
    productId = req.body?.serviceId;

    // if (req.body?.result == 'Success') { //result can be: Success, Subscriber has insufficient balance
    response.from = req.body?.callingParty;
    response.serviceId = req.body?.serviceId;
    response.transactionId = req.body?.sequenceNo;
    response.amountCharged = req.body?.chargeAmount;
    response.productId = req?.body?.requestedPlan;
    response.msg = ""
    response.bearerId = req?.body?.bearerId

    // check for the value of SNP

    if (req.body?.operationId == 'SN' || req.body?.operationId == 'ES') { //initial subscription onetime and subscriber success
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.INITIAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.SUCCESS;
      zoho.startTime = req.body?.processingTime;

    } else if (req.body?.operationId == 'YR' || req.body?.operationId == 'YC' || req.body?.operationId == 'RR' || req.body?.operationId == 'GR') { //renewal subscription
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.RENEWAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.SUCCESS;
      zoho.startTime = req.body?.processingTime;

    } else if (req.body?.operationId == 'EF' || req.body?.operationId == 'SF') { //for failed onetime pack and subscriber fail
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.INITIAL
      response.status = SERVICE_SUBSCRIPTION_TYPE.FAILED;
      push_to_zoho = false
      response.msg = req.body?.result

    } else if (req.body?.operationId == 'YF') { // for  failed renewal
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.RENEWAL
      response.status = SERVICE_SUBSCRIPTION_TYPE.FAILED;
      push_to_zoho = false
      response.msg = req.body?.result

    } else if (req.body?.operationId == 'ACI' || req.body?.operationId == 'YD') { //unsubscription
      type = "unsub";
      push_to_zoho = false
      response.type = SERVICE_SUBSCRIPTION_TYPE.UNSUB
      // response.status = SERVICE_SUBSCRIPTION_TYPE.SUCCESS;
      response.msg = req.body?.result

      // }else if (req.body?.operationId == 'NO' || req?.body?.operationId == "SNP") {
    } else if (req?.body?.result?.toLowerCase() == "success") {
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.RENEWAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.SUCCESS;
      zoho.startTime = req.body?.processingTime;
      push_to_zoho = true
    }
    else {
      type = "sub";
      push_to_zoho = false
      response.type = SERVICE_SUBSCRIPTION_TYPE.INVALID
      response.status = SERVICE_SUBSCRIPTION_TYPE.FAILED;
      response.msg = req.body?.result
    }
    // }
  } else if (req.body?.PartnerID) { //GLO
    res.sendStatus(204); //Pls note that this is what glo wants
    network = "GLO"
    productId = req.body?.ProductID;
    if (req.body?.UpdateType == '1' || req.body?.UpdateType == '3') { //subscribe
      type = "sub";
      push_to_zoho = true
    } else if (req.body?.UpdateType == '2') { //unsubscribe
      type = "unsub";
      push_to_zoho = false
    }
    response.from = req.body?.From;
    response.serviceId = req.body?.ProductID;
    response.transactionId = req.body?.OrderMsgId;
    zoho.startTime = req.body?.EffectiveTime;
  } else {
    res.sendStatus(200);
  }
  try {
    const sub_ = await insertSubscription(network, productId, payload)
    inserttime = new Date().toISOString()

  } catch (error) {
    console.log("error logging subscription:::::", error)
  }
  console.log("subscription recieved ======> ", productId, timeStamp_recieved)
  console.log("subscription insert ======> ", productId, inserttime)

  let q = lmdb_collections.user_service_info.get(response.serviceId)

  try {
    if (response?.serviceId) {

      if (!q) {
        q = (await getServiceAndAccount(response.serviceId))?.toJSON()
        lmdb_collections.user_service_info.put(response.serviceId, q)
      }

      console.log("ServiceFetch ======> ", productId, new Date().toISOString())
      // console.log(`here::providerController:::::${q?.account?.live_secret_key} :::::::: `)
      const signature = generateSignature(q?.account?.live_secret_key, response);

      let callbackUrl;

      if (type == "sub") {
        if (!response?.amountCharged) {
          response.amountCharged = q?.pricePoint;
        }

        if (q?.subscriptionCallbackUrl) {
          callbackUrl = q.subscriptionCallbackUrl;
        }

      } else if (type == "unsub" && q?.unsubscriptionCallbackUrl) {
        callbackUrl = q.unsubscriptionCallbackUrl;
      }

      timestamp_processed = new Date().toISOString();

      if (callbackUrl) {
        callbackUrl.split(',').forEach(url => {
          timestamp_webhookInitiated = new Date().toISOString();
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', "BR-X-Signature": signature },
            body: JSON.stringify(response),
          })
            .then(resp => {
              // console.log("serviceSubscriptionCallback ::: url :::", url, "status :::", resp.status)
              timestamp_webhookFinished = new Date().toISOString();

              console.log("timeData\n")
              console.log({ recieved: timeStamp_recieved, processed: timestamp_processed, initiated: timestamp_webhookInitiated, finished: timestamp_webhookFinished, url: url, status: resp.status, msisdn: response.from, response: response })
              console.log("timeData\n")
            }
            )
            .catch(e => {
              console.log("serviceSubscriptionCallback ::: url :::", url, "error :::", e.message)
              timestamp_webhookFinished = new Date().toISOString();

              console.log("time_data ********************* ", { timeStamp_recieved, timestamp_processed, timestamp_webhookInitiated, timestamp_webhookFinished, url, status: "error", msisdn: response.from, response: response })
            }
            );
        });
      }
    }
  } catch (error) {
    console.log("error:::prov:::xxxxxx", error)
  }
});

exports.deliverContent = catchAsync(async (req, res, next) => {
  // console.log(':::deliverContent:::  req:', req?.body, ':::Service Id:::', req.body[P.serviceId], ':::', req.body[P.msisdn], ':::', req.body[P.content], ':::');
  const missing = pExCheck(req.body, [P.serviceId, P.msisdn, P.content]);
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));
  // console.log("here::xx::",req.body)
  const q = await getService(req.user.id, req.body.serviceId);
  // console.log("qqqqq::::", q)
  if (!q) return next(new AppError(404, 'Service does not exist.'));
  const sid = `${req.user.id}-${SMS_MT_USE_CASES_UID.SERVICE_CONTENT}-${q.serviceId}-${randtoken.uid(10)}`;

  // const operator = q?.operator
  const system_id = SMSC_V2_SYSTEM_ID.mt.sys_id
  const source_addr = q.serviceCode
  const dest_addr = req?.body?.msisdn
  const message = req?.body?.content
  const type = "mt"
  let rid

  const operator = q?.operator?.toLowerCase()
  if (operator == "mtn") {
    const mtn_body = {
      clientCorrelatorId: sid,
      message: message,
      receiverAddress: [dest_addr],
      serviceCode: source_addr,
      // keyword: "Balance",
      requestDeliveryReceipt: true,
    };
    if (req.body?.sender == 'name') {
      mtn_body.senderAddress = q.serviceName;
    }
    const resp = await fetch(`${process.env.MTN_API}/v3/sms/messages/sms/outbound`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': process.env.MTN_X_API_Key },
      body: JSON.stringify(mtn_body),
    });
    // console.log("here resp:::", resp)

    if (resp.status != 200) {

      const up_data = {
        accountId: req.user.id,
        to: dest_addr,
        from: source_addr,
        islive: req?.user?.islive,
        type: APP_TYPES.SMS_CONTENT,
        ratePerSMS: 0,
        msg: message,
        sid: sid,
        rid: rid,
        status: "failed",
        date: new Date().toISOString().split('T')[0],
        time: new Date().toISOString().split('T')[1],
        serviceId: req.body.serviceId
      }

      await logSMSOtp(up_data)
      // console.log(await resp.json())
      return next(new AppError(400, 'Request was not successful.'));
    }
    const json = await resp.json();
    // console.log('Content Delivery json :::', json);
    rid = json.transactionId
    res.status(200).json({ status: 'success', msg: 'Content sent', data: { transactionId: sid } });

  } else { // use the  smsc v2 endpoint for this.

    const [resp, success] = await sendMessageV2(system_id, source_addr, dest_addr, message, type)

    if (!success) {

      const up_data = {
        accountId: req.user.id,
        to: dest_addr,
        from: source_addr,
        islive: req?.user?.islive,
        type: APP_TYPES.SMS_CONTENT,
        msg: message,
        ratePerSMS: 0,
        sid: sid,
        rid: rid,
        status: "failed",
        date: new Date().toISOString().split('T')[0],
        time: new Date().toISOString().split('T')[1],
        serviceId: req.body.serviceId
      }

      await logSMSOtp(up_data);
      return next(new AppError(400, "Error sending message, Contact Support."));
    }

    rid = resp?.message_id

    res.status(200).json({ status: "success", msg: "Content sent", data: { transactionId: sid } });
  }

  try {
    const up_data = {
      accountId: req.user.id,
      to: dest_addr,
      islive: req?.user?.islive,
      type: APP_TYPES.SMS_CONTENT,
      ratePerSMS: 0,
      msg: message,
      sid: sid,
      rid: rid,
      status: "pending",
      date: new Date().toISOString().split('T')[0],
      time: new Date().toISOString().split('T')[1],
      serviceId: req.body.serviceId
    }

    await logSMSOtp(up_data)
  } catch (error) {
    console.log("error:::content:::delivery:::", error)
  }

})

exports.history = catchAsync(async (req, res, next) => {
  const { id } = req?.user
  const { page, start, stop, type, } = req?.query
  let startTime, stopTime
  let query = `accountId = '${id}' AND type = '${APP_TYPES.SMS_CONTENT}'`
  if (type !== "sms" && type !== "ussd") {
    return next(new AppError(400, "query param 'type' can can only be 'sms' or 'ussd'. "))
  }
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

  // const history_ = await getSMSHistory(query, PAGE_FETCH_LIMIT, skip)
  let history_ = []


  history_ = await get_SelfHostedSMS_History(id, type, skip, startTime, stopTime)
  if (history_.length < 0) {
    return next(new AppError(404, "No history Found"))
  }
  return res.status(200).json({ "status": "success", "data": history_, "msg": "fetched successfully" })
})

exports.contentCallbackTest = catchAsync(async (req, res, next) => {
  console.log("contentCallback:::test:::", req?.body)
  res.status(200).json(
    {
      messageType: 1,
      msisdn: req.body.msisdn,
      serviceCode: req.body.serviceCode,
      // ussdString: 'Welcome to Lucky Bag\n1. Japa Deluxe (#100)\n2. Oshofri (#50)\n3. Big Bag (#200)\n4. Mega Flex (#500)\n5. Cashout\n6. Winnings\n7. Unsubscribe.',
      // ussdString: 'Hello, choose a menu\n1. Balance\n2. Exit',
      ussdString: "Successful, we are working on this service 😅😅😅",

    }
  )
});

exports.forwardSubscriptions = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req?.body, [P.from, P.to, P.accountId])
  if (missing?.length > 0) {
    return next(new AppError(400, `Missing fields: ${missing}`))
  }
  const from = req?.body?.from
  const to = req?.body?.to

  const account_ = await getProfileByKey({ where: { id: req?.body?.accountId } })

  if (!account_) {
    return next(new AppError(404, "User not found"))
  }

  const services = await fetchUserServices(req?.body?.accountId)
  if (!services) {
    return next(new AppError(400, `Service for account, ${req?.body?.accountId} doesn't exist`))
  }
  res.status(200).json({ "msg": "working" })
  for (let i = 0; i < services?.length; i++) {
    const service = services[i]
    const limit = 10
    let batch = 0

    const count = await countSubscriptions(service?.serviceId, from, to)
    const max_batch = Math.ceil(count[0]?.totalCount / limit)
    let timeOut = 10000
    // const promises = []

    while (batch < max_batch) {
      const skip = batch * limit
      setTimeout(() => {
        getSubscriptions(service?.serviceId, from, to, limit, skip).then((data) => {
          console.log("length of Data::::", data?.length, "serviceId:::", service?.serviceId)
          for (let index = 0; index < data.length; index++) {
            const spec_subscription = data[index];
            processSubscription(spec_subscription, service, account_)
          }

        })
      }, timeOut)
      timeOut += 5000
      batch += 1

    }


  }
})

function processSubscription(sub_trx, service, account_,) {
  // setTimeout( () => {
  let response = {};
  let type;
  const payload = sub_trx?.payload;

  if (sub_trx?.network === "MTN") {
    response.from = payload?.callingParty;
    response.serviceId = payload?.serviceId;
    response.transactionId = payload?.sequenceNo;
    response.amountCharged = payload?.chargeAmount;
    response.productId = payload?.requestedPlan;
    response.msg = "";

    if (["SN", "ES"].includes(payload?.operationId)) {
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.INITIAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.SUCCESS;
    } else if (["YR", "YC", "RR", "GR"].includes(payload?.operationId)) {
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.RENEWAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.SUCCESS;
    }
    else if (["EF", "SF"].includes(payload?.operationId)) {
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.INITIAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.FAILED;
      response.msg = payload?.result;
    } else if (payload?.operationId === "YF") {
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.RENEWAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.FAILED;
      response.msg = payload?.result;
    } else if (["ACI", "YD"].includes(payload?.operationId)) {
      type = "unsub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.UNSUB;
      response.msg = payload?.result;
    } else if (payload?.result?.toLowerCase() == "success") {
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.RENEWAL;
      response.status = SERVICE_SUBSCRIPTION_TYPE.SUCCESS;
      response.msg = payload?.result;
    }
    else {
      type = "sub";
      response.type = SERVICE_SUBSCRIPTION_TYPE.INVALID;
      response.status = SERVICE_SUBSCRIPTION_TYPE.FAILED;
      response.msg = payload?.result;
    }
  } else if (sub_trx?.network === "GLO") {
    type = payload?.UpdateType === '2' ? "unsub" : "sub";
    response.from = payload?.From;
    response.serviceId = payload?.ProductID;
    response.transactionId = payload?.OrderMsgId;
  }

  const urls = type === "sub" ? service?.subscriptionCallbackUrl : service?.unsubscriptionCallbackUrl;
  // console.log("response:", response);
  urls.split(',').forEach(url => {

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', "BR-X-Signature": generateSignature(account_?.live_secret_key, response) },
      body: JSON.stringify(response),
    })

      .catch(error => { console.log(`Error fetching ${url}:`, error) });

  })

}
