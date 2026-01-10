const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const randtoken = require("rand-token");
const fetch = require("node-fetch");
const { Op } = require("sequelize");

const catchAsync = require("../helpers/catchAsync");
const AppError = require("../helpers/appError");
const P = require("../helpers/params");
const {
  isEmail,
  register,
  getProfile,
  createApp,
  login,
  changePassword,
  updateAccount,
  verify,
  getApps,
  getMyApps,
  getApp,
  changingPassword,
  verifyPhone,
  getProfileByKey,
  create_senderId,
  validate_senderId_request,
  getAllServicesFor1Day,
  fetchSenderIds,
  check_senderId,
  getSenderIdsWithSender
} = require("../db/base/query");
const {
  pExCheck,
  setCookie,
  sendEmail,
  pInCheck,
  createSDPSubAccount,
  getDateTime,
  uploadDocsToS3,
  createAccountID
} = require("../helpers/utils");
const { APP_TYPES, ACCOUNT_TYPES, SERVICE_MODE } = require("../helpers/consts");

exports.register = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req.body, [P.email, P.first_name, P.last_name]);
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  let user
  const q = await isEmail(req.body[P.email]);
  // return res.status(201).json({status:"success", data:q})
  if (q && q.is_verified) {
    return next(new AppError(400, "Account with email already exist."));
  }else if(q && !q.is_verified){
    user = q
  }


  if (!q){
    register_user_data = {
      id: createAccountID(),
      email: req.body[P.email],
      first_name: req.body[P.first_name],
      last_name: req.body[P.last_name],
      type: req.body[P.type] || "",
      reg_time: getDateTime(),
      test_secret_key: 'tk_' + randtoken.uid(31),
      live_secret_key: randtoken.uid(31)

    };

    
    try {
      user = await register(register_user_data);
    } catch (error) {
      console.log("register_error:::::", error)
    }
  }

  if (!user) return next(new AppError(400, "Unable to create account."));

  const token = jwt.sign(
    { payload: { id: user.id, email: req.body[P.email] } },
    process.env.UN_AUTH_SECRET
  );
  const verification_url =
    // process.env.WEB_URL + "/account/verified?token=" + token;
    process.env.WEB_URL + "/verify?token=" + token;
  // console.log("verification:::", verification_url)

  sendEmail("Welcome",
    req.body[P.email],
    `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Template</title>
        
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                background-color: #c5c2c293;
            }
            .container {
                width: 100%;
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                padding: 20px;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            }
            .header {
                text-align: center;
                padding: 20px 0;
                background-color: #007BFF;
                color: #ffffff;
            }
            .content {
                padding: 20px;
                line-height: 1.6;
            }
            .footer {
                margin: 0 auto;
                text-align: left;
                width: 31.5%;
                padding: 20px;
                            color: #797777;
            }
            .button {
                display: inline-block;
                padding: 10px 20px;
                margin: 20px 0;
                background-color: #007BFF;
                color: #ffffff;
                text-decoration: none;
                border-radius: 5px;
            }
        </style>
        <script>
            function updateTime() {
                const now = new Date();
                const dateString = now.toUTCString();
                document.getElementById('current-time').innerText = dateString;
            }
            setInterval(updateTime, 1000);
        </script>
    </head>
    <body onload="updateTime()">
        <div class="container">
                <div class="content">
                <p>Welcome ${req.body[P.first_name]},</p>
                <!-- <p>You logged in on a new device on <span id="current-time"></span></p> -->
                <p>To get started, please click the button below to verify your email address and complete the login process.</p>
                <a href="${verification_url}" class="button">Verify Email</a>
            </div>
            <div class="end">
                <p>Thank you for joining us!</p>
                <p>Sincerely,</p>
                <br>
                <p><b>The BRIVAS team.</b></p>
                <p>support@brivas.io</p>
            </div>
            </div>
    <div class="footer">
              <p>&copy; BillyRonks Global Ltd. All rights reserved.</p>
              <p>40 Alh. Basheer Shittu Avenue, Magodo GRA Phase 2, Lagos, 100248.</p>
            </div>
        </body>
    </html>`);

