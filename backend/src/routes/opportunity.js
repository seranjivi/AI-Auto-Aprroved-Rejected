const express = require('express');
const opportunityController = require('../controllers/opportunityController');
const { overrideValidationSchema } = require('../utils/validation');
const { validate } = require('../utils/middleware');

const router = express.Router();

// POST /api/opportunity - Create new opportunity
router.post('/', opportunityController.createOpportunity);

// GET /api/opportunity - Get all opportunities with optional filters
router.get('/', opportunityController.getOpportunities);

// GET /api/opportunity/audit - Get audit logs
router.get('/audit', opportunityController.getAuditLogs);

// GET /api/opportunity/:id - Get specific opportunity
router.get('/:id', opportunityController.getOpportunity);

// PUT /api/opportunity/:id - Update opportunity
router.put('/:id', opportunityController.updateOpportunity);

// PUT /api/opportunity/:id/override - Override approval status
router.put('/:id/override', 
  validate(overrideValidationSchema),
  opportunityController.overrideApproval
);

module.exports = router;
