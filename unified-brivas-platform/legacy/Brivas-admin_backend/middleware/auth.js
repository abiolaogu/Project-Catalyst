const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const jwt = require('jsonwebtoken');
const { getAdmins } = require('../db/query/admin');


class Auth {
  secret = process.env.AUTH_SECRET;

  constructor(secret) {
    if (secret) {
      this.secret = secret;
    }
  };

  // do  the optimization later. 

  auth = catchAsync(async (req, res, next) => {
    let account_query;
    if (!req?.session?.token && !req?.headers?.authorization) {
      // console.log("reached_here 2")
      return next(new AppError(401, "Error occured during authorization"))
    }
    let token

    if (req?.session?.token) {
      // console.log("reached_here 3")

      token = req.session.token

    }else if (req?.headers?.authorization && req?.headers?.authorization.startsWith('Bearer') && !req?.session?.token) {
      token = req.headers.authorization.split(' ')[1];
    }


    const payload = jwt.verify(token, this.secret).payload;
    if (payload?.id) {
      account_query = { id: payload?.id }
    }
    else {
      return next(new AppError(401, "Unable to authorize request"))
    }

    req.user = await getAdmins({ "uid": account_query.id }, ["uid"]);

    next();
  });


}


const adminAuth = (req, res, next) => {
  req.user_type = "admin"
  new Auth(process.env.ADMIN_SECRET).auth(req, res, () => {
    // console.log("admin:::",req.user);
    if (!req?.user) {

      return next(new AppError(401, "Unauthorized"))
    }
    next();
  })
}


module.exports = { adminAuth };

