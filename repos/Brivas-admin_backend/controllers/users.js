const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');
const { MNO_MAILS } = require("../helpers/consts")
const { pExCheck, sendEmail, createSDPSubAccount, getDateTime, createSmppCredentials } = require('../helpers/utils');
const moment = require("moment");
const randtoken = require("rand-token");
const { register, get_users, getUserDetail, deleteUserRecord, logSMPPCredentials } = require('../db/query/user');
const { success, notFound, generalError } = require('../helpers/statusCodes');
const { Op } = require('sequelize');
const { hashSync } = require("bcryptjs")

exports.create_user = catchAsync(async (req, res, next) => {

  const missing = pExCheck(req.body, [P.email, P.first_name, P.last_name, P.business_name, P.username]);
  if (missing > 0) return next(new AppError(400, "Missing fields"))

  const sdp_response = await createSDPSubAccount(req.body[P.username], req.body[P.business_name], req?.body?.email)
  if (!sdp_response.success) {
    return next(new AppError(400, sdp_response.err.toString()));
  }
  let data = {
    business: {
      name: req.body[P.business_name] ?? "",
      email: "",
      address: ""
    },
    username: req.body[P.username],
    email: req.body[P.email],
    first_name: req.body[P.first_name],
    last_name: req.body[P.last_name],
    sdpFriendlyName: sdp_response.data.sdpFriendlyName,
    sdp_password: sdp_response.data.sdp_password,
    sdp_sid: sdp_response.data.sdp_sid,
    sdp_token: sdp_response.data.sdp_token
  };


  const q = await register(data)
  if (!q) {
    return next(new AppError(400, "Error while onboarding user"))
  }


  const token = jwt.sign({ id: req.body.email }, process.env.UN_AUTH_SECRET, { expiresIn: 60 * 60 * 2 });
  const verification_url = `${process.env.WEB_URL}/reset-password?token=${token}`


  // const password = randtoken.generate(16,"01234567899876543210973243409877765463456789" )

  // const pwd = bcrypt.hashSync(password, parseInt(process.env.PWD_HASH_LENGTH));


  // sendEmail('Password reset', req.body[P.email], `<p>Kindly click <a href="${process.env.WEB_URL}/reset-password?token=${token}">here</a> to reset your account password.`);


  sendEmail('Welcome', req.body[P.email],
    `
    <!DOCTYPE html>
<html lang="en">
  <head>
    <meta http-equiv="content-type" content="text/html" charset="UTF-8" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BRIVAS Onboarding</title>
    <link rel="stylesheet" href="email.css" />
  </head>
  <body style="margin: 0">
    <center style="width: 100%; table-layout: fixed; padding-bottom: 40px">
      <table
        style="
          background-color: #fff;
          margin: 0 auto;
          width: 100%;

          border-spacing: 0;
          font-family: sans-serif;
          color: #4a4a4a;
        "
        width="100%"
      >
        <tr>
          <td>
            <table width="100%">
              <tr>
                <td style="text-align: center; padding: 30px">
                  <a href="#"
                    ><img
                      src="https://brivas.io/logo.png"
                      width="70"
                      title="logo"
                      alt=""
                  /></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding-bottom: 40px">
            <table width="100%">
              <tr>
                <td style="text-align: center; padding: 15px">
                  <p style="font-size: 20px; font-weight: bold">Welcome</p>

                  <p
                    style="
                      font-size: 15px;
                      line-height: 23px;
                      padding: 5px 0 15px;
                    "
                  >
                    Kindly click on the button below to complete the onboarding process by setting your password.
                  </p>

                  <a
                    href="${verification_url}"
                    style="
                      background-color: #4980d2;
                      color: #fff;
                      text-decoration: none;
                      padding: 12px 20px;
                      border-radius: 5px;
                      font-weight: bold;
                    "
                    >Continue</a
                  >
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background-color: #efefef">
            <table width="100%">
              <tr>
                <td style="padding: 30px 10px; text-align: center">
                  <a href="#"
                    ><img src="/images/logo.png" width="60" alt=""
                  /></a>
                  <a href="#"
                    ><img src="/images/white-facebook.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-instagram.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-linkedin.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-twitter.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-youtube.png" width="30"
                  /></a>
                  <p style="font-size: 13px">
                    40, Bashir Shittu Ave, Magodo phase 2
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td height="2" style="background-color: #4980d2"></td>
        </tr>
      </table>
    </center>
  </body>
</html>
    `);
  return res.status(200).json({ "msg": "Account Created for user" })

})

