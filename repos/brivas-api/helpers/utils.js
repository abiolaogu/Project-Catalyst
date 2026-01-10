const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { SMS_PRICING, ZOHO_LAYOUT_MODULES } = require("./consts")
// const AppError = require('../helpers/appError');
const { update_bulk_sms, uploadTransaction } = require('../db/base/query');
const P = require("./params");
const fs = require("fs");
const PDFDocument = require("pdfkit-table");
const xml2js = require('xml2js');
const fetch = require('node-fetch');
const randToken = require("rand-token")
const crypto = require("crypto")
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");


const s3 = new S3Client({ accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY, region: process.env.S3_REGION })

exports.pExCheck = (reqParams, array) => {
  let resp = [];
  reqParams = JSON.parse(JSON.stringify(reqParams));
  array.forEach(param => {
    if (!reqParams.hasOwnProperty(param) || reqParams[param] == "") {
      resp.push(param);
    }
  });
  return resp;
}

exports.pInCheck = (reqParams, array) => {
  let resp = [];
  if (reqParams) {
    if (Array.isArray(reqParams)) {
      reqParams.forEach(item => {
        if (!array.includes(item)) {
          resp.push(item);
        }
      });
    } else {
      for (let key in reqParams) {
        if (!array.includes(key)) {
          resp.push(key);
        }
      }
    }
  }
  return resp;
}

exports.isTest = (secretKey) => {
  return secretKey?.startsWith('tk_');
}

exports.isMTN = (subscriber) => {
  subscriber = this.replaceAllChars(subscriber);
  return /^(0803|234803|0703|234703|0903|234903|0906|234906|0913|234913|0916|234916|0806|234806|0704|234704|0706|234706|0707|234707|0813|234813|0810|234810|0814|234814|0816|234816|07025|2347025|07026|2347026)/.test(subscriber);

}

exports.isTOK9JA = (subscriber) => {
  subscriber = this.replaceAllChars(subscriber);
  return /^(020137|0137|234137|020937|0937|234937)/.test(subscriber); //we might have to change this..
}

exports.isGLO = (subscriber) => {
  subscriber = this.replaceAllChars(subscriber);
  return /^(0805|234805|0705|234705|0807|234807|0811|234811|0815|234815|0905|234905|0915|234915)/.test(subscriber);
}

exports.is9Mobile = (subscriber) => {
  subscriber = this.replaceAllChars(subscriber);
  return /^(0809|234809|0909|234909|0908|234908|0817|234817|0818|234818)/.test(subscriber);
}

exports.isAirtel = (subscriber) => {
  subscriber = this.replaceAllChars(subscriber);
  return /^(0802|234802|0808|234808|0708|234708|0812|234812|0701|234701|0902|234902|0907|234907|0901|234901|0904|234904|0911|234911|0912|234912)/.test(subscriber);
}

exports.sms_cred = (type) => {
  const creds = {
    "promotional": process.env.SDP_PROMOTIONAL_BULK_SMS_TOKEN,
    "corporate": process.env.SDP_CORPORATE_BULK_SMS_TOKEN,
    "transactional": process.env.SDP_TRANSACTIONAL_BULK_SMS_TOKEN,
    "MT": process.env.SDP_SMS_MT_TOKEN
  }
  return creds[type];
}

exports.getDateTime = (options) => {
  let dt = new Date().toISOString();
  // let dt = new Date().toLocaleString('ng', { timeZoneName: 'short' });
  // let dt = new Date().toUTCString();
  if (options?.dOnly) return dt.split('T')[0];
  return dt;
}

