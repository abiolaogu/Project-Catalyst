const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const { upload_contacts, addRegisteredMSISDNs, verify_contact_label, getContacts, delete_contacts } = require('../db/base/query');
const csv_parser = require("csv-parser");
const fs = require('fs');
const { pExCheck } = require('../helpers/utils');
const P = require("../helpers/params");
const _ = require("underscore");
const { getNetwork } = require('../helpers/cronJobs');
// const { getConnection } = require('../helpers/numPoolConn');

exports.file_upload = catchAsync(async (req, res, next) => {

  const user_id = req?.user?.id;

  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const label = req?.body?.label

  if (!label) {
    return next(new AppError(422, "Contact name  missing"))
  }
  // get label first
  query = { "id": label }
  let contact_label = await verify_contact_label(query)
  if (!contact_label) {
    query = { "name": label }
    contact_label = await verify_contact_label(query)
  }

  let label_id = contact_label?.id

  // Read the uploaded CSV file
  const filePath = req.file.path;
  let results = [];

  fs.createReadStream(filePath)
    .pipe(csv_parser())
    .on('data', (data) => {

      results.push(data["phone_no"])

    })
    // res.json(results)
    .on('end', async () => {

      // Delete the uploaded CSV file
      fs.unlinkSync(filePath);
      if (!contact_label) {
        create_query = {
          "accountId": user_id,
          "numbers": results,
          "name": label
        }
        action = "create"
        await upload_contacts(create_query, action);
        return res.status(200).json({ "status": "success", "msg": "Contacts added" })
      } else {
        const contacts_ = contact_label.toJSON()
        results = results.toString() + ", " + contacts_.numbers

        const uniques = _.unique(results.split(','))


        const update_query = {
          "numbers": uniques
        }
        const where_query = {
          where: {
            accountId: user_id,
            id: label_id
          }
        }
        action = "update";
        await upload_contacts(where_query, action, update_query)
        return res.status(200).json({ "status": "success", "msg": "Contacts added" })
      }



    });
})

exports.template_download = catchAsync(async (req, res, next) => {
  return res.download("./contact_upload_template.csv", "contact_template.csv")
  // res.sendFile("../contact_upload_template.csv")
})

exports.get_contact_list = catchAsync(async (req, res, next) => {
  const user_id = req.user?.id

  contacts = await getContacts(user_id)

  return res.status(200).json({ "data": contacts })


})

exports.delete_contact_list = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id

  const missing = pExCheck(req.query, [P.label_id]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields. label_id'));

  const label_id = req?.query?.label_id

  const query = {
    where: {
      accountId: user_id,
      uid: label_id
    }
  }
  deleted_item = await delete_contacts(query);
  if (!deleted_item) {
    return res.status(200).json({ "msg": "Contact list not found" })
  }

  return res.status(200).json({ "msg": "Contact list deleted" })



})

// do a verification on adding registered numbers.
exports.add_msidns = catchAsync(async (req, res, next) => {
  const user_id = req.user?.id

  const missing = pExCheck(req.body, [P.phone_number, P.country_code])
  if (missing.length > 0) return next(new AppError(400, "Missing fields"))

  // const phone_no = req.body.phone
  // const country_code = req.body.country_code


  const data = {
    phone: req.body.phone_number,
    country_code: req.body.country_code,
    accountId: user_id
  }
  await addRegisteredMSISDNs(data)
  return res.status(200).json({ "msg": "Contact added" })

})

exports.getNetworkForMobile = catchAsync(async (req, res, next)=> {
  const missing = pExCheck(req?.body, [P.msisdn])
  if (missing?.length > 0){
    return next(new AppError(400, `Missing Fields: ${missing?.toLocaleString()}`))
  }
  const network = getNetwork(req?.body?.msisdn)
  if (!network){
    return next(new AppError(400, "Unable to resolve provided msisdn"))
  }
  return res.status(200).json({data:{"network":network}, status:"success", msg:"success"})
})
