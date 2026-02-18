const Joi = require('joi');

const opportunityValidationSchema = Joi.object({
  opportunity_name: Joi.string().min(1).max(255).required(),
  win_probability: Joi.number().min(0).max(1).required(),
  pipeline_status: Joi.string().valid('Prospect', 'Qualified', 'Won', 'Lost').required(),
  lead_source: Joi.string().valid('Referral', 'Cold Call', 'Marketing', 'Partner').required(),
  deal_size: Joi.number().min(0).required(),
  triaged: Joi.boolean().default(false),
  sales_poc: Joi.boolean().default(false),
  technical_poc: Joi.boolean().default(false),
  next_steps: Joi.string().allow('').max(1000).optional(),
});

const overrideValidationSchema = Joi.object({
  approval_status: Joi.string().valid('AUTO_APPROVED', 'AUTO_REJECTED').required(),
  reason: Joi.string().min(1).max(500).required(),
});

module.exports = {
  opportunityValidationSchema,
  overrideValidationSchema,
};
