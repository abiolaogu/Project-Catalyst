
const { Op } = require("sequelize")
const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');

const { pExCheck, pInCheck, sendEmail } = require('../helpers/utils');
const { fetchSenderIds, validate_senderId_request, create_senderId, fetchSenderIdDetail } = require('../db/query/senderId');
const { USER } = require('../db/relationships');
const { generalError, success, notFound } = require('../helpers/statusCodes');
const { validateSenderIdVallidator } = require("../helpers/validator");



// structure for this
// 1. Get Details
// 2. Create account with auto generated password
// 3. send verification mail with verification status as false in token
// 4. redirect verification mail to password reset page
// 5. reset password, change is_verified status to true
// 6. On login , check if user is verified and was created by admin
// 7. if created by admin and not verified ,  resend verification mail with redirect to password reset.


// add filter usage to this route or create different route for the graph


exports.fetch_sender_id_requests = catchAsync(async (req, res, next) => {
  const { page, search } = req.query
  if (!page || Number.isNaN(page) || Number(page) < 1) {
    return generalError(res, "Kindly provide a page value greater than 0.")
  }
  const limit = 3
  const offset = limit * (Number(page) - 1)

  let query = {}

  if (search) {
    query.sender = { [Op.like]: `%${search}%` }
  }

  const q = await fetchSenderIds(
    // { "status": P.sender_id_status_pending }, 
    query,
    [],
    {
      model: USER,
      required: false,
      attributes: [P.first_name, P.last_name, P.business],
      as: "account"
    },
    limit,
    offset
  );

  return success(res, q, "Fetched")
})

exports.fetchSenderIdDetail = catchAsync(async (req, res, next) => {
  const id = req.params?.id

  const data = await fetchSenderIdDetail(Number(id))
  if (!data) {
    return notFound(res, "Sender Id detail not found")
  }

  success(res, data, "Fetched")
  return

})

exports.validateSenderId = catchAsync(async (req, res, next) => {
  const id = req.params?.id
  const valid_ = validateSenderIdVallidator.validate(req.body)

  if (valid_.error){
    return generalError(res, valid_.error.message, {})
  }

  const { approved, reason } = req.body

  if (!approved && !reason) {
    return generalError(res, "Kindly provide a reason for rejection", {})
  }

  const data = await fetchSenderIdDetail(Number(id))
  if (!data) {
    return notFound(res, "Sender Id to be updated doesn't exist")
  }

  if (!data?.account && !approved) {
    return notFound(res, "Account Details for sender id not found, probably deleted")
  }

  if (!approved) {
    s = sendEmail(
      "SenderId Request Update",
      data?.account?.email,
      `<p>Hi there, </p><br> 
        <p>Your senderId request has been rejected for the following reasons.</p>
        <ul>
          <li>SenderId: ${data.sender}</li>
          <li>Reason: ${reason}</li>
          
        </ul>

        <br>
        
        <p>Cheers, BRTeam</p>


        `
    )
    success(res, {}, "Request has been rejected")
    await validate_senderId_request(id, {approved: false, status: "rejected"})
    return
  }

  success(res, {}, "Request has been approved")
  await validate_senderId_request(id, {approved: true, status: "Approved"})
  return

})

exports.create_sender_id = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req?.body, [P.accountId, P.sender_id, P.type, P.sender_id_status_approved, P.mno_approved])
  const not_needed = pInCheck(req?.body, [P.accountId, P.sender_id, P.type, P.sender_id_status_approved, P.mno_approved])
  if (missing.length > 0) {
    return next(new AppError(400, `Missing fields: ${missing.toString()}`))
  }
  if (not_needed?.length > 0) {
    return next(new AppError(400, `Unknown fields in request:${not_needed.toString}`))
  }

  try {
    await create_senderId(req?.body)
  } catch (error) {
    console.log("error:::", error)
  }
  return res.status(200).json({ "msg": "Sender Id created successfully" })
})