exports.getDateTime2 = (options) => {
  try {
    // // let dt = new Date().toISOString();
    // let dt = new Date().toLocaleString('en-NG', {
    //     timeZone: 'Africa/Lagos',
    //     // timeZoneName: 'short'
    // });
    // // let dt = new Date().toUTCString();
    // const dd = new Date(dt);
    // console.log('1', dd.toString());
    // console.log('2', dd.toISOString());
    // console.log('3', dd.toJSON());
    // console.log('4', dd.toLocaleString());
    // console.log('5', dd.toUTCString());

    const date = new Date();
    console.log('---------------date----------------', date);
    const d = new Intl.DateTimeFormat('en-NG', {
      timeZone: 'Africa/Lagos',
      // timeZoneName: 'long',
      dateStyle: 'short',
      timeStyle: 'long',
    }).format(date);
    console.log('---------------d----------------', d);

    // if (options?.dOnly) return dt.split('T')[0];
    return new Date(d);
  } catch (error) {
    console.log('error', ':::', error);
  }
}

exports.getDateTimeWithIntl = () => {
  const date = new Date();
  const d = new Intl.DateTimeFormat('en-NG', {
    timeZone: 'Africa/Lagos',
    // timeZoneName: 'long',
    dateStyle: 'short',
    timeStyle: 'long',
  }).format(date);
  return d;
}

exports.getDateTimeWithZone = (zone) => {
  return new Date(new Date().toLocaleString('en-US', { timeZone: zone ?? 'Africa/Lagos' }));
}

exports.replaceAllChars = (contact) => {
  try {
    // return contact.replace(/[^a-zA-Z0-9\+]/g, ''); //remove all special characters
    return contact.replace(/[^0-9]/g, "")
  } catch (error) {
    console.log(`-------replaceAllChars-------${error}------replaceAllChars--------`);
    return contact;
  }
}

exports.formatContact = (contact, prefix) => {
  contact = this.replaceAllChars(contact);
  contact = contact.startsWith('0') && contact.length == 11 ? contact.replace('0', prefix ?? '234') : contact;
  // console.log("c:::", contact)
  return contact;
}

exports.formatContactReverse = (contact, prefix) => {
  contact = this.replaceAllChars(contact);
  contact = contact.startsWith('234') && contact.length == 13 ? contact.replace('234', prefix ?? '0') : contact;
  return contact;
}

exports.setCookie = (req, value, secret) => {
  const expires = 1 * 60 * 60000; //One hour
  // const expires = new Date(Date.now() + 900000); //15mins
  const token = jwt.sign({ payload: value }, secret ? secret : process.env.UN_AUTH_SECRET, { expiresIn: expires });
  req.session.token = token;
  // console.log("this is our session::::",req.session)

  // res.cookie('ssc', token, {
  //     maxAge: expires,
  //     httpOnly: true,
  //     // hostOnly: false,
  //     secure: false, //process.env.NODE_ENV != 'development',
  //     // sameSite: 'none',
  //     // domain: process.env.DOMAIN,
  // });

}

exports.refreshZohoToken = async () => {
  const resp = await fetch(`${process.env.ZOHO_ACCOUNT}/oauth/v2/token?refresh_token=${process.env.ZOHO_REFRESH_TOKEN}&client_id=${process.env.ZOHO_CLIENT_ID}&client_secret=${process.env.ZOHO_CLIENT_SECRET}&grant_type=refresh_token`, {
    method: 'POST'
  });
  console.log('refreshZohoToken 0 :::', resp.status);
  const json = await resp.json();
  console.log('refreshZohoToken 1 :::', json);
  return json?.access_token;
}

exports.pushServiceToZoho = async (data) => {
  const resp = { status: false };
  try {
    const token = await this.refreshZohoToken();
    console.log('refreshZohoToken 2 :::', token);
    const zoho = await fetch(`${process.env.ZOHO_API}/crm/v3/${ZOHO_LAYOUT_MODULES.BRIVAS}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Zoho-oauthtoken ${token}` },
      body: JSON.stringify({ data }),
    });
    const json = await zoho.json();
    if (json?.data) {
      resp.status = json.data[0].status;
      resp.msg = json.data[0].message;
      if (resp.status == 'success') {
        resp.data = { zoho_id: json.data[0].details.id };
      }
      if (json.data[0]?.details) {
        resp.details = json.data[0].details;
      }
    } else {
      resp.msg = json.message;
    }
  } catch (err) {
    resp.msg = err.message;
  }
  console.log('pushServiceToZoho :::', resp);
  return resp;
}