//   sendEmail(
//     "Welcome",
//     register_user_data[P.email],
//     `
//     <!DOCTYPE html>
// <html lang="en">
//   <head>
//     <meta http-equiv="content-type" content="text/html" charset="UTF-8" />
//     <meta http-equiv="X-UA-Compatible" content="IE=edge" />
//     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//     <title>BRIVAS Registration</title>
//     <link rel="stylesheet" href="email.css" />
//   </head>
//   <body style="margin: 0">
//     <center style="width: 100%; table-layout: fixed; padding-bottom: 40px">
//       <table
//         style="
//           background-color: #fff;
//           margin: 0 auto;
//           width: 100%;

//           border-spacing: 0;
//           font-family: sans-serif;
//           color: #4a4a4a;
//         "
//         width="100%"
//       >
//         <tr>
//           <td>
//             <table width="100%">
//               <tr>
//                 <td style="text-align: center; padding: 30px">
//                   <a href="#"
//                     ><img
//                       src="https://brivas.io/logo.png"
//                       width="70"
//                       title="logo"
//                       alt=""
//                   /></a>
//                 </td>
//               </tr>
//             </table>
//           </td>
//         </tr>
//         <tr>
//           <td style="padding-bottom: 40px">
//             <table width="100%">
//               <tr>
//                 <td style="text-align: center; padding: 15px">
//                   <p style="font-size: 20px; font-weight: bold">Welcome</p>

//                   <p
//                     style="
//                       font-size: 15px;
//                       line-height: 23px;
//                       padding: 5px 0 15px;
//                     "
//                   >
//                     Kindly click on the button below to complete your
//                     registration on BRIVAS
//                   </p>

//                   <a
//                     href="${verification_url}"
//                     style="
//                       background-color: #4980d2;
//                       color: #fff;
//                       text-decoration: none;
//                       padding: 12px 20px;
//                       border-radius: 5px;
//                       font-weight: bold;
//                     "
//                     >Continue</a
//                   >
//                 </td>
//               </tr>
//             </table>
//           </td>
//         </tr>
//         <tr>
//           <td style="background-color: #efefef">
//             <table width="100%">
//               <tr>
//                 <td style="padding: 30px 10px; text-align: center">
//                   <a href="#"
//                     ><img src="/images/logo.png" width="60" alt=""
//                   /></a>
//                   <a href="#"
//                     ><img src="/images/white-facebook.png" width="30"
//                   /></a>

//                   <a href="#"
//                     ><img src="/images/white-instagram.png" width="30"
//                   /></a>

//                   <a href="#"
//                     ><img src="/images/white-linkedin.png" width="30"
//                   /></a>

//                   <a href="#"
//                     ><img src="/images/white-twitter.png" width="30"
//                   /></a>

//                   <a href="#"
//                     ><img src="/images/white-youtube.png" width="30"
//                   /></a>
//                   <p style="font-size: 13px">
//                     25A, Bashir Shittu Ave, Magodo phase 2
//                   </p>
//                 </td>
//               </tr>
//             </table>
//           </td>
//         </tr>

//         <tr>
//           <td height="2" style="background-color: #4980d2"></td>
//         </tr>
//       </table>
//     </center>
//   </body>
// </html>
//     `
//   );

  setCookie(
    req,
    { email: req.body[P.email] },
    process.env.UN_AUTH_SECRET
  );

  return res
    .status(200)
    .json({ status: "success", msg: "Account initialized" });
});

exports.pendingMail = catchAsync(async (req, res, next) => {
  res
    .status(200)
    .json({ status: "success", msg: "Pending", data: req?.user?.email });
});

exports.accountVerify = catchAsync(async (req, res, next) => {
  console.log("start::::", req.body)



  const missing = pExCheck(req.body, [P.token]);
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  const decoded = jwt.verify(req.body[P.token], process.env.UN_AUTH_SECRET);

  const user = decoded.payload;
  console.log("user:::", user)

  const q = await verify(user.email);
  console.log("qqq::::", q)

  if (!q) return next(new AppError(400, "Account already verified."));

  setCookie(req, user, process.env.UN_AUTH_SECRET);

  res.status(200).json({ status: "success", msg: "Account verified" });
});

exports.getAccountCreate = catchAsync(async (req, res, next) => {
  res
    .status(200)
    .json({ status: "success", msg: "Pending", data: req?.user?.type });
});

