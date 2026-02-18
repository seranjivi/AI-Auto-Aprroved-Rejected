const opportunityService = require('../services/opportunityService');
const logger = require('../utils/logger');
const { opportunityValidationSchema } = require('../utils/validation');

class OpportunityController {
  async createOpportunity(req, res) {
    try {
      const { error, value } = opportunityValidationSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message),
        });
      }

      const userId = req.user?.id || 'anonymous';
      const opportunity = await opportunityService.createOpportunity(value, userId);

      res.status(201).json({
        success: true,
        message: 'Opportunity created successfully',
        data: opportunity,
      });
    } catch (error) {
      logger.error('Create opportunity controller error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  async getOpportunities(req, res) {
    try {
      const { pipeline_status, approval_status } = req.query;
      const filters = {};
      
      if (pipeline_status) filters.pipeline_status = pipeline_status;
      if (approval_status) filters.approval_status = approval_status;

      const opportunities = await opportunityService.getAllOpportunities(filters);

      res.json({
        success: true,
        data: opportunities,
        count: opportunities.length,
      });
    } catch (error) {
      logger.error('Get opportunities controller error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  async getOpportunity(req, res) {
    try {
      const { id } = req.params;
      const opportunity = await opportunityService.getOpportunityById(id);

      res.json({
        success: true,
        data: opportunity,
      });
    } catch (error) {
      logger.error('Get opportunity controller error', { error: error.message });
      
      if (error.message === 'Opportunity not found') {
        return res.status(404).json({
          success: false,
          message: 'Opportunity not found',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  async updateOpportunity(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || 'anonymous';
      
      const opportunity = await opportunityService.updateOpportunity(id, req.body, userId);

      res.json({
        success: true,
        message: 'Opportunity updated successfully',
        data: opportunity,
      });
    } catch (error) {
      logger.error('Update opportunity controller error', { error: error.message });
      
      if (error.message === 'Opportunity not found') {
        return res.status(404).json({
          success: false,
          message: 'Opportunity not found',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  async overrideApproval(req, res) {
    try {
      const { id } = req.params;
      const { approval_status, reason } = req.body;
      const userId = req.user?.id || 'anonymous';

      if (!['AUTO_APPROVED', 'AUTO_REJECTED'].includes(approval_status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid approval status. Must be AUTO_APPROVED or AUTO_REJECTED',
        });
      }

      const opportunity = await opportunityService.overrideApproval(
        id,
        { approval_status, reason },
        userId
      );

      res.json({
        success: true,
        message: 'Approval overridden successfully',
        data: opportunity,
      });
    } catch (error) {
      logger.error('Override approval controller error', { error: error.message });
      
      if (error.message === 'Opportunity not found') {
        return res.status(404).json({
          success: false,
          message: 'Opportunity not found',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  async getAuditLogs(req, res) {
    try {
      const { opportunityId } = req.query;
      const auditLogs = await opportunityService.getAuditLogs(opportunityId);

      res.json({
        success: true,
        data: auditLogs,
        count: auditLogs.length,
      });
    } catch (error) {
      logger.error('Get audit logs controller error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }
}

module.exports = new OpportunityController();
