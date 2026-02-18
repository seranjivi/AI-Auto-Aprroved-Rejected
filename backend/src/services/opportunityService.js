const { Opportunity, AuditLog } = require('../models');
const aiService = require('./aiService');
const logger = require('../utils/logger');

class OpportunityService {
  async createOpportunity(opportunityData, userId = 'system') {
    try {
      const opportunity = await Opportunity.create(opportunityData);
      
      // Log creation
      await this.createAuditLog(opportunity.id, 'CREATE', null, opportunityData, userId);

      // Evaluate with AI
      const aiEvaluation = await aiService.evaluateOpportunity(opportunity.toJSON());
      
      // Update opportunity with AI evaluation
      await opportunity.update({
        approval_status: aiEvaluation.decision,
        ai_reason: aiEvaluation.reason,
        ai_confidence: aiEvaluation.confidence,
        approved_by: aiEvaluation.decision !== 'MANUAL_REVIEW' ? 'AI' : null,
        ai_checked_at: new Date(),
      });

      // Log AI evaluation
      await this.createAuditLog(opportunity.id, 'AI_EVALUATION', null, {
        approval_status: aiEvaluation.decision,
        ai_reason: aiEvaluation.reason,
        ai_confidence: aiEvaluation.confidence,
        approved_by: aiEvaluation.decision !== 'MANUAL_REVIEW' ? 'AI' : null,
      }, 'AI');

      logger.info('Opportunity created and evaluated', {
        opportunityId: opportunity.id,
        decision: aiEvaluation.decision,
      });

      return opportunity;
    } catch (error) {
      logger.error('Failed to create opportunity', { error: error.message });
      throw error;
    }
  }

  async getAllOpportunities(filters = {}) {
    try {
      const where = {};
      
      if (filters.pipeline_status) {
        where.pipeline_status = filters.pipeline_status;
      }
      
      if (filters.approval_status) {
        where.approval_status = filters.approval_status;
      }

      const opportunities = await Opportunity.findAll({
        where,
        order: [['created_at', 'DESC']],
        include: [{
          model: AuditLog,
          as: 'auditLogs',
          limit: 5,
          order: [['changed_at', 'DESC']],
        }],
      });

      return opportunities;
    } catch (error) {
      logger.error('Failed to fetch opportunities', { error: error.message });
      throw error;
    }
  }

  async getOpportunityById(id) {
    try {
      const opportunity = await Opportunity.findByPk(id, {
        include: [{
          model: AuditLog,
          as: 'auditLogs',
          order: [['changed_at', 'DESC']],
        }],
      });

      if (!opportunity) {
        throw new Error('Opportunity not found');
      }

      return opportunity;
    } catch (error) {
      logger.error('Failed to fetch opportunity', { error: error.message, id });
      throw error;
    }
  }

  async overrideApproval(opportunityId, overrideData, userId) {
    try {
      const opportunity = await Opportunity.findByPk(opportunityId);
      
      if (!opportunity) {
        throw new Error('Opportunity not found');
      }

      const oldData = {
        approval_status: opportunity.approval_status,
        approved_by: opportunity.approved_by,
      };

      const newData = {
        approval_status: overrideData.approval_status,
        approved_by: userId,
        ai_reason: overrideData.reason || `Manual override by ${userId}`,
      };

      await opportunity.update(newData);

      // Log the override
      await this.createAuditLog(
        opportunityId,
        'MANUAL_OVERRIDE',
        oldData,
        newData,
        userId
      );

      logger.info('Opportunity approval overridden', {
        opportunityId,
        oldStatus: oldData.approval_status,
        newStatus: newData.approval_status,
        userId,
      });

      return opportunity;
    } catch (error) {
      logger.error('Failed to override approval', { error: error.message, opportunityId });
      throw error;
    }
  }

  async getAuditLogs(opportunityId = null) {
    try {
      const where = opportunityId ? { opportunity_id: opportunityId } : {};
      
      const auditLogs = await AuditLog.findAll({
        where,
        order: [['changed_at', 'DESC']],
        include: opportunityId ? [] : [{
          model: Opportunity,
          as: 'opportunity',
          attributes: ['id', 'opportunity_name'],
        }],
      });

      return auditLogs;
    } catch (error) {
      logger.error('Failed to fetch audit logs', { error: error.message });
      throw error;
    }
  }

  async createAuditLog(opportunityId, action, oldValue, newValue, changedBy) {
    try {
      await AuditLog.create({
        opportunity_id: opportunityId,
        action,
        old_value: oldValue,
        new_value: newValue,
        changed_by: changedBy,
      });
    } catch (error) {
      logger.error('Failed to create audit log', { error: error.message });
      // Don't throw error here as audit log failure shouldn't break main flow
    }
  }

  async updateOpportunity(id, updateData, userId) {
    try {
      const opportunity = await Opportunity.findByPk(id);
      
      if (!opportunity) {
        throw new Error('Opportunity not found');
      }

      const oldData = opportunity.toJSON();
      await opportunity.update(updateData);
      const newData = opportunity.toJSON();

      // Log the update
      await this.createAuditLog(id, 'UPDATE', oldData, updateData, userId);

      // Re-evaluate with AI if critical fields changed
      const criticalFields = ['win_probability', 'pipeline_status', 'deal_size', 'sales_poc', 'technical_poc'];
      const hasCriticalChanges = criticalFields.some(field => 
        oldData[field] !== newData[field]
      );

      if (hasCriticalChanges) {
        const aiEvaluation = await aiService.evaluateOpportunity(newData);
        
        await opportunity.update({
          approval_status: aiEvaluation.decision,
          ai_reason: aiEvaluation.reason,
          ai_confidence: aiEvaluation.confidence,
          approved_by: aiEvaluation.decision !== 'MANUAL_REVIEW' ? 'AI' : userId,
          ai_checked_at: new Date(),
        });

        // Log re-evaluation
        await this.createAuditLog(id, 'AI_REEVALUATION', null, {
          approval_status: aiEvaluation.decision,
          ai_reason: aiEvaluation.reason,
          ai_confidence: aiEvaluation.confidence,
          approved_by: aiEvaluation.decision !== 'MANUAL_REVIEW' ? 'AI' : userId,
        }, 'AI');
      }

      return opportunity;
    } catch (error) {
      logger.error('Failed to update opportunity', { error: error.message, id });
      throw error;
    }
  }
}

module.exports = new OpportunityService();