exports.create_user_2 = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req?.body, [P.email, P.username])
  if (missing.length > 0) {
    return next(new AppError(400, `Missing fields: ${missing.toLocaleString()}`))
  }

  const isEmailUsed = await login(req?.body?.email)
  if (isEmailUsed) {
    return next(new AppError(400, "Account exists for email provided."))
  }

  const password = randtoken.generate(16, "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*")

  const pwd = bcrypt.hashSync(password, parseInt(process.env.PWD_HASH_LENGTH));

  // const sdp_response = {}
  const sdp_response = await createSDPSubAccount(req.body[P.username], req?.body?.email)


  if (!sdp_response?.success) {
    return next(new AppError(400, sdp_response?.err?.toString()));
  }
  let data = {
    id: 'BV' + randtoken.generator().generate(12, "01234567899876543210973243409877765463456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
    username: req.body[P.username],
    email: req.body[P.email],
    // first_name: req.body[P.first_name],
    // last_name: req.body[P.last_name],
    sdpFriendlyName: sdp_response?.data?.sdpFriendlyName,
    sdp_password: sdp_response?.data?.sdp_password,
    sdp_sid: sdp_response?.data?.sdp_sid,
    sdp_token: sdp_response?.data?.sdp_token,
    password: pwd,
    test_secret_key: 'tk_' + randtoken.uid(31),
    live_secret_key: randtoken.uid(31),
    // phone_number: req.body[P.phone_number],
    // country_code: req.body[P.country_code],
    reg_time: getDateTime()
  };


  const q = await register(data)
  if (!q) {
    return next(new AppError(400, "Error while onboarding user"))
  }

  // const token = jwt.sign({ id: req.body.email }, process.env.UN_AUTH_SECRET, { expiresIn: 60 * 60 * 2 });
  // const verification_url = `${process.env.WEB_URL}/reset-password?token=${token}`

  sendEmail('Welcome to BRIVAS - Your Account Details', req.body[P.email],
    `
    <!DOCTYPE html>
<html lang="en">
  <head>
    <meta http-equiv="content-type" content="text/html" charset="UTF-8" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BRIVAS Onboarding</title>
    <link rel="stylesheet" href="email.css" />
  </head>
  <body style="margin: 0">
    <center style="width: 100%; table-layout: fixed; padding-bottom: 40px">
      <table
        style="
          background-color: #fff;
          margin: 0 auto;
          width: 100%;

          border-spacing: 0;
          font-family: sans-serif;
          color: #4a4a4a;
        "
        width="100%"
      >
        <tr>
          <td>
            <table width="100%">
              <tr>
                <td style="text-align: center; padding: 30px">
                  <a href="#"
                    ><img
                      src="https://brivas.io/logo.png"
                      width="70"
                      title="logo"
                      alt=""
                  /></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding-bottom: 40px">
            <table width="100%">
              <tr>
                <td style="text-align: left; padding-left: 30px; padding-right: 30px;">
                  <p style="font-size: 20px; font-weight: bold">Welcome</p>

                  <p
                    style="
                      font-size: 15px;
                      line-height: 23px;
                      padding: 5px 0 15px;
                      
                    "
                  >
                  Hello 🎉, <br>

                  Welcome to BRIVAS! We’re excited to have you on board. <br> Your account has been successfully created and below are your credentials and API key, which you can use to access BRIVAS services.<br><br>
                  
                  Your Account Details:<br>
                  Username/Email: ${req?.body[P.email]}<br>
                  Password: ${password}<br><br>
                  
                  Your API Keys:<br>
                  These API keys are your unique credentials for accessing BRIVAS services programmatically. Please keep them secure.<br>
                  TEST Key: ${data.test_secret_key}<br>
                  LIVE Key: ${data.live_secret_key}<br><br>

                  How to Get Started:<br>
                  Use the provided API key to authenticate your requests.<br>
                  Refer to our API documentation for integration guidelines: https://billyronksglobal.stoplight.io/docs/brivas/mw0gpz7bqy6ox-overview .<br><br>
                  If you have any questions or require support, our team is here to assist you.<br>
                  We’re thrilled to have you as part of the BRIVAS community and look forward to supporting your success!<br><br>
                  
                  Best regards,<br>
                  BRIVAS Team
                  
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background-color: #efefef">
            <table width="100%">
              <tr>
                <td style="padding: 30px 10px; text-align: center">
                  <a href="#"
                    ><img src="/images/logo.png" width="60" alt=""
                  /></a>
                  <a href="#"
                    ><img src="/images/white-facebook.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-instagram.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-linkedin.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-twitter.png" width="30"
                  /></a>

                  <a href="#"
                    ><img src="/images/white-youtube.png" width="30"
                  /></a>
                  <p style="font-size: 13px">
                    40A, Bashir Shittu Ave, Magodo phase 2
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td height="2" style="background-color: #4980d2"></td>
        </tr>
      </table>
    </center>
  </body>
</html>
    `, null, { to: req?.body[P.email], cc: req?.body[P.cc] });
  return res.status(200).json({ "msg": "Account Created for user" })
})