exports.updateServiceInZoho = async (updateData) => {
  const resp = { status: false };
  try {
    console.log('Starting updateServiceInZoho with update data count:', updateData.length);
    
    const token = await this.refreshZohoToken();
    console.log('updateServiceInZoho - Token obtained:', token ? 'Success' : 'Failed');
    
    if (!token) {
      throw new Error('Failed to obtain Zoho access token');
    }

    if (updateData.length === 0) {
      console.log('updateServiceInZoho - No data to update');
      resp.status = true;
      resp.msg = 'No data to update';
      resp.updatedCount = 0;
      return resp;
    }

    // Process in batches
    const batchSize = 100;
    let totalUpdated = 0;

    for (let i = 0; i < updateData.length; i += batchSize) {
      const batch = updateData.slice(i, i + batchSize);
      console.log(`\n--- Processing update batch ${Math.floor(i/batchSize) + 1} ---`);
      console.log('updateServiceInZoho - Batch size:', batch.length);

      // First, search for existing records to get their Zoho IDs
      const serviceIds = batch.map(item => item.Service_ID);
      const uniqueServiceIds = [...new Set(serviceIds)];
      
      console.log('updateServiceInZoho - Searching for Service IDs:', uniqueServiceIds);

      // Build search criteria
      const criteriaArray = uniqueServiceIds.map(id => `(Service_ID:equals:${id})`);
      const criteriaString = criteriaArray.join(' or ');

      // Zoho search API expects GET with criteria as query param
      const searchUrl = `${process.env.ZOHO_API}/crm/v3/${ZOHO_LAYOUT_MODULES.BRIVAS}/search?criteria=${encodeURIComponent(criteriaString)}`;

      let searchResponse, searchJson;
      try {
        searchResponse = await fetch(searchUrl, {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json', 
            'Authorization': `Zoho-oauthtoken ${token}` 
          }
        });
        console.log('updateServiceInZoho - Search response status:', searchResponse.status);

        if (!searchResponse.ok) {
          const errorText = await searchResponse.text();
          console.error('updateServiceInZoho - Search failed:', errorText);
          continue;
        }

        searchJson = await searchResponse.json();
        console.log('updateServiceInZoho - Found records count:', searchJson.data?.length || 0);
      } catch (err) {
        console.error('updateServiceInZoho - Error during search:', err);
        continue;
      }

      if (!searchJson.data || searchJson.data.length === 0) {
        console.log('updateServiceInZoho - No existing records found for this batch');
        continue;
      }

      // Create a map of Service_ID to Zoho record ID
      const serviceIdToZohoId = {};
      searchJson.data.forEach(record => {
        serviceIdToZohoId[record.Service_ID] = record.id;
      });

      // Prepare update payload
      const updatePayload = batch
        .filter(item => serviceIdToZohoId[item.Service_ID]) // Only update records that exist
        .map(item => ({
          id: serviceIdToZohoId[item.Service_ID],
          Amount: item.Amount
        }));

      console.log('updateServiceInZoho - Records to update:', updatePayload.length);
      console.log('updateServiceInZoho - Sample update data:', updatePayload.slice(0, 3));

      if (updatePayload.length === 0) {
        console.log('updateServiceInZoho - No matching records to update in this batch');
        continue;
      }
      // Perform the update
      const updateUrl = `${process.env.ZOHO_API}/crm/v3/${ZOHO_LAYOUT_MODULES.BRIVAS}`;
      let updateResponse, updateJson;
      try {
        updateResponse = await fetch(updateUrl, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json', 
            'Authorization': `Zoho-oauthtoken ${token}` 
          },
          body: JSON.stringify({
            data: updatePayload
          })
        });

        console.log('updateServiceInZoho - Update response status:', updateResponse.status);

        updateJson = await updateResponse.json();
        console.log('updateServiceInZoho - Update response:', JSON.stringify(updateJson, null, 2));

        if (updateJson.data) {
          const successfulUpdates = updateJson.data.filter(item => item.status === 'success').length;
          totalUpdated += successfulUpdates;
          console.log(`updateServiceInZoho - Successfully updated ${successfulUpdates} records in this batch`);
        } else if (updateJson.code || updateJson.message) {
          console.error('updateServiceInZoho - Update error:', updateJson);
        }
      } catch (err) {
        console.error('updateServiceInZoho - Error during update:', err);
        continue;
      }

      // Wait 2 minutes between batches to avoid rate limiting
      if (i + batchSize < updateData.length) {
        console.log('updateServiceInZoho - Waiting 2 minutes before next batch...');
        await new Promise(resolve => setTimeout(resolve, 120000));
      }
    }

    resp.status = true;
    resp.msg = `Successfully updated ${totalUpdated} records in Zoho`;
    resp.updatedCount = totalUpdated;
    console.log('updateServiceInZoho - Final result:', resp);

  } catch (err) {
    console.error('updateServiceInZoho - Error:', err);
    console.error('updateServiceInZoho - Error stack:', err.stack);
    resp.msg = err.message;
    resp.error = err;
  }
  
  console.log('updateServiceInZoho - Final response:', resp);
  return resp;
}


