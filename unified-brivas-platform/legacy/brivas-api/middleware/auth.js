const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const jwt = require('jsonwebtoken');
const { getAccountApp, getProfileByKey, getRegisteredMSISDNs, getMyApp, createApp, getBulkSMSPrerequisites, getRegisteredMSISDNs_flash_call } = require('../helpers/query');
const { APP_TYPES, SERVICE_MODE } = require('../helpers/consts');
const { isTest } = require('../helpers/utils');

class Auth {
  secret = process.env.AUTH_SECRET;

  constructor(secret) {
    if (secret) {
      this.secret = secret;
    }
  };

  // do  the optimization later. 

  auth = catchAsync(async (req, res, next) => {
    // if (req.auth_mode == 'bearer' && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    //   const secret = req.headers.authorization.split(' ')[1];
    //   req.account = { secret };
    // } else if (req.auth_mode == 'cookie' && req?.session?.token) {
    //   if (!req?.session?.token) return res.status(401).json({ status: 'error', msg: 'Invalid token' });
    //   req.user = jwt.verify(req.session.token, this.secret).payload;
    // }
    // console.log(req.session)
    // console.log(req.headers)

    if (req?.headers?.authorization && req?.headers?.authorization.startsWith('Bearer')) {
      const secret = req.headers.authorization.split(' ')[1];
      req.account = { secret };
    }

    if (req?.session?.token) {
      req.user = jwt.verify(req.session.token, this.secret).payload;
    }

    if (!req?.session?.token && req?.headers?.authorization) {
      return next(new AppError(401, "Error occured during authorization"))
    }

    // if (req?.headers?.app) { //If a specific app is passed
    //   req.app.id = req.headers.app;
    //   req.app.spec_app = await getMyApp({ "user_id": req.user.uid, app_id: req.app.id, slug: req.app.slug })
    //   // console.log("start")
    //   // console.log(req.app.spec_app)
    // }

    // FROM WHAT IS HERE ACCOUNT SECRET HAS NOT BEEN VERIFIED TO BE VALID. KINDLY FIX THAT

    if (req?.account?.secret) {
      if (isTest(req.account.secret)) {

        req.app.mode = SERVICE_MODE.TEST;

        // NOTE THERE CAN ALSO BE A TEST CASE WHERE WE WANT TO USE A SPECIFIC APP TO BE ABLE TO SEE HOW IT WORKS.
        // TESTING FROM THE API FOR EXAMPLE.
        //WE HAVE TO TAKE CARE OF THIS CASE.


        if (req.app.slug == APP_TYPES.SMS || req.app.slug == APP_TYPES.BULK_SMS) { //Get the SMS/Bulk SMS test parameters
          req.account.msisdns = [];
          const q = await getRegisteredMSISDNs(req.account.secret);

          if (q?.length > 0) {
            req.account.uid = q[0].uid;
            let msisdns = [];
            if (q[0]?.cc && q[0]?.phone_number) {
              msisdns.push(q[0]?.cc + q[0]?.phone_number); //add my phone number to the list of eligible MSISDNs
            }
            for (let i = 0; i < q.length; i++) {
              if (q[i]?.country_code && q[i]?.phone) {
                msisdns.push(q[i]?.country_code + q[i]?.phone); //add my registered phone numbers to the list of eligible MSISDNs
              }
            }
            req.account.msisdns = msisdns;

          }
        } else if (req.app.slug == APP_TYPES.FLASH_CALL) { //Get the Flash Call test parameters
          let query;
          const uid = req?.account?.uid ?? req?.user?.uid
          query = {
            uid: uid
          }
          req.app.msisdns_flash = await getRegisteredMSISDNs_flash_call(uid)
        }

        // this will eventually come from the users account 
        // req.account.uid = q[0].uid;
        req.account.sdp_sid = process.env.SDP_SAMPLE_SID;
        req.account.sdp_token = process.env.SDP_SAMPLE_TOKEN;
        req.app.name = '[SAMPLE]';
      } else {
        req.app.mode = SERVICE_MODE.LIVE;
        const q = await getBulkSMSPrerequisites(req.account.secret);
        // console.log(q)
        if (q?.length > 0) {
          req.account.uid = q[0].uid;
          req.account.balance = q[0].bulk_sms_unit;
        }

        if (req.app.slug == APP_TYPES.BULK_SMS) {
          //Bulk SMS does not require an APP to be created, but we should also consider the case
          //where an APP is created and the customer wants to enjoy the feature.
          req.account.sdp_sid = process.env.SDP_SAMPLE_SID;
          req.account.sdp_token = process.env.SDP_SAMPLE_TOKEN;
        } else if (req.app.slug == APP_TYPES.FLASH_CALL) {

        }
        else { //we may still have to break down this case further for each service
          const q = await getAccountApp(req.account.secret, req.app.slug);
          if (q.length == 1) {
            req.account = { uid: q[0].uid, sdp_sid: q[0].sdp_sid, sdp_token: q[0].sdp_token };
            req.app = { type: q[0].type, slug: q[0].slug, name: q[0].name, webhook: q[0].webhook };
          }
        }
      }
    }

    next();
  });


}