exports.fetch_users = catchAsync(async (req, res, next) => {
  const { page, search } = req.query

  if (!page || Number.isNaN(page)) {
    return next(new AppError(400, "Kindly provide a page greater than 0"))
  }

  let q = {}

  if (search) {
    q[Op.or] = {
      first_name: { [Op.like]: `%${search}%` },
      last_name: { [Op.like]: `%${search}%` },
      id: { [Op.like]: `%${search}%` },
      email: { [Op.like]: `%${search}%` },
    }
  }

  const users = await get_users(q, ["id", "first_name", "last_name", "email", "reg_time", "is_blacklist"], Number(page) - 1);

  return res.status(200).json({ "data": users });
})

exports.fetchUserDetail = catchAsync(async (req, res, next) => {
  const id = req.params.userId

  const user = await getUserDetail(id)
  return success(res, user, "")
})

exports.deleteUser = catchAsync(async (req, res) => {
  const uid = req.params.userId
  const user = await getUserDetail(uid)
  if (!user) {
    return notFound(res, "Selected user not found")
  }

  await deleteUserRecord(uid)

  return success(res, {}, "deleted")
})

exports.resetUserPassword = catchAsync(async (req, res) => {
  const userId = req.params?.userId

  if (!userId) {
    // return notFound(res, "User not found.")
    return generalError(res, "Select a user")
  }

  const user = await getUserDetail(userId)
  if (!user) {
    return notFound(res, "Selected user not found")
  }



  const token = jwt.sign({ id: user.email }, process.env.UN_AUTH_SECRET, {
    expiresIn: 60 * 30,
  }); //Expires in 30 mins
  sendEmail(
    "Password reset",
    req.body[P.email],
    `<p>Kindly click <a href="${process.env.WEB_URL}/reset-password?token=${token}">here</a> to reset your account password.`
  );

  success(res, {}, "Reset link has been sent.")
  return

})

exports.createSMPPConnection = catchAsync(async (req, res) => {
  const body = req.body

  const missing = pExCheck(req.body, [P.accountId, P.type])
  
  if(missing.length > 0){
    return generalError(res, `Missing parameters: ${missing.toLocaleString()}`)
  }

  const userId = body.accountId
  const type = body.type

  const user = await getUserDetail(userId)

  const email = user.email

  let credential = createSmppCredentials(userId, type)

  // console.log("credential ===> ", credential)

  const host = process.env.SMPP_HOST
  const port = process.env.SMPP_PORT
  const docs_url = "https://billyronksglobal.stoplight.io/docs/brivas/mw0gpz7bqy6ox-overview"
  const year = new Date().getFullYear()

  const temp = `
  <!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>SMPP Credentials Created</title>
</head>
<body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f9f9fb; color:#333;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f9f9fb; padding:20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff; border-radius:12px; padding:30px; text-align:left;">
          
          <!-- Header -->
          <tr>
            <td style="font-size:22px; font-weight:bold; color:#4b3ba8; padding-bottom:10px;">
              Hello 👋
            </td>
          </tr>
          <tr>
            <td style="font-size:16px; color:#555; padding-bottom:25px;">
              Your <strong>SMPP credentials</strong> have been successfully created.
            </td>
          </tr>

          <!-- Credentials (Left aligned key: value) -->
          <tr>
            <td style="font-size:15px; color:#333; line-height:1.8;">
              System ID: <strong>${credential.systemId}</strong><br>
              Password: <strong>${credential.password}</strong><br>
              Host: <strong>${host}</strong><br>
              Port: <strong>${port}</strong>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td align="center" style="font-size:13px; color:#999; padding-top:20px;">
              Need help? Visit our <a href="${docs_url}" style="color:#4b3ba8; text-decoration:none;">documentation</a> or contact support.<br><br>
              &copy; ${year} Brivas. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
  sendEmail(`BRIVAS SMPP CREDENTIALS - ${type.toUpperCase()}`, email, temp)

  const pwd = bcrypt.hashSync(credential.password, parseInt(process.env.PWD_HASH_LENGTH));
  credential.password = pwd

  await logSMPPCredentials(credential)

  return success(res, {}, "Credentials created")

})
