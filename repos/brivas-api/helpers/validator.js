const Joi = require('joi');


exports.serviceValidator = Joi.object({
    serviceId: Joi.string(),
    productId: Joi.string(),
    serviceName: Joi.string(),
    serviceCode: Joi.string().pattern(/^\d+$/).messages({
        "string.pattern.base": "Kindly provide a valid service code."
    }),
    pricePoint: Joi.number(),
    hostingType: Joi.string(),
    operator: Joi.string(),
    serviceType: Joi.string().pattern(/ussd|sms-mo/).message("Kindly select from 'ussd' or 'sms-mo'"),
    contentDeliveryCallbackUrl: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid content delivery callback URL required"),
    subscriptionCallbackUrl: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid subscription callback URL required"),
    unsubscriptionCallbackUrl: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid unsubscription callback URL required"),
    smsCallbackUrl: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid SMS callback URL required"),
    ussdCallbackUrl: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid USSD callback URL required"),
    // email: Joi.string().pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
});

exports.topupValidator = Joi.object({
    amount: Joi.number().required(), //.message("amount as integer required"),
    // unit: Joi.number().required().messages({
    //     "any.required":"Unit required"
    // }),
    email: Joi.string().email(),
    callbackUrl: Joi.string()
})

exports.appCreationValidator = Joi.object({
    slug: Joi.string().required().messages({
        "any.required": "slug is required",     // Correct message for required field
        "string.empty": "slug cannot be empty"
    }),
    webhook: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid webhook URL required"),
})

exports.SMSOTPSettingValidator = Joi.object({
    webhook: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid webhook URL required"),
    digit: Joi.number()
})

exports.FlashCallSettingValidator = Joi.object({
    webhook: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid webhook URL required"),
})

exports.VoiceOtpSettingValidator = Joi.object({
    webhook: Joi.string().pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Valid webhook URL required"),
})

exports.BULKSMSSettingValidator = this.FlashCallSettingValidator

exports.appUpdateValidator = exports.appCreationValidator.fork(
    Object.keys(exports.appCreationValidator.describe().keys),
    (schema) => schema.required()
);

exports.bulkSMSValidator = Joi.object({
    from: Joi.string(),
    to: Joi.string().pattern(new RegExp(/^\s*\d+(\s*,\s*\d+)*\s*$/)).required().messages({
        "any.required": " `to` is required",
        "string.pattern": "Kindly provide comma seperated numbers."
    }),
    type: Joi.string(),
    message: Joi.string().required()
})

exports.domainSelectorValidator = Joi.object({
    domain: Joi.string()
      .pattern(
        /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/
      )
      .message("Valid domain required (e.g., example.com, sub.example.org)"),
    
    template: Joi.number()
      .integer()
      .positive()
      .message("Valid template required"),
  });

exports.templateEditValidator = Joi.object({
    resellerName:Joi.string(),
    title:Joi.string(),
    supportMail:Joi.string().pattern(/^@?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/).message("Kindly provide a valid mail"),
    physicalAddress:Joi.string(),
    supportPhoneNumber:Joi.string().pattern(/^\d+$/).message("Kindly provide a valid phone number"),
    primaryColor:Joi.string(),
    secondaryColor:Joi.string(),
    introText:Joi.string(),
    aboutUs:Joi.string(),
    copy:Joi.string(),
    smLinks:Joi.object(),
    newletterSignup:Joi.bool()
})

