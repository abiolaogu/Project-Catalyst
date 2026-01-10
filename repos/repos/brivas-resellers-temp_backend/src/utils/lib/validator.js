const Joi = require('joi');

const Validator = {
    validateSendMessageInput: async (data) => {
        const schema = Joi.object({
            message: Joi.string().min(1).required().messages({
            'string.empty': 'Message cannot be empty.',
            'any.required': 'Message is required.',
            }),
            from: Joi.string().min(1).required().messages({
                'string.empty': 'sender cannot be empty.',
                'any.required': 'Sender Id is required.',
            }),
            to: Joi.alternatives()
            .try(
                Joi.string().pattern(/^[0-9]+$/).message('Recipient must be a valid number.'),
                Joi.array().items(Joi.string().pattern(/^[0-9]+$/).message('Each recipient must be a valid number.'))
            )
            .required()
            .messages({
                'any.required': 'Recipient(s) is required.',
            }),
        });

        return schema.validate(data, { abortEarly: false });
    },
    validateScheduleMessageInput: async (data) => {
        const schema = Joi.object({
            message: Joi.string().min(1).required().messages({
            'string.empty': 'Message cannot be empty.',
            'any.required': 'Message is required.',
            }),
            from: Joi.string().min(1).required().messages({
                'string.empty': 'sender cannot be empty.',
                'any.required': 'Sender Id is required.',
            }),
            to: Joi.alternatives()
            .try(
                Joi.string().pattern(/^[0-9]+$/).message('Recipient must be a valid number.'),
                Joi.array().items(Joi.string().pattern(/^[0-9]+$/).message('Each recipient must be a valid number.'))
            )
            .required()
            .messages({
                'any.required': 'Recipient(s) is required.',
            }),
            scheduleTime: Joi.date().iso().required().messages({
                'date.iso': 'Schedule time must be a valid ISO date.',
                'any.required': 'Schedule time is required.',
            }),
        });
        return schema.validate(data, { abortEarly: false });
    }

};

module.exports = Validator;