exports.postAccountCreate = catchAsync(async (req, res, next) => {

  const fields = [P.username, P.password];

  const missing = pExCheck(req.body, fields);

  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  const unknown = pInCheck(req.body, fields);
  if (unknown.length != 0) return next(new AppError(400, "Unknown fields."));

  let data = {
    // business: {
    //   name: req.body[P.business_name] ?? "",
    //   email: "",
    //   address:""
    // },
    username: req.body[P.username],
  };

  data.password = bcrypt.hashSync(
    req.body.password,
    parseInt(process.env.PWD_HASH_LENGTH)
  );

  if (!req?.user?.sdp_sid && !req?.user?.sdp_token) {

    const sdp_response = await createSDPSubAccount(
      req.body[P.username],
      // req.body[P.business_name],
      req?.user?.email
    );

    if (!sdp_response?.success) {
      // return next(new AppError(400, sdp_response.err.toString()));
    } else {
      data.sdpFriendlyName = sdp_response.data.sdpFriendlyName;
      data.sdp_password = sdp_response.data.sdp_password;
      data.sdp_sid = sdp_response.data.sdp_sid;
      data.sdp_token = sdp_response.data.sdp_token;
      data.is_verified = true;
    }
  }


  const q = await updateAccount({ id: req.user.id }, data);

  if (!q) return next(new AppError(400, "Could not create account."));
  console.log("reached here ::: 10")
  res.status(200).json({ status: "success", msg: "Account created" });
});

exports.accountOTPSend = catchAsync(async (req, res, next) => {
  // console.log('accountOTPSend', 'req.body', req.body);

  const fields = [P.country_code, P.phone_number];
  const missing = pExCheck(req.body, fields);
  // console.log("misising", missing.length)
  if (missing.length > 0) return next(new AppError(400, "Missing fields."));

  const unknown = pInCheck(req.body, fields);
  if (unknown.length != 0) return next(new AppError(400, "Unknown fields."));
  // console.log("user:::", req?.user)
  // console.log("user:::", req?.body)
  const q = await updateAccount({ "id": req?.user?.id }, req.body);
  // console.log("qqq::", q)
  if (!q) return next(new AppError(400, "Kindly  use a differnt number."));

  req.user.country_code = req.body[P.country_code];
  req.user.phone_number = req.body[P.phone_number];
  setCookie(req, req.user, process.env.UN_AUTH_SECRET);

  const resp = await fetch(`${process.env.BASE_URL}/sms/otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.BRIVAS_SECRET}`,
    },
    body: JSON.stringify({
      to: `${req.user.country_code}${req.user.phone_number}`,
    }),
  });
  // console.log(resp)
  if (resp.status != 200) {
    console.log("sms OTP error::::", await resp.text())
    return next(new AppError(400, "Unable to send OTP to number provided."));
  }

  // const json = await resp.json();


  res
    .status(200)
    .json({
      status: "success",
      msg: "We have sent an OTP to you phone number.",
    });
});

exports.getAccountOTPVerify = catchAsync(async (req, res, next) => {
  res
    .status(200)
    .json({
      status: "success",
      msg: "Pending",
      data: {
        country_code: req?.user?.country_code,
        phone_number: req?.user?.phone_number,
      },
    });
});

exports.postAccountOTPVerify = catchAsync(async (req, res, next) => {
  // console.log('postAccountOTPVerify', 'req.body', req.body);
  const missing = pExCheck(req.body, [P.otp]);
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  const resp = await fetch(`${process.env.BASE_URL}/sms/otp/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.BRIVAS_SECRET}`,
    },
    body: JSON.stringify({
      to: `${req.user.country_code}${req.user.phone_number}`,
      otp: req.body[P.otp],
    }),
  });
  const json = await resp.json();
  if (resp.status != 200)
    return next(new AppError(500, json?.msg ?? "OTP verification error"));

  const q = await verifyPhone(req.user.id);
  if (!q) return next(new AppError(500, "Phone number verification error"));

  res.status(200).json({ status: "success", msg: "Account verified" });
});

