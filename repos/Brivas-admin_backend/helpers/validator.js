const Joi = require('joi');
// const { approved } = require('./params');


exports.validateSenderIdVallidator = Joi.object(
    {
        approved: Joi.boolean().required().messages(
            {
                "any.required": "Kindly indicate if senderId is approved or not.",
                "boolean.base": "Kindly indicate: true or false"
            }
        ),
        reason: Joi.string().messages(
            {
                "string.base": "Kindly provide reason as a text string "
            }
        )
    }
).required().messages(
    {
        "any.required": "Provide a request body to proceed."
    }
)