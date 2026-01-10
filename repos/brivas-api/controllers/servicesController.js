const { createServiceQuery, fetchUserServices, fetchUserService, updateService, deleteService, createApp } = require('../db/base/query');
const catchAsync = require('../helpers/catchAsync');
const { pExCheck } = require('../helpers/utils');
const P = require("../helpers/params");
const { DEFAULT_SERVICE_CALLBACKS, APP_TYPES } = require('../helpers/consts');
const AppError = require('../helpers/appError');
const { serviceValidator } = require('../helpers/validator');
// const fetch = require("node-fetch");
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');


// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Helper function to validate and process a single service
const processServiceData = (serviceData, user_id) => {
  const validator = serviceValidator.validate(serviceData);
  if (validator?.error?.message) {
    return {
      error: true,
      message: validator.error.message.replace(/['"]/g, '')
    };
  }

  switch (serviceData?.hostingType) {
    // case "self-hosted":
    //   if (serviceData?.serviceType === APP_TYPES.USSD_PULL && !serviceData?.ussdCallbackUrl) {
    //     return { error: true, message: "USSD Callback Url required for USSD service" };
    //   }
    //   else if (serviceData?.serviceType === APP_TYPES.SMS_CONTENT && !serviceData?.smsCallbackUrl) {
    //     return { error: true, message: "SMS Callback Url required for SMS service" };
    //   }
    //   else if (serviceData?.serviceType === "both" && (!serviceData?.smsCallbackUrl || !serviceData?.ussdCallbackUrl)) {
    //     return { error: true, message: "SMS and USSD Callback Urls required for creating service" };
    //   }
    //   break;
    case "br-hosted":
      if (serviceData?.serviceType === APP_TYPES.USSD_PULL) {
        serviceData.ussdCallbackUrl = DEFAULT_SERVICE_CALLBACKS.ussd;
      }
      else if (serviceData?.serviceType === APP_TYPES.SMS_CONTENT) {
        serviceData.smsCallbackUrl = DEFAULT_SERVICE_CALLBACKS.sms;
      } else {
        serviceData.ussdCallbackUrl = DEFAULT_SERVICE_CALLBACKS.ussd;
        serviceData.smsCallbackUrl = DEFAULT_SERVICE_CALLBACKS.sms;
      }
      break;
    default: // MNO-hosted
      serviceData.ussdCallbackUrl = "";
      serviceData.smsCallbackUrl = "";
  }

  serviceData.accountId = user_id;
  return { error: false, data: serviceData };
};

exports.createService = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id;

  const missing = pExCheck(req.body, [P.serviceId, P.serviceName, P.serviceCode, P.serviceType, P.hostingType, P.pricePoint, P.operator]);
  if (missing.length > 0) {
    return res.status(400).json({ "msg": `Important fields missing: ${missing.toLocaleString()}`, status: "error" });
  }

  const processedService = processServiceData(req.body, user_id);
  if (processedService.error) {
    return res.status(400).json({ status: "error", msg: processedService.message });
  }

  try {

    await createServiceQuery(processedService.data);
    res.status(200).json({ "msg": "Service created successfully", status: "success" });
  } catch (error) {
    if (error.name == "SequelizeUniqueConstraintError") {
      return res.status(400).json({ "msg": "Service with serviceId or service code provided exists", status: "error" });
    }
    console.log(`error:::createService =====> ${user_id}::::`, error);
    return res.status(500).json({ "msg": "Error creating service", status: "error" });
  }

  const spec_app = req?.user?.user_apps?.filter((app) => {
    if (app?.slug == APP_TYPES.SMS_CONTENT) return app;
  });

  if (spec_app.length == 0) {
    await createApp({ slug: APP_TYPES.SMS_CONTENT, accountId: user_id });
  }
});

