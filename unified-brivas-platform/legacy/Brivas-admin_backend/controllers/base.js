const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Op } = require("sequelize")
const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');
const moment = require("moment");
const { setCookie, pExCheck } = require('../helpers/utils');
const { login_admin, getAdmins, createAdmin } = require('../db/query/admin');
const { account_counts } = require('../db/query/user');
const { get_bulk_sms_success_fail, get_sms_otp_success_fail } = require('../db/query/services');



exports.login = catchAsync(async (req, res, next) => {
    const missing = pExCheck(req.body, [P.email, P.password]);
    if (missing.length > 1) return next(new AppError(400, 'Email or Password missing'));

    const { email, password } = req.body;


    if (!email.endsWith("@billyronks.net")) return next(new AppError(401, 'Unauthorized access'));
    const admin = await login_admin(email);

    if (!admin) return next(new AppError(404, 'Account not found'));

    // create an account using the admin_secret to hash
    if (!bcrypt.compareSync(password, admin?.password)) return next(new AppError(400, 'Incorrect email or password.'));

    let token

    // if (process.env.NODE_ENV == "development") {
    const expires = 1 * 60 * 60000;
    token = jwt.sign({ payload: { id: admin?.uid } }, process.env.ADMIN_SECRET, { expiresIn: expires });
    // }
    // else {
    //     setCookie(req, { id: admin?.uid }, process.env.ADMIN_SECRET);
    // }

    return res.status(200).json({ status: 'success', msg: 'Login successful', token: token });

})

exports.create_Admin = catchAsync(async (req, res, next) => {
    const missing = pExCheck(req.body, [P.email, P.password])
    if (missing > 0) return next(new AppError(400, "Missing fields."));

    const { email, password } = req.body;
    if (!email.endsWith("@billyronks.net")) return next(new AppError(400, 'User not a staff of BR'));

    const admin_check = await getAdmins({ email: email }, ["uid"]);

    if (admin_check.length > 0) return next(new AppError(400, `Account already exists for  ${email}.`));

    req.body.password = bcrypt.hashSync(password, parseInt(process.env.PWD_HASH_LENGTH));
    const q = await createAdmin(req.body);
    if (!q) return next(new AppError(400, `Error creating account for ${email}.`));
    return res.status(200).json({ "msg": "Account created" })
})

exports.overview_metrics = catchAsync(async (req, res, next) => {

    const startDate = moment(new Date().toISOString(), "YYYY-MM-DD 00:00:00")
    const stopDate = moment(new Date().toISOString(), "YYYY-MM-DD 23:59:59")

    // const acc_ = await account_counts(startDate, stopDate)

    const response = {
        "pending_senderID": {
            "actual": 0,
            "today": 0
        },
        "registered_users": {
            "actual": await account_counts({
                // is_verified:true
            }),
            "today": await account_counts({
                createdAt: {
                    [Op.between]: [startDate, stopDate]
                },
                is_verified: true
            }),

        },
        "blacklist": {
            "actual": await account_counts({
                is_blacklist: true
            }),
            "today": await account_counts({
                updatedAt: {
                    [Op.between]: [startDate, stopDate]
                },
                is_blacklist: true
            }),


        },


    }
    return res.status(200).json(response)
})

exports.overview_metrics_graph = catchAsync(async (req, res, next) => {
    const bulk_sms = await get_bulk_sms_success_fail({});
    const sms_otp = await get_sms_otp_success_fail({});
    const flash_call = await get_flash_call_success_fail({});
    const sms = await get_sms_success_fail({});

    const response = {

        "bulk-sms": {
            "success": bulk_sms.success,
            "fail": bulk_sms.fail

        },
        "sms-otp": {
            "success": sms_otp.success,
            "fail": sms_otp.fail

        },
        "flash-call": {
            "success": flash_call.success,
            "fail": flash_call.fail

        },
        "sms": {
            "success": sms.success,
            "fail": sms.fail

        }

    }
    return res.status(200).json(response);

})

exports.logout = catchAsync(async (req, res) => {
    console.log("session::::", req?.session)
    req.session.destroy();
    res.status(200).json({ status: "success", msg: "Logged out" });
})