const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { SMS_PRICING, ZOHO_LAYOUT_MODULES, BIND_TYPE } = require("./consts")
// const AppError = require('../helpers/appError');
// const { update_bulk_sms, uploadTransaction } = require('../redundant/base/query');
const P = require("./params");
const fs = require("fs");
const PDFDocument = require("pdfkit-table");
const xml2js = require('xml2js');
// const fetch = require('node-fetch');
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

exports.createAccountID = () => {
  return 'BV' + randToken.generator().generate(9, "01234567899876543210973243409877765463456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")
}

exports.genRandom = (len) => {
  return 'BV' + randToken.generator().generate(len, "01234567899876543210973243409877765463456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")
}

exports.genRandomPassword = (len) => {
  return randToken.generator().generate(len, "01234567899876543210973243409877765463456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")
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

      console.log("for reciepient::::", reciepients[reciepient_stop_index])

      let spec_rate = rate[reciepients[reciepient_stop_index][P.network]];

      console.log("rate_to_use::::", rate_to_use, "::::balance:::", type_balance, ":::::spec_rate:::::", spec_rate, "::::bucket_id::::", spec_bucket?.id);

      // console.log("type balance::::", type_balance)

      if (Number(spec_rate) > type_balance) {
        // entered here
        console.log("switching to different balance",)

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
        } else {
          balance_sufficient = true
          spec_bucket[param_] = type_balance -= Number(spec_rate);
          // balance_update_list.push({ param: param_, ammount_used: Number(spec_rate), id: spec_bucket?.id, msisdn:})

        }
      } else {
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

      if (balance_sufficient) {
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

exports.createSmppCredentials = (userId, type) => {
  bind = BIND_TYPE[type]

  return {
    userId,
    systemId: `${this.genRandomPassword(15)}`,
    password: `${this.genRandomPassword(7)}`,
    type: bind
  }
}