exports.uploadExcelServices = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id;

  if (!req.file) {
    return res.status(400).json({ status: "error", msg: "No Excel file uploaded" });
  }

  try {
    // Read the Excel file
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const services = xlsx.utils.sheet_to_json(worksheet);

    // Process each service
    const results = {
      success: [],
      errors: [],
      updated: []
    };

    for (const service of services) {
      // Check required fields
      const missing = pExCheck(service, [P.serviceId, P.serviceName, P.serviceCode, P.serviceType, P.hostingType, P.contentDeliveryCallbackUrl, P.subscriptionCallbackUrl, P.unsubscriptionCallbackUrl, P.pricePoint, P.operator, P.isOnDemand]);

      if (missing.length > 0) {
        results.errors.push({
          serviceId: service.serviceId || 'Unknown',
          error: `Important fields missing: ${missing.toLocaleString()}`
        });
        continue;
      }

      // Process and validate the service
      const processedService = processServiceData(service, user_id);
      if (processedService.error) {
        results.errors.push({
          serviceId: service.serviceId || 'Unknown',
          error: processedService.message
        });
        continue;
      }

      try {
        // Check if service exists
        const existingServices = await fetchUserServices(user_id);
        const existingService = existingServices.find(s => s.serviceId === service.serviceId);

        if (existingService) {
          // Update existing service
          await updateService({ accountId: user_id, serviceId: service.serviceId }, processedService.data);
          results.updated.push(service.serviceId);
        } else {
          // Create new service
          await createServiceQuery(processedService.data);
          results.success.push(service.serviceId);
        }
      } catch (error) {
        console.log('Error :::: ', error);
        if (error.name === "SequelizeUniqueConstraintError") {
          results.errors.push({
            serviceId: service.serviceId || 'Unknown',
            error: "Service with serviceId or service code provided exists"
          });
        } else {
          results.errors.push({
            serviceId: service.serviceId || 'Unknown',
            error: "Database error"
          });
          console.log("error:::createService::::", error);
        }
      }
    }

    // Clean up the uploaded file
    fs.unlinkSync(req.file.path);

    // Check if any app needs to be created
    const spec_app = req?.user?.user_apps?.filter((app) => {
      if (app?.slug == APP_TYPES.SMS_CONTENT) return app;
    });

    if (spec_app.length == 0 && (results.success.length > 0 || results.updated.length > 0)) {
      await createApp({ slug: APP_TYPES.SMS_CONTENT, accountId: user_id });
    }

    return res.status(200).json({
      status: "success",
      msg: "Excel processing completed",
      results: {
        created: results.success.length,
        updated: results.updated.length,
        errors: results.errors.length,
        details: results
      }
    });
  } catch (error) {
    console.error("Error processing Excel file:", error);
    return res.status(500).json({ status: "error", msg: "Error processing Excel file" });
  }
});

exports.fetchServiceList = catchAsync(async (req, res, next) => {
  let serviceType = req.query.serviceType;
  const user_id = req?.user?.id;
  if (!serviceType) {
    return res.status(400).json({ status: "error", msg: "Service type is required" });
  }

  console.log('serviceType:: ', serviceType);

  if (serviceType !== 'sms-mo' && serviceType !== 'ussd') {
    return res.status(400).json({ status: "error", msg: "Invalid service type" });
  }

  const data = await fetchUserServices(user_id, serviceType);
  // if (data.length == 0) {
  //   return res.status(404).json({ status: "error", msg: "No services found" });
  // }
  // console.log("Fetched services for user:", data);
  return res.status(200).json({ status: "success", msg: "Fetched services successfully", data });
});