exports.sendEmail = (subject, to, html, attachments, envelope) => { //attachments should be an array; envelope is a json containing a 'to' and 'cc'
  try {
    const smtpTransport = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: process.env.MAIL_PORT,
      secure: true,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PWD,
      }
    });

    const mailOptions = {
      from: `"BRIVAS" <${process.env.MAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      html,  // html body
    };
    if (attachments) {
      mailOptions.attachments = attachments;
    }

    if (envelope) {
      envelope.from = process.env.MAIL_USER
      mailOptions.envelope = envelope;
    }

    // mailOptions.cc = envelope.cc

    smtpTransport.sendMail(mailOptions, (err, result) => {
      if (err) {
        console.log('Error occurred while sending mail:::', err);
        return false;
      }
      console.log('Message sent:', result);
      return true;
    });
  } catch (err) {
    console.log('sendEmail', err.message);
  }
}

exports.sendMessage = async (message, tok9ja, mnos, from, sdp_sid, sdp_token, sdp_sms_token, ref_id, bulk_sms_id) => {
  // sdp_sms_token differentiates message types
  // 1. transactional
  // 2. corporate
  // 3. promotional
  // 4. SMS_MT

  let data = [];
  let status;
  if (tok9ja.length > 0) { //tok9ja
    const resp = await fetch(`https://${sdp_sid}:${sdp_token}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${sdp_sid}/SMS/Messages.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        From: from,
        To: tok9ja.toString(),
        Body: message,
        // StatusCallback: req.body?.callback_url,
        StatusCallback: `${process.env.BASE_URL}/tok9ja/sms/mt/dlr`,
      }),
    });
    // console.log(resp)
    if (resp.status != 200) {
      return false
    }
    const json = await resp.json();
    data.push({ transactionId: json.sid, type: "tok9ja", });
  }

  if (mnos.length > 0) { //MNOs
    const to = mnos.toString();

    // const resp = await fetch(`http://102.217.214.3:8080/restcomm/sendSms`, {
    const resp = await fetch(`https://smsc.brivas.io/restcomm/sendSms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Authorization': `Bearer ${sdp_sms_token}` },
      body: new URLSearchParams({
        sender: from,
        to: to,
        msg: message,
        refId: ref_id
        // StatusCallback: `${process.env.BASE_URL}/bulk-sms/callback/${mnos.toString()}` //replace this when threading is figured out.
      }),
    });
    const text = await resp.text();
    console.log("msg response:::: ", text)
    if (resp.status != 200) {
      return false
    };
    // const text = await resp.text();

    data.push({ transactionId: text?.split(':')[1].replace(/(\r\n|\n|\r)/gm, ''), "type": "mnos" });
  }
  if (bulk_sms_id) {
    if (data) {
      status = P.status_sent
    } else {
      status = P.status_failed
    }
    await update_bulk_sms(bulk_sms_id, { "status": status })
  }
  return data
}

exports.sendMessageV2 = async (system_id, source_addr, dest_addr, message, type) => {
  // 5 is used for bulk sms -> it was assumed BULK is using SenderIds 
  // 4 is used for MT, -> it was assumed MT is using shortcodes
  let source_ton
  if (type == "bulk") {
    source_ton = 5
  } else {
    source_ton = 4
  }


  // console.log({
  //       "system_id": system_id,
  //       "source_addr": source_addr,
  //       "source_addr_ton": source_ton,
  //       "source_addr_npi": 0,
  //       "destination_addr": dest_addr,
  //       "dest_addr_ton": 1,
  //       "dest_addr_npi": 1,
  //       "registered_delivery": 1,
  //       "data_coding": 0,
  //       "short_message": message
  // })
  // source_npi = type
  //   const x = {
  //     "system_id": "bulk_trans", // this changes
  //     "source_addr": "BRTrans",
  //     "source_addr_ton": 5,
  //     "source_addr_npi": 0,
  //     "destination_addr": 
  //      [
  //         "2349033987126",
  //         "2348140202159",
  //         "2349122921254",
  //         "2349117052773",
  //         "2347075577487",
  //         "2349150977148",
  //         "2348110193020",
  //         "2348106949217",
  //         "2347082145888",
  //         "2348165661377",
  //         "2349073707533"
  //     ],
  //     "dest_addr_ton": 1,
  //     "dest_addr_npi": 1,
  //     "registered_delivery": 1,
  //     "data_coding": 0,
  //     "short_message": "BULK Trans Test Ch."
  // }

  try {
    const resp = await fetch(process.env.SMSC_V2_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        system_id: system_id,
        source_addr: source_addr,
        source_addr_ton: source_ton,
        source_addr_npi: 0,
        destination_addr: dest_addr,
        dest_addr_ton: 1,
        dest_addr_npi: 1,
        registered_delivery: 1,
        data_coding: 0,
        short_message: message
      })
    });
    console.log("sendMessageV2 ::: resp.status ::::", resp.status);
    if (resp.status == 200) {
      const json = await resp.json();
      console.log("sendMessageV2 ::: json ::::", json);
      return [json, true];
    } else {
      console.log("error::::::sendMessageV2:::notCatch::::", await resp.text());
      return ["Unable to send sms", false];
    }
  } catch (error) {
    console.log(`error:::sendMessageV2:::${error.name}`, error);
    return ["Unable to send sms", false];
  }
}

exports.sendMessagetok9ja = async (message, tok9ja_number, from, sdp_sid, sdp_token) => {

  const resp = await fetch(`https://${sdp_sid}:${sdp_token}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${sdp_sid}/SMS/Messages.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      From: from,
      To: tok9ja_number,
      Body: message,
      // StatusCallback: req.body?.callback_url,
      StatusCallback: `${process.env.BASE_URL}/tok9ja/sms/mt/dlr`,
    }),
  });


  if (resp.status != 200) {
    try {
      console.log(`tok9ja failed :::: resp::::: ${await resp.text()}`)
    } catch {

    }
    return false
  }

  const json = await resp.json();
  return { transactionId: json.sid, type: "tok9ja", };
}

