;
const fetch = require("node-fetch");

const catchAsync = require("../helpers/catchAsync");
const AppError = require("../helpers/appError");
const P = require("../helpers/params");
const {
  create_senderId,
  fetchSenderIds,
  check_senderId
} = require("../db/base/query");
const {
  pExCheck,
  uploadDocsToS3,
} = require("../helpers/utils");
// const { APP_TYPES, ACCOUNT_TYPES, SERVICE_MODE } = require("../helpers/consts");


// this is to request sender ids to be used to send messages.
exports.request_Sender_id = catchAsync(async (req, res, next) => {
  // url format
  // https://brivas.s3.eu-central-1.amazonaws.com/firstUpload.pdf
  const missing = pExCheck(req.body, [P.sender_id, P.type, P.country, P.business_name, P.business_type, P.sample_msg]);

  if (missing.length > 0) return next(new AppError(400, `Missing fields: ${missing?.toLocaleString()}`));

  const check = await check_senderId({ sender: req?.body[P.sender_id] });

  if (check) return res.status(400).json({ status: 'error', msg: "Sender ID is taken. Kindly try a different one." });

  const sms_type = req.body?.type?.toLowerCase();
  const is_match = sms_type == 'transactional' || sms_type == 'corporate';

  console.log('req?.body?.docs :::', req?.body?.docs);

  if (is_match && !req.doc_uploaded) return res.status(400).json({ status: 'error', msg: 'Documents required for transactional/corporate requests' });

  req.body.accountId = req?.user?.id;

  // uploadDocsToS3();

  const q = await create_senderId(req.body);
  if (!q) return res.status(500).json({ status: 'error', msg: 'An error occured' });

  res.status(201).json({ status: 'success', msg: "Sender ID waiting for approval" });

  // missing = pExCheck(req.body, [P.senderId, P.slug, P.document])
});

exports.check_input_sender_id = catchAsync(async (req, res, next) => {
  const sender_id = req.body.sender;
  const check = await check_senderId({ sender: sender_id });
  if (check) {
    return res.status(400).json({ msg: "Sender id unavailable." });
    // return next(new AppError(400, 'Sender Id unavailable, Kindly pick another.'));
  } else {
    return res.status(200).json({ msg: "Sender id available." });
  }
});

exports.get_senderIds = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id;
  const senderIds = await fetchSenderIds(
    { accountId: user_id }
  );

  return res.status(200).json({ data: senderIds });
});

exports.listSenderIds = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id;

  //get the general BR's sender IDs
  const brGeneralIds = await fetchSenderIds(
    { isGeneral: true, mno_approved: true }
  );

  const isPublic = req?.query?.isPublic == 'false' ? false : true;
  //get the resller's public sender IDs for his customers
  const senderIds = await fetchSenderIds(
    { accountId: user_id, isPublic, mno_approved: true }
  );

  return res.status(200).json({ data: brGeneralIds.concat(senderIds) });
});