exports.update = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id;
  const not_needed = pExCheck(req.body, [P.serviceId, P.serviceName, P.serviceCode, P.serviceType, P.hostingType, P.pricePoint]);
  if (not_needed.length > 0) {
    return next(new AppError(400, `Body contains invalid parameters: ${not_needed.toLocaleString()}`));
  }

  const processedService = processServiceData(req.body, user_id);
  if (processedService.error) {
    return res.status(400).json({ status: "error", msg: processedService.message });
  }
  try {
    const update = await updateService({ accountId: user_id, serviceId: req.body?.serviceId }, processedService.data);
    // console.log("Updating service ::", update);
    res.status(200).json({ status: "success", msg: "Service updated successfully" });
  } catch (error) {
    console.log("error:::updateService::::", error);
    // return res.status(500).json({ msg: "Error updating service", status: "error" });
    return next(new AppError(500, "Error updating service"))
  }

  //   return res.status(200).json({ "msg": "Service updated", status: "success" });
});

exports.deleteService = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id;
  const { service_id } = req.body;


  // Check if service exists and belongs to the user
  console.log('USER ID ', user_id);
  console.log('Service Id ', service_id);
  if (!service_id) {
    return res.status(400).json({ status: "error", msg: "Service ID is required" });
  }

  const services = await fetchUserService(user_id);
  console.log("Fetched services for user:", services);
  const serviceExists = services.some(service => service.id == service_id);
  console.log("Service exists:", serviceExists);

  if (!serviceExists) {
    return res.status(404).json({ status: "error", msg: "Service not found" });
  }

  try {
    // Delete the service
    const response = await deleteService({ accountId: user_id, id: service_id });
    // console.log("Deleting service ::", response);

    return res.status(200).json({ status: "success", msg: "Service deleted successfully" });
  } catch (error) {
    // console.error("Error deleting service:", error);
    // return res.status(500).json({ status: "error", msg: "Error deleting service" });
    return next(new AppError(400, "Error deleting service"))
  }
});

// exports.createService = catchAsync(async (req, res, next) => {
//     // console.log(req?.user)
//     const user_id = req?.user?.id

//     const missing = pExCheck(req.body, [P.serviceId, P.serviceName, P.serviceCode, P.serviceType, P.hostingType, P.contentDeliveryCallbackUrl, P.subscriptionCallbackUrl, P.unsubscriptionCallbackUrl, P.pricePoint, P.operator, P.isOnDemand])
//     if (missing.length > 0) {
//         // return new AppError(400, `Important fields missing: ${missing.toLocaleString()}`)
//         return res.status(400).json({ "msg": `Important fields missing: ${missing.toLocaleString()}`, status: "error" })
//     }

//     const validator = serviceValidator.validate(req.body)
//     if (validator?.error?.message) {
//         return res.status(400).json({ status: "error", msg: validator.error.message.replace(/['"]/g, '') })
//     }

//     switch (req?.body?.hostingType) {
//         case "self-hosted":
//             if (req.body?.serviceType == APP_TYPES.USSD_PULL && !req.body?.ussdCallbackUrl) {
//                 return res.status(400).json({ "msg": "USSD Callback Url required for USSD service", status: "error" })
//             }
//             else if (req.body?.serviceType == APP_TYPES.SMS_CONTENT && !req.body?.smsCallbackUrl) {
//                 return res.status(400).json({ "msg": "SMS Callback Url required for SMS service", status: "error" })
//             }
//             else if (req.body?.serviceType == "both" && (req.body?.smsCallbackUrl && req.body?.ussdCallbackUrl)) {
//                 return res.status(400).json({ "msg": "SMS and USSD Callback Urls required for creating service", status: "error" })
//             }
//             break;
//         case "br-hosted":
//             if (req.body?.serviceType == APP_TYPES.USSD_PULL) {
//                 req.body.ussdCallbackUrl = DEFAULT_SERVICE_CALLBACKS.ussd
//             }
//             else if (req.body?.serviceType == APP_TYPES.SMS_CONTENT) {
//                 req.body.smsCallbackUrl = DEFAULT_SERVICE_CALLBACKS.sms
//             } else {
//                 req.body.ussdCallbackUrl = DEFAULT_SERVICE_CALLBACKS.ussd
//                 req.body.smsCallbackUrl = DEFAULT_SERVICE_CALLBACKS.sms
//             }
//             break