const preAuth = (req, res, next) => {

  new Auth(process.env.UN_AUTH_SECRET).auth(req, res, () => {
    if (!req?.user) return next(new AppError(401, 'Unauthorized'));
    next();
  });
};

const auth = (req, res, next) => {
  // req.auth_mode = 'cookie';
  new Auth().auth(req, res, () => {
    if (req?.user) {
      next();
    } else {
      return next(new AppError(401, 'Unauthorized'));
    }
  });
};

const flashAuth = (req, res, next) => {
  // req.auth_mode = 'bearer';
  req.app = { slug: APP_TYPES.FLASH_CALL };
  new Auth().auth(req, res, () => {

    // if (req?.account?.secret) {
    //   console.log(req.user)
    //   console.log(req.account)
    //   return next(new AppError(403, 'Flash call not enabled for your account'));
    //   // new Auth().app(req, res, () => {
    //   //   if (req?.account?.sdp_sid && req?.app?.name) {
    //   //     next();
    //   //   } else {
    //   //     
    //   //   }
    //   // });
    // } else {
    //   return next(new AppError(401, 'Unauthorized'));
    // }
    if (!req?.account?.uid && !req?.user?.uid) {
      return next(new AppError(401, 'Unauthorized'));
    }
    next();
  });
};

const inboundCallAuth = (req, res, next) => {
  req.auth_mode = 'bearer';
  new Auth().auth(req, res, () => {
    if (req?.account?.secret) {
      req.app = { slug: APP_TYPES.INBOUND_CALL };
      new Auth().app(req, res, () => {
        if (req?.account?.sdp_sid && req?.app?.name) {
          next();
        } else {
          return next(new AppError(403, 'Voice call not enabled for your account'));
        }
      });
    } else {
      return next(new AppError(401, 'Unauthorized'));
    }
  });
};

const smsOTPAuth = (req, res, next) => {
  req.auth_mode = 'bearer';
  // console.log("smsOTPauth")
  new Auth().auth(req, res, () => {
    if (req?.account?.secret) {
      req.app = { slug: APP_TYPES.SMS_OTP };
      new Auth().app(req, res, () => {
        if (req?.account?.sdp_sid && req?.app?.name) {
          next();
        } else {
          return next(new AppError(403, 'SMS OTP not enabled for your account'));
        }
      });
    } else {
      return next(new AppError(401, 'Unauthorized'));
    }
  });
};

const smsAuth = (req, res, next) => {
  req.auth_mode = 'bearer';
  new Auth().auth(req, res, () => {
    if (req?.account?.secret) {
      req.app = { slug: APP_TYPES.SMS };
      new Auth().app(req, res, () => {
        if (req?.account?.sdp_sid && req?.app?.name) {
          next();
        } else {
          return next(new AppError(403, 'SMS not enabled for your account'));
        }
      });
    } else {
      return next(new AppError(401, 'Unauthorized'));
    }
  });
};

const bulkSMSAuth = (req, res, next) => {
  req.app = { slug: APP_TYPES.BULK_SMS };
  new Auth().auth(req, res, () => {

    // reason for this is if session and bearer authorization
    if (!req?.account?.uid && !req?.user?.uid)
      return next(new AppError(401, 'Unauthorized'));
    else
      next();
  });
};

module.exports = { preAuth, auth, flashAuth, smsAuth, smsOTPAuth, inboundCallAuth, bulkSMSAuth };