exports.calculate_discount = (UNIT) => {
  let price_per_unit = SMS_PRICING.UNIT_PRICE
  if (UNIT > SMS_PRICING.BASE_UNIT) { price_per_unit = SMS_PRICING.UNIT_PRICE - (UNIT / SMS_PRICING.BASE_UNIT) / 10; }
  return price_per_unit;
}

exports.createSDPSubAccount = async (username, email) => {
  try {

    // console.log("reached here ::: 2")
    const acc_sid = process.env.Account_SID
    const acc_token = process.env.Auth_Token
    const sdp_domain = process.env.SDP_DOMAIN
    const sdp_password = process.env.SDP_PWD;

    const credentials = `${acc_sid}:${acc_token}`
    const token = Buffer.from(credentials).toString('base64')

    // const resp = await fetch(`https://${process.env.Account_SID}:${process.env.Auth_Token}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts.json`, {
    const url = process.env.NODE_ENV == 'development' ? `http://${sdp_domain}/restcomm/2012-04-24/Accounts.json` : `https://${sdp_domain}/restcomm/2012-04-24/Accounts.json`
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${token}`

      },
      body: new URLSearchParams({
        // FriendlyName: business_name ?? username,
        FriendlyName: username,
        Status: 'active',
        Password: sdp_password,
        Role: 'Administrator',
        EmailAddress: email,
      }),
    });

    if (resp.status == 200) {
      const json = await resp.json()
      const sdp_sid = json.sid;
      const sdp_token = json.auth_token;
      const other_sid = json?.account_sid
      const sdpFriendlyName = json.friendly_name

      return {
        success: true,
        err: [],
        data: { "sdp_password": sdp_password, "sdpFriendlyName": sdpFriendlyName, "sdp_sid": sdp_sid, "sdp_token": sdp_token, "sid": other_sid }
      }
    } else {
      const text = await resp.text();

      return {
        success: false,
        err: [text]
      }

    }
  } catch (error) {
    console.log("sdp_error::: ", error.message)
  }
}

exports.create_pdf = async (user_id, table_data) => {
  const doc = new PDFDocument({ margin: 30, size: 'A4' });
  doc.pipe(fs.createWriteStream(`./pdfs/${user_id}.pdf`));

  const table = {
    title: "Daily Calls",
    // subtitle: "Subtitle",
    headers: ["msisdn", "destination", "duration", "date"],
    rows: table_data.map(data => [data.msisdn, data.duration, data.dest, data.date]),
  };
  // options
  const options = {}

  doc.table(table, options);

  // done!
  // doc.end()
  doc.end();
}

exports.upload_document_to_wasabi = async (filePath) => {
  fs.createReadStream(path).on("data", () => {

  })
}

exports.senderIdRequesToMNO = async () => { }

const generateRefId = (accountId, caseUID, sid, len) => {
  // NOTE: clientCorrelatorId will be in this pattern: BV084669857-7dht35-234102200007111-WMBm5h9nxp
  // BV084669857 - Account ID
  // 7dht35 - SMS MT use case ID
  // 234102200007111 - Use case unique ID (e.g service ID)
  // WMBm5h9nxp - Random unique ID

  const ref_rand = randToken.generate(len, "ABCDEFGHHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890")
  let ref
  if (sid) {
    ref = `${accountId}-${caseUID}-${sid}-${ref_rand}`
  } else {
    ref = `${accountId}-${caseUID}-${ref_rand}`
  }

  return ref
}

exports.generateSignature = (secret, data) => {
  const hash = crypto.createHmac('sha512', secret).update(JSON.stringify(data)).digest('hex');
  return hash
}

exports.uploadDocsToS3 = async (filePath, newFilename) => {
  const file = fs.createReadStream(filePath).on("error", (err) => {
    console.log("error reading file", err.message)
    return { "success": false }
  })

  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: newFilename,
    Body: file
  }

  const object = new PutObjectCommand(params)

  const resp = await s3.send(object)

  console.log("s3 bucket response 1", resp)
  return { "success": true }

  // s3.upload({Bucket: process.env.S3_BUCKET, })

  // const s3Client = new S3Client({
  //   region: process.env.S3_REGION,
  //   credentials: {
  //     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  //     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  //   },

  // });

  // // Ensure the environment variables are present
  // const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  // const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  // const region = process.env.AWS_REGION;

  // if (!accessKeyId || !secretAccessKey || !region) {
  //   // throw new Error("Missing AWS environment variables");
  //   throw new Error("Missing AWS environment variables");
  // }

  // Initialize the S3 client


  // finish from here.
  // export const UploadURL = async function (file:any) {
  //   const bucketName = 'hollavox-images';
  //   const putObjectCommand = new PutObjectCommand({
  //     Bucket: bucketName,
  //     Key: file.name,
  //     Body: file,
  //     ContentType: file.type,
  //   });
  //   try {     
  //     // const data = await s3.putObject()
  //     const data = await s3Client.send(putObjectCommand);
  //     if(data){
  //       console.log('File uploaded successfully:', data.ETag);
  //       return `https://${bucketName}.s3.eu-central-1.amazonaws.com/${file.name}`;
  //     }else{
  //       return "Something is wrong: Couldn't upload file";
  //     }
  //   } catch (error) {
  //     console.log(error);
  //     console.error('Error uploading file:', error);
  //   }
  // };
}

// exports.initiatePayment = async (amount, units, user, email, option, meta_d) => {
exports.initiatePayment = async (amount, user, email, option, meta_d) => {
  const { callbackUrl } = option;
  const brPayId = process.env.BR_PAY_ID
  // const callback_url = "https://brivas.io/dashboard"
  const trxId = `${randToken.generate(5, "ABCDEFGHHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890")}-${randToken.generate(5, "ABCDEFGHHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890")}`
  const brPay_url = process.env.BR_PAY_URL //any extra thing would be included in the meta data, only amount and email will be passed in the normal request
  const trxData = {
    amount,
    trxId,
    accountId: user
  }
  try {
    // const meta = { user, units, trxId, ...meta_d };
    const meta = { user, trxId, ...meta_d };
    const body = { amount, email, meta };
    if (option?.callbackUrl) {
      body.callbackUrl = callbackUrl;
    }
    const req = await fetch(brPay_url, {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        'Content-type': "application/json",
        'Authorization': `Bearer ${brPayId}`
      }
    });
    if (!req?.ok) {
      trxData.status = "Failed"
    }
    await uploadTransaction(trxData);
    const resp = await req?.json();

    // console.log(await req.text())
    return resp;
  } catch (error) {
    trxData.status = 'Failed';

    console.error({type: "payment", error: error, timestamp: new Date()})
    await uploadTransaction(trxData);
    return { success: false, msg: "Error generating payment" }
  }

}