//         default: //default is a case for MNO-hosted
//             req.body.ussdCallbackUrl = ""
//             req.body.smsCallbackUrl = ""
//     }

//     req.body.accountId = user_id

//     try {
//         await createServiceQuery(req.body)
//     } catch (error) {

//         if (error.name == "SequelizeUniqueConstraintError") {
//             return res.status(400).json({ "msg": "Service with serviceId or service code provided exists", status: "error" })
//         }
//         console.log("error:::createService::::", error)
//         return res.status(500).json({ "msg": "Error creating service", status: "error" })
//     }

//     res.status(200).json({ "msg": "Service uploaded", status: "success" })
//     const spec_app = req?.user?.user_apps?.filter((app) => {
//         if (app?.slug == APP_TYPES.SMS_CONTENT) return app
//     })


//     if (spec_app.length == 0) {
//         await createApp({ slug: APP_TYPES.SMS_CONTENT, accountId: user_id })
//     }
// })

// exports.fetchServiceList = catchAsync(async (req, res, next) => {
//     // console.log(req.user)
//     const user_id = req?.user?.id
//     const data = await fetchUserServices(user_id)
//     return res.status(200).json(data)
// })

// exports.update = catchAsync(async (req, res, next) => {
//     const user_id = req?.user?.id
//     const not_needed = pExCheck(req.body, [P.serviceId, P.serviceName, P.serviceCode, P.serviceType, P.hostingType, P.contentDeliveryCallbackUrl, P.subscriptionCallbackUrl, P.unsubscriptionCallbackUrl, P.pricePoint])
//     if (not_needed.length > 0) {
//         return new AppError(400, `Body contains invalid parameters: ${not_needed.toLocaleString()}`)
//     }

//     const validator = serviceValidator.validate(req.body)
//     if (validator?.error?.message) {
//         return res.status(400).json({ status: "error", msg: validator.error.message.replace(/['"]/g, '') })
//     }

//     switch (req?.body?.hostingType) {
//         case "self-hosted":
//             if (req.body?.serviceType == "ussd" && !req.body?.ussdCallbackUrl) {
//                 return res.status(400).json({ "msg": "USSD Callback Url required for USSD service", status: "error" })
//             }
//             else if (req.body?.serviceType == "sms" && !req.body?.smsCallbackUrl) {
//                 return res.status(400).json({ "msg": "SMS Callback Url required for SMS service", status: "error" })
//             }
//             else if (req.body?.serviceType == "both" && (req.body?.smsCallbackUrl && req.body?.ussdCallbackUrl)) {
//                 return res.status(400).json({ "msg": "SMS and USSD Callback Urls required for creating service", status: "error" })
//             }
//             break;

//         case "br-hosted":
//             if (req.body?.serviceType == "ussd") {
//                 req.body.ussdCallbackUrl = DEFAULT_SERVICE_CALLBACKS.ussd
//             }
//             else if (req.body?.serviceType == "sms") {
//                 req.body.smsCallbackUrl = DEFAULT_SERVICE_CALLBACKS.sms
//             } else {
//                 req.body.ussdCallbackUrl = DEFAULT_SERVICE_CALLBACKS.ussd
//                 req.body.smsCallbackUrl = DEFAULT_SERVICE_CALLBACKS.sms
//             }
//             break

//         default: //default is a case for MNO-hosted
//             req.body.ussdCallbackUrl = ""
//             req.body.smsCallbackUrl = ""

//     }


//     const update = await updateService({ accountId: user_id, serviceId: req.body?.serviceId }, req.body)
//     console.log(update)

//     return res.status(200).json({ "msg": "Service updated", status: "success" })

// })

exports.smsCallback = catchAsync(async (req, res, next) => {
  console.log("------brhosted----callback-----sms-")
  console.log(res.body)
})

exports.ussdCallback = catchAsync(async (req, res, next) => {
  console.log("------brhosted----callback-----ussd--")
  console.log(res.body)
})