exports.getProfile = catchAsync(async (req, res, next) => {

  if (req.user[P.is_verified] != true)
    return res
      .status(201)
      .json({ status: "error", msg: "Pending verification" });

  console.log('Req user ::', req.user);
  res.status(200).json({
    status: "success",
    msg: "Profile",
    data: {
      first_name: req.user[P.first_name],
      last_name: req.user[P.last_name],
      email: req.user[P.email],
      type: req.user[P.type],
      is_verified: req.user[P.is_verified],
      live_secret_key: req.user.live_secret_key,
      test_secret_key: req.user.test_secret_key,
    },
  });
});

exports.getUserDailyServices = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { date, page = 1, limit = 10 } = req.query; // Get pagination parameters from query
  
  // Convert page and limit to numbers
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  
  // Validate pagination parameters
  if (isNaN(pageNum) || pageNum < 1) {
      return next(new AppError(400, "Invalid page number, choose between 1 and 10"));
  }
  
  if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return next(new AppError(400, "Invalid limit. Must be between 1 and 100"));
  }
  
  const servicesData = await getAllServicesFor1Day(userId, date, pageNum, limitNum);
  
  if (!servicesData) {
      return next(new AppError(400, "No services found for the user."));
  }
  
  return res.status(200).json({
      status: 'success',
      msg: 'User service logs fetched successfully',
      data: servicesData
  });
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const fields = [P.first_name, P.last_name, P.email, P.phone_number];
  const unknown = pInCheck(req.body, fields);
  if (unknown.length != 0) return next(new AppError(400, "Unknown fields."));

  if (req.user[P.is_verified] != true) {
    return next(new AppError(400, "Pending verification"));
  }

  try {
    // Get current user data
    const currentUser = await getProfileByKey({ where: { id: req.user.id }});
    if (!currentUser) {
      return next(new AppError(404, "User not found"));
    }

    // Create update data object with only changed fields
    const updateData = {};
    let hasChanges = false;
    
    // Handle non-unique fields first
    if (req.body[P.first_name] && req.body[P.first_name] !== currentUser.first_name) {
      updateData.first_name = req.body[P.first_name];
      hasChanges = true;
    }
    
    if (req.body[P.last_name] && req.body[P.last_name] !== currentUser.last_name) {
      updateData.last_name = req.body[P.last_name];
      hasChanges = true;
    }
    
    if (req.body[P.phone_number] && req.body[P.phone_number] !== currentUser.phone_number) {
      updateData.phone_number = req.body[P.phone_number];
      hasChanges = true;
    }

    // Handle email update separately
    if (req.body[P.email]) {
      // Only proceed if email is actually different
      if (req.body[P.email] !== currentUser.email) {
        // Check if email exists for another user
        const emailExists = await getProfileByKey({ 
          where: { 
            email: req.body[P.email],
            id: { [Op.ne]: req.user.id }
          }
        });

        if (emailExists) {
             return res.status(200).json({
                        status: "success",
                        msg: "No changes needed",
                      });
              }
        updateData.email = req.body[P.email];
        hasChanges = true;
      }
    }

    // Only attempt update if there are actual changes
    if (hasChanges) {
      const q = await updateAccount({ id: req.user.id }, updateData);
      if (!q) {
        return next(new AppError(400, "Could not update profile"));
      }

      // Fetch updated user data
      const updatedUser = await getProfileByKey({ where: { id: req.user.id }});

      return res.status(200).json({
        status: "success",
        msg: "Profile updated successfully",
        data: {
          first_name: updatedUser.first_name,
          last_name: updatedUser.last_name,
          email: updatedUser.email,
          phone_number: updatedUser.phone_number,
          type: updatedUser.type,
          is_verified: updatedUser.is_verified
        }
      });
    } else {
      // No changes were made
      return res.status(200).json({
        status: "success",
        msg: "No changes needed",
        data: {
          first_name: currentUser.first_name,
          last_name: currentUser.last_name,
          email: currentUser.email,
          phone_number: currentUser.phone_number,
          type: currentUser.type,
          is_verified: currentUser.is_verified
        }
      });
    }
  } catch (error) {
    console.log('Error updating profile:', error);
    return next(new AppError(500, "Error updating profile"));
  }
});


exports.logout = catchAsync(async (req, res, next) => {

  console.log("session::::", req?.session)
  req.session.destroy();
  res.status(200).json({ status: "success", msg: "Logged out" });
});