exports.checkSlug = (req, slug) => {
  return req?.user?.user_apps?.filter((item) => {
    return item.slug == slug && item?.isEnabled
  })
}

exports.validateClientSid = async (sdp_sid, sdp_token, client_sid) => {
  const url = `https://${sdp_sid}:${sdp_token}@${process.env.SDP_DOMAIN}/restcomm/2012-04-24/Accounts/${sdp_sid}/Clients/${client_sid}.json`;
  const resp = await fetch(url)

  if (resp.ok) {
    return await resp.json()
  } else {
    return
  }
}



exports.createSessionId = () => {
  // Generate a random 20-character string using random bytes
  const randomBytes = crypto.randomBytes(15); // 15 bytes = 30 hex characters
  return randomBytes.toString('hex').slice(0, 20); // Truncate to 20 characters
};

exports.createAccountID = () => {
  return 'BV' + randToken.generator().generate(9, "01234567899876543210973243409877765463456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")
}

exports.resellerVerifyDNS = async (domain) => {
  const resp = await fetch(`${process.env.BULK_SMS_SERVER_DOMAIN}/verify`, {
    method: "POST",
    headers: { "Content-Type": 'application/json' },
    body: JSON.stringify({
      domain,
      // expected_ip: process.env.BULK_SMS_SERVER_IP
    }),
  });
  // if (resp.status == 404) return next(new AppError(500, "Domain not pointing to the right IP address."));
  // if (resp.status != 200) return next(new AppError(500, "Unable to create the sub domain."));

  console.log('resp.status :::', resp.status);
  const json = await resp.json();
  console.log('json :::', json);

  return { statusCode: resp.status, json };
}

