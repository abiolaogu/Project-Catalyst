const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const jwt = require('jsonwebtoken');
const { getProfileByKey, getAdmin } = require('../db/base/query');
const { APP_TYPES, APPS_SLUG } = require('../helpers/consts');
const { isTest, checkSlug } = require('../helpers/utils');
const P = require("../helpers/params")
const { registered_msisdns, user_apps, smsSenderIds, user_bucket } = require("../db/base/models");
const { lmdb_collections } = require('../db/lmdb/models');

class Auth {
  secret = process.env.AUTH_SECRET;

  constructor(secret) {
    if (secret) {
      this.secret = secret;
    }
  };

  // do  the optimization later. 

  auth = catchAsync(async (req, res, next) => {
    // console.log(req.headers)
    let account_query;
    let is_live = true;
    
    if (!req?.session?.token && !req?.headers?.authorization) {
      // console.log("reached_here 2")
      return next(new AppError(401, "Error occured during authorization"))
    }

    if (req?.headers?.authorization && req?.headers?.authorization.startsWith('Bearer') && !req?.session?.token) {
      const secret = req.headers.authorization.split(' ')[1];
      req.account = { secret };

      if (isTest(req.account.secret)) {
        account_query = { test_secret_key: secret };
        is_live = false;
      } else {
        account_query = { live_secret_key: secret };
      }
    } else {
      const payload = jwt.verify(req?.session?.token, this.secret).payload;
      if (payload?.id) {
        account_query = { id: payload?.id };
      } else if (payload?.email) {
        account_query = { email: payload?.email };
      }
    }

    // q = lmdb_collections.users.get()


    if (!req?.user_type) {
      // console.log("herex::::")
      let str_cols = [P.id, P.is_verified, P.username, P.first_name, P.last_name, P.sdp_sid, P.sdp_token, P.country_code, P.phone_number, P.email, P.live_secret_key, P.test_secret_key];
      let query = {
        where: account_query,
        attributes: str_cols,
        include: [
          {
            model: user_apps,
            attributes: [P.limit, P.slug, P.id, P.meta, P.isEnabled, P.webhook],
            required: false
          }, 
          
        ]
      };

      if (req?.app?.slug && !is_live) {
        query.include.push({
          model: registered_msisdns,
          required: false
        });
      }

      if (req?.app?.slug?.includes(APP_TYPES.SMS) || req?.app?.slug?.includes(APP_TYPES.BULK_SMS)) {
        query.include.push(
          {
            model: smsSenderIds,
            attributes: [P.sender_id, P.status, P.type, P.sender_id_status_approved],
            required: false
          }, 
          
        )

      }

      let q = await getProfileByKey(query);

      if (!q) { return next(new AppError(400, 'Account error.')); }
      q = q.toJSON()

      const { id, is_verified, username,
        first_name, last_name, sdp_sid, sdp_token,
        country_code, phone_number, business,
        email, live_secret_key, test_secret_key, senderIds } = q

      req.user = {
        id, is_verified, username,
        first_name, last_name, sdp_sid, sdp_token,
        country_code, phone_number, business,
        email,
        live_secret_key, test_secret_key,
        user_apps: q?.user_apps,
        senderIds
      }

      req.user.islive = is_live

      if (req?.app?.slug && !is_live) {
        let msisdns = [];
        if (q?.country_code && q?.phone_number) {
          msisdns.push(q?.country_code + q?.phone_number); //add my phone number to the list of eligible MSISDNs
        }

        q?.registered_msisdns.forEach(element => {
          msisdns.push(element?.country_code + element?.phone)
        });

        req.account.msisdns = msisdns;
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
  new Auth().auth(req, res, () => {
    // console.log("user:::", req.user)
    if (!req?.user) {
      return next(new AppError(401, 'Unauthorized'));
    }
    next()
  });
};

const flashAuth = (req, res, next) => {

  req.app = { slug: APP_TYPES.FLASH_CALL };
  new Auth().auth(req, res, () => {

    if (!req?.user?.id) {
      return next(new AppError(401, 'Unauthorized'));
    }
    let c_s = checkSlug(req, APP_TYPES.FLASH_CALL)
    if (!c_s.length) {
      return next(new AppError(400, "Flash Call not enabled"))
    }
    req.app.app = c_s[0]
    next();
  });
};

// this will change
const inboundCallAuth = (req, res, next) => {
  req.app = { slug: APP_TYPES.INBOUND_CALL };
  new Auth().auth(req, res, () => {
    if (req?.user?.sdp_sid) {
      next();
    } else {
      return next(new AppError(403, 'Voice call not enabled for your account'));
    }
  });

};

const smsOTPAuth = (req, res, next) => {

  req.app = { slug: APP_TYPES.SMS_OTP };

  new Auth().auth(req, res, () => {

    if (!req?.user?.id) {
      return next(new AppError(401, 'Unauthorized'));
    }

    let c_s = checkSlug(req, APP_TYPES.SMS_OTP)

    if (!c_s?.length) {
      return next(new AppError(400, "SMS OTP not enabled"))
    }

    req.app.app = c_s[0]
    next()

  });
};

const smsAuth = (req, res, next) => {
  req.app = { slug: APP_TYPES.SMS };

  new Auth().auth(req, res, () => {

    if (!req?.user?.id) {
      return next(new AppError(401, 'Unauthorized'));
    }
    // console.log(req?.)
    let c_s = checkSlug(req, APP_TYPES.SMS)
    if (!c_s.length) {
      return next(new AppError(400, "SMS not enabled"))
    }
    req.app.app = c_s[0]
    next()
  });
};

const bulkSMSAuth = (req, res, next) => {
  req.app = { slug: APP_TYPES.BULK_SMS };
  new Auth().auth(req, res, async () => {

    // reason for this is if session and bearer authorization
    if (!req?.account?.secret && !req?.user?.id) {
      return next(new AppError(401, 'Unauthorized'));
    }


    // console.log("app:::",req?.account)

    // console.log("account:::",req?.account)
    let c_s = checkSlug(req, APP_TYPES.BULK_SMS)
    if (!c_s?.length) {
      return next(new AppError(400, "BULK SMS not enabled"))
    }
    req.app.app = c_s[0]

    next();
  });
};

const smsMOAuth = (req, res, next) => {
  req.app = { slug: APP_TYPES.SMS_CONTENT };
  new Auth().auth(req, res, async () => {

    // reason for this is if session and bearer authorization
    if (!req?.account?.secret && !req?.user?.id) {
      return next(new AppError(401, 'Unauthorized'));
    }

    let c_s = checkSlug(req, APP_TYPES.SMS_CONTENT)

    if (!c_s?.length) {
      return next(new AppError(400, "No existing ussd/sms based service."))
    }

    req.app.app = c_s[0]

    next();
  });
}

const resellerApiAuth = (req, res, next) => {
  const secret = req?.headers?.authorization?.startsWith('Bearer') ? req.headers?.authorization.split(' ')[1] : null;
  if (secret && secret == process.env.BULK_SMS_RESELLER_SECRET) {
    next();
  } else {
    return next(new AppError(401, 'Unauthorized'));
  }
};

module.exports = { preAuth, auth, flashAuth, smsAuth, smsOTPAuth, inboundCallAuth, bulkSMSAuth, smsMOAuth, resellerApiAuth };