exports.passwordForgot = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req.body, [P.email]);
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  const token = jwt.sign({ id: req.body.email }, process.env.UN_AUTH_SECRET, {
    expiresIn: 60 * 30,
  }); //Expires in 30 mins
  sendEmail(
    "Password reset",
    req.body[P.email],
    `<p>Kindly click <a href="${process.env.WEB_URL}/reset-password?token=${token}">here</a> to reset your account password.`
  );

  res
    .status(200)
    .json({
      status: "success",
      msg: "Reset link sent to your mailbox. It expires in 30 mins",
    });
});

exports.passwordReset = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req.body, [P.password, P.token]);
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  const decoded = jwt.verify(req.body[P.token], process.env.UN_AUTH_SECRET);

  const pwd = bcrypt.hashSync(
    req.body.password,
    parseInt(process.env.PWD_HASH_LENGTH)
  );

  const q = await changePassword(decoded.id, pwd);

  if (q.affectedRows != 1) return next(new AppError(400, "Invalid account."));

  res
    .status(200)
    .json({
      status: "success",
      msg: "Password reset successful. Kindly login.",
    });
});

exports.login = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req.body, [P.email, P.password]);
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  const user = await login(req.body.email);

  if (!user) {
    return next(new AppError(400, "Invalid email or password."));
  }

  if (user[P.is_verified] != 1) {
    const token = jwt.sign(
      { payload: { id: user["id"], email: req.body[P.email] } },
      process.env.UN_AUTH_SECRET
    );
    sendEmail(
      "Welcome",
      req.body[P.email],
      `<p>Kindly click <a href="${process.env.WEB_URL}/account/verified?token=${token}">here</a> to verify your account.`
    );

    setCookie(req, { email: req.body[P.email] }, process.env.UN_AUTH_SECRET);

    return res
      .status(202)
      .json({ status: "error", msg: "Pending verification", next: "confirm" });
  } else {
    if (!bcrypt.compareSync(req.body.password, user?.password))
      return next(new AppError(400, "Incorrect email or password."));
    setCookie(req, { id: user["id"] }, process.env.AUTH_SECRET);
    // return res.status(200).json({ status: "success", msg: "Login successful" });
    res.status(200).json({ status: "success", msg: "Login successful" });
    // console.log("res::::", res)
  }
});

exports.changeUserPassword = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const fields = [P.current_password, P.new_password, P.confirm_password];
  const missing = pExCheck(req.body, fields);
  
  if (missing.length != 0) return next(new AppError(400, "Missing fields."));

  const unknown = pInCheck(req.body, fields);
  if (unknown.length != 0) return next(new AppError(400, `Unknown fields. ${fields}`));
  // console.log("req.user:::", req.user);

  // Check if user is verified
  if (req.user[P.is_verified] != true ) {
    return next(new AppError(400, "Account not verified" ));
  }

  // Check if new password and confirm password match
  if (req.body[P.new_password] !== req.body[P.confirm_password]) {
    return next(new AppError(400, "New password and confirm password do not match."));
  }

  const user = await getProfileByKey({ where: {id: userId}});
  // console.log("USER::: ", user);
  
  if (!user) {
    return next(new AppError(400, "User not found."));
  }

  if (!bcrypt.compareSync(req.body[P.current_password], user.password)) {
    return next(new AppError(400, "Current password is incorrect."));
  }

  const newHashedPassword = bcrypt.hashSync(
    req.body[P.new_password],
    parseInt(process.env.PWD_HASH_LENGTH)
  );

  try{
    const q = await changingPassword(userId, newHashedPassword);

    if (!q) {
      return next(new AppError(500, "Failed to update password."));
    }

    res.status(200).json({
      status: "success",
      msg: "Password updated successfully"
    });
  }catch(error){
    console.log('Error changing password :: ', error);
    return next(new AppError(500, "Failed to update password."));
  }
});


exports.resetKey = catchAsync(async (req, res, next) => {
  const key_type = req.params.type;
  const user_id = req.user.id;
  let key;
  if (key_type == SERVICE_MODE.TEST) {
    key = randtoken.uid(35);
    await updateAccount({ id: user_id }, { test_secret_key: "tk_" + key });
  } else {
    key = randtoken.uid(35);
    await updateAccount(
      { id: user_id },
      { live_secret_key: key }
    );
  }
  return res
    .status(200)
    .json({ msg: "Secret key reset successfully", key: key });
});
