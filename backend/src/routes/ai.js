const express = require('express');
const router = express.Router();
const AIService = require('../services/aiService');
const logger = require('../utils/logger');

// AIService is already exported as an instance
const aiService = AIService;

// Get AI processing logs for recent requests
router.get('/logs', async (req, res) => {
  try {
    // For now, we'll return recent processing logs from memory
    const recentLogs = logger.getRecentLogs ? logger.getRecentLogs() : [];
    
    res.json({
      success: true,
      logs: recentLogs
    });
  } catch (error) {
    logger.error('Failed to fetch AI logs', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch AI logs',
      error: error.message
    });
  }
});

// Get AI processing logs in real-time format
router.get('/processing-logs', async (req, res) => {
  try {
    // Get recent AI-related logs from Winston
    const logs = logger.getRecentLogs ? logger.getRecentLogs() : [];
    
    // Filter only AI-related logs
    const aiLogs = logs.filter(log => 
      log.message && (
        log.message.includes('OLLAMA AI') ||
        log.message.includes('AI response') ||
        log.message.includes('evaluation') ||
        (log.message.includes('opportunity') && log.level === 'info')
      )
    );

    res.json({
      success: true,
      logs: aiLogs.map(log => ({
        id: log.id || Math.random().toString(36).substr(2, 9),
        timestamp: log.timestamp || new Date().toISOString(),
        level: log.level || 'info',
        message: log.message || '',
        service: log.service || 'winsup-crm',
        opportunityId: log.opportunityId,
        opportunityName: log.opportunityName,
        decision: log.decision,
        confidence: log.confidence,
        reason: log.reason,
        error: log.error
      }))
    });
  } catch (error) {
    logger.error('Failed to fetch AI processing logs', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch AI processing logs',
      error: error.message
    });
  }
});

// Evaluate opportunity with detailed logging
router.post('/evaluate', async (req, res) => {
  try {
    const opportunityData = req.body;
    
    logger.info('=== AI CHAT EVALUATION START ===', {
      source: 'ai-chat',
      timestamp: new Date().toISOString(),
      requestId: `req_${Date.now()}`
    });

    logger.info('Step 1: Input Data Received', {
      opportunityName: opportunityData.opportunity_name,
      winProbability: `${(opportunityData.win_probability * 100).toFixed(0)}%`,
      pipelineStatus: opportunityData.pipeline_status,
      leadSource: opportunityData.lead_source,
      dealSize: `$${opportunityData.deal_size.toLocaleString()}`,
      hasPOCs: {
        sales: opportunityData.sales_poc,
        technical: opportunityData.technical_poc
      }
    });

    // Step 2: Rule-based evaluation
    logger.info('Step 2: Applying Business Rules', {
      rules: [
        'Win prob <30% OR Lost = AUTO_REJECTED',
        'Win prob >70% + Qualified + POCs = AUTO_APPROVED',
        'Deal >100k + Win prob >60% + POCs = AUTO_APPROVED',
        'Referral + Win prob >50% + POCs = AUTO_APPROVED',
        'Cold Call + Win prob <40% = AUTO_REJECTED',
        'Otherwise = MANUAL_REVIEW'
      ]
    });

    const result = await aiService.evaluateOpportunity(opportunityData);
    
    logger.info('Step 3: AI Evaluation Result', {
      decision: result.decision,
      confidence: result.confidence,
      reason: result.reason,
      evaluationType: 'rule-based'
    });

    logger.info('=== AI CHAT EVALUATION COMPLETE ===', {
      success: true,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      data: result,
      debug: {
        requestId: `req_${Date.now()}`,
        input: opportunityData,
        processing: {
          step1: {
            name: 'Data Parsing',
            status: 'completed',
            details: {
              opportunityName: opportunityData.opportunity_name,
              winProbability: `${(opportunityData.win_probability * 100).toFixed(0)}%`,
              pipelineStatus: opportunityData.pipeline_status,
              leadSource: opportunityData.lead_source,
              dealSize: `$${opportunityData.deal_size.toLocaleString()}`
            }
          },
          step2: {
            name: 'Business Rules Analysis',
            status: 'completed',
            details: {
              appliedRules: [
                'Win prob <30% OR Lost = AUTO_REJECTED',
                'Win prob >70% + Qualified + POCs = AUTO_APPROVED',
                'Deal >100k + Win prob >60% + POCs = AUTO_APPROVED',
                'Referral + Win prob >50% + POCs = AUTO_APPROVED',
                'Cold Call + Win prob <40% = AUTO_REJECTED',
                'Otherwise = MANUAL_REVIEW'
              ],
              evaluation: {
                winProbability: opportunityData.win_probability,
                isQualified: opportunityData.pipeline_status === 'Qualified',
                hasPOCs: opportunityData.sales_poc && opportunityData.technical_poc,
                dealSize: opportunityData.deal_size,
                leadSource: opportunityData.lead_source
              }
            }
          },
          step3: {
            name: 'AI Decision',
            status: 'completed',
            details: {
              decision: result.decision,
              confidence: `${(result.confidence * 100).toFixed(0)}%`,
              reasoning: result.reason,
              method: 'rule-based-evaluation'
            }
          }
        },
        logs: [
          {
            step: 1,
            status: 'completed',
            text: `📋 Parsed: ${opportunityData.opportunity_name}`,
            timestamp: new Date().toLocaleTimeString(),
            details: {
              winProbability: `${(opportunityData.win_probability * 100).toFixed(0)}%`,
              status: opportunityData.pipeline_status,
              dealSize: `$${opportunityData.deal_size.toLocaleString()}`,
              source: opportunityData.lead_source
            }
          },
          {
            step: 2,
            status: 'completed',
            text: '📊 Applied business rules analysis',
            timestamp: new Date().toLocaleTimeString(),
            details: {
              rule1: 'Win prob >70% + Qualified + POCs = AUTO_APPROVED',
              rule2: 'Deal >100k + Win prob >60% + POCs = AUTO_APPROVED',
              rule3: 'Referral + Win prob >50% + POCs = AUTO_APPROVED',
              currentData: {
                winProb: `${(opportunityData.win_probability * 100).toFixed(0)}%`,
                qualified: opportunityData.pipeline_status === 'Qualified',
                pocs: opportunityData.sales_poc && opportunityData.technical_poc ? 'Yes' : 'No',
                dealSize: `$${opportunityData.deal_size.toLocaleString()}`
              }
            }
          },
          {
            step: 3,
            status: 'completed',
            text: '🤖 AI evaluation completed',
            timestamp: new Date().toLocaleTimeString(),
            details: {
              decision: result.decision,
              confidence: `${(result.confidence * 100).toFixed(0)}%`,
              reasoning: result.reason,
              method: 'rule-based'
            }
          }
        ]
      }
    });
  } catch (error) {
    logger.error('=== AI CHAT EVALUATION FAILED ===', {
      source: 'ai-chat',
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });

    res.status(500).json({
      success: false,
      message: 'AI evaluation failed',
      error: error.message,
      debug: {
        error: {
          message: error.message,
          stack: error.stack
        }
      }
    });
  }
});

module.exports = router;
