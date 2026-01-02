import * as Joi from 'joi'

export const VALIDATION_SCHEMA = Joi.object({
    GEMINI_API_KEY: Joi.string().required(),
})