exports.genReference = generateRefId

exports.calculateRatesPerReciepient = (type, reciepients = [], bucket) => {
  `
  Calculates if user can use available buckets to send smses.
  Returns { reciepients: (constains the rates for each reciepient), balance_update_list: (contains a list of bucket updates for deduction), balance_sufficient: (boolean indicating if balance is sufficient or not) }

  `
  const balance_update_list = [];
  let reciepient_stop_index = 0;
  let balance_sufficient = true

  for (let index = 0; index < bucket.length; index++) {
    const spec_bucket = bucket[index];

    // Decide whether to use 'unit' or 'wallet'
    let rate_to_use = spec_bucket[`sms_${type}_unit_balance`] > 0 ? "unit" : "wallet";
    

    let param_ = rate_to_use === "unit"
      ? `sms_${type}_unit_balance`
      : "balance"

    let type_balance = rate_to_use === "unit"
      ? spec_bucket[`sms_${type}_unit_balance`]
      : spec_bucket["balance"];

    let rate = rate_to_use === "unit"
      ? spec_bucket[`${type}_sms_rate`]["unit"]
      : spec_bucket[`${type}_sms_rate`]["wallet"];

    let max_reached = false;


    // console.log("type_balance:::", type_balance)

    let amount_used = 0.0

    while (!max_reached && reciepient_stop_index < reciepients.length) {

      // console.log("for reciepient::::", reciepients[reciepient_stop_index])
    
      let spec_rate = rate[reciepients[reciepient_stop_index][P.network]];

      // console.log("rate_to_use::::", rate_to_use, "::::balance:::", type_balance, ":::::spec_rate:::::", spec_rate, "::::bucket_id::::",  spec_bucket?.id);

      // console.log("type balance::::", type_balance)

      if (Number(spec_rate) > type_balance) {
        // entered here
        // console.log("switching to different balance", )

        // check the other tyoe of balance to see if it can be used instead of only one balance before setting balance sufficient to false
        rate_to_use = rate_to_use == "unit" ? "wallet" : "unit"
        param_ = rate_to_use === "unit"
          ? `sms_${type}_unit_balance`
          : "balance"

        rate = rate_to_use === "unit"
          ? spec_bucket[`${type}_sms_rate`]["unit"]
          : spec_bucket[`${type}_sms_rate`]["wallet"];

        spec_rate = rate[reciepients[reciepient_stop_index][P.network]];

        
        let type_balance = rate_to_use === "unit"
          ? spec_bucket[`sms_${type}_unit_balance`]
          : spec_bucket["balance"];

        // before deduction
        // console.log("rate_to_use::before deduction::", rate_to_use, "::::balance:::", type_balance, ":::::spec_rate:::::", spec_rate, "::::bucket_id::::",  spec_bucket?.id);

        if (Number(spec_rate) > type_balance) {
          max_reached = true;
          balance_sufficient = false
        }else{
          balance_sufficient = true
          spec_bucket[param_] = type_balance -= Number(spec_rate);
          // balance_update_list.push({ param: param_, ammount_used: Number(spec_rate), id: spec_bucket?.id, msisdn:})

        }
      }else{
        balance_sufficient = true
        spec_bucket[param_] = type_balance -= Number(spec_rate);
      }


      if (!max_reached && balance_sufficient) {
        // balance_sufficient = true
        amount_used += Number(spec_rate)
        reciepients[reciepient_stop_index]["rate"] = spec_rate;
        reciepients[reciepient_stop_index]["originBucketId"] = spec_bucket?.id
        reciepient_stop_index++;
      }

      if(balance_sufficient){
        balance_update_list.push({ param: param_, ammount_used: Number(spec_rate), id: spec_bucket?.id })
      }

    }
    
  }
  const bucket_update = sumAmountsByBucketAndParam(balance_update_list)

  return { reciepients, bucket_update, balance_sufficient }

};

function sumAmountsByBucketAndParam(data) {
  const map = new Map();

  data.forEach(({ id, param, ammount_used }) => {
    const key = `${id}-${param}`;
    if (!map.has(key)) {
      map.set(key, { id, param, ammount_used: 0 });
    }
    map.get(key).ammount_used += ammount_used;
  });

  return Array.from(map.values());
}

// exports.getUnitEquivalent(){
  
// }