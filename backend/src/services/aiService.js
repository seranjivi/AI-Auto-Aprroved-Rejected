const axios = require('axios');
const config = require('../config');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.ollamaUrl = config.ai.ollamaUrl;
    this.model = config.ai.model;
  }

  async evaluateOpportunity(opportunity) {
    try {
      const prompt = this.buildPrompt(opportunity);
      
      console.log('=== OLLAMA AI API CALL START ===', {
        opportunityId: opportunity.id,
        opportunityName: opportunity.opportunity_name,
        winProbability: `${(opportunity.win_probability * 100).toFixed(0)}%`,
        model: this.model,
        ollamaUrl: this.ollamaUrl,
        timestamp: new Date().toISOString()
      });

      console.log('Step 1: Calling Ollama AI API', {
        url: `${this.ollamaUrl}/api/generate`,
        model: this.model,
        promptLength: prompt.length
      });

      const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
        model: this.model,
        prompt: prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.1,
          top_p: 0.9,
        }
      });

      console.log('Step 2: Ollama AI response received', {
        opportunityId: opportunity.id,
        rawResponse: response.data.response,
        model: this.model,
        responseLength: response.data.response.length
      });

      console.log('=== OLLAMA AI RAW RESPONSE ===');
      console.log(response.data.response);
      console.log('=== END RAW RESPONSE ===');

      const aiResponse = this.parseAIResponse(response.data.response);
      
      console.log('Step 3: AI response parsed successfully', {
        opportunityId: opportunity.id,
        decision: aiResponse.decision,
        confidence: aiResponse.confidence,
        reason: aiResponse.reason,
      });

      console.log('=== OLLAMA AI API CALL COMPLETE ===', {
        success: true,
        timestamp: new Date().toISOString()
      });

      return aiResponse;
      
    } catch (error) {
      console.error('=== OLLAMA AI API CALL FAILED ===', {
        error: error.message,
        opportunityId: opportunity.id,
        ollamaUrl: this.ollamaUrl,
        model: this.model,
        timestamp: new Date().toISOString()
      });
      
      // Return error instead of fallback - AI only mode
      return {
        decision: 'ERROR',
        reason: `AI evaluation failed: ${error.message}`,
        confidence: 0.0,
      };
    }
  }

  buildPrompt(opportunity) {
    const winProb = parseFloat(opportunity.win_probability);
    const dealSize = parseFloat(opportunity.deal_size);
    
    return `You are an AI sales opportunity evaluator.

Analyze the opportunity data below and decide the outcome.

You must return ONLY valid JSON in the exact format below:
{"decision":"","reason":"","confidence":0.0}

Allowed decision values (use ONLY these):
- AUTO_APPROVED
- AUTO_REJECTED
- MANUAL_REVIEW

Opportunity Data:
- Win Probability: ${winProb}
- Deal Size: ${dealSize}
- Pipeline Status: ${opportunity.pipeline_status}
- Lead Source: ${opportunity.lead_source}
- Sales POC Available: ${opportunity.sales_poc}
- Technical POC Available: ${opportunity.technical_poc}
- Next Steps: ${opportunity.next_steps || "Not provided"}

Decision Guidelines:
- High probability and well-qualified opportunities may be approved.
- Low probability or lost opportunities should be rejected.
- Unclear, incomplete, or moderate-risk opportunities should go for manual review.

FINAL INSTRUCTION (MANDATORY):
- Return ONLY raw JSON
- Do NOT include any text before or after JSON
- Do NOT explain the decision
- Do NOT use sentences
- If you cannot decide, return MANUAL_REVIEW

Return exactly one JSON object.

Example response:
{"decision":"AUTO_APPROVED","reason":"High win probability and qualified opportunity","confidence":0.92}`;
  }

  ruleBasedEvaluation(opportunity) {
    const winProb = opportunity.win_probability;
    const dealSize = parseFloat(opportunity.deal_size);
    const hasPOCs = opportunity.sales_poc && opportunity.technical_poc;
    const hasNextSteps = opportunity.next_steps && opportunity.next_steps.trim() !== '';
    const isQualified = opportunity.pipeline_status === 'Qualified';
    const isLost = opportunity.pipeline_status === 'Lost';
    const isReferral = opportunity.lead_source === 'Referral';
    const isColdCall = opportunity.lead_source === 'Cold Call';

    // Auto Reject conditions
    if (isLost || winProb < 0.3) {
      return {
        decision: 'AUTO_REJECTED',
        reason: isLost 
          ? 'Opportunity marked as lost in pipeline'
          : `Low win probability (${(winProb * 100).toFixed(0)}%) - below threshold`,
        confidence: 0.85,
      };
    }

    // Auto Approve conditions
    if (winProb > 0.7 && isQualified && hasPOCs && hasNextSteps) {
      return {
        decision: 'AUTO_APPROVED',
        reason: `High win probability (${(winProb * 100).toFixed(0)}%) with qualified status, all POCs available, and clear next steps`,
        confidence: 0.90,
      };
    }

    if (dealSize > 100000 && winProb > 0.6 && hasPOCs) {
      return {
        decision: 'AUTO_APPROVED',
        reason: `Large deal ($${dealSize.toLocaleString()}) with good probability (${(winProb * 100).toFixed(0)}%) and stakeholder engagement`,
        confidence: 0.80,
      };
    }

    if (isReferral && winProb > 0.5 && hasPOCs) {
      return {
        decision: 'AUTO_APPROVED',
        reason: `Referral lead with moderate probability (${(winProb * 100).toFixed(0)}%) and good stakeholder engagement`,
        confidence: 0.75,
      };
    }

    // Auto Reject for cold calls with low probability
    if (isColdCall && winProb < 0.4) {
      return {
        decision: 'AUTO_REJECTED',
        reason: `Cold call lead with low probability (${(winProb * 100).toFixed(0)}%) - high risk opportunity`,
        confidence: 0.80,
      };
    }

    // Manual Review conditions
    let reasons = [];
    if (!hasPOCs) reasons.push('missing POCs');
    if (!hasNextSteps) reasons.push('unclear next steps');
    if (!isQualified && winProb >= 0.3 && winProb <= 0.7) reasons.push('not yet qualified');
    
    return {
      decision: 'MANUAL_REVIEW',
      reason: reasons.length > 0 
        ? `Requires review: ${reasons.join(', ')}`
        : 'Moderate risk opportunity requires manual review',
      confidence: 0.50,
    };
  }

  parseAIResponse(response) {
    try {
      logger.info('Parsing AI response', {
        rawResponse: response,
      });

      // Remove markdown code blocks if present
      let cleanResponse = response;
      if (response.includes('```json')) {
        cleanResponse = response.replace(/```json\s*([\s\S]*?)\s*```/, '$1');
      } else if (response.includes('```')) {
        cleanResponse = response.replace(/```\s*([\s\S]*?)\s*```/, '$1');
      }

      // Handle encoding issues and clean up response
      cleanResponse = cleanResponse
        // Remove common encoding artifacts
        .replace(/\u00([0-9a-f])/g, '')  // Remove UTF-8 BOM
        .replace(/\uFFFD/g, '')      // Remove replacement character
        .replace(/\uFFFE/g, '')      // Remove UTF-16 BOM
        .replace(/\u200B/g, '')      // Remove UTF-16 BOM
        .trim();

      // Extract JSON from cleaned response - handle malformed responses
      let jsonMatch = cleanResponse.match(/\{[\s\S]*?\}/);
      
      // Fallback: extract decision from plain text if no JSON found
      if (!jsonMatch) {
        const text = cleanResponse.toUpperCase();
        let decision = null;
        
        if (text.includes('AUTO_APPROVED') || text.includes('APPROVED')) decision = 'AUTO_APPROVED';
        if (text.includes('AUTO_REJECTED') || text.includes('REJECT')) decision = 'AUTO_REJECTED';
        if (text.includes('MANUAL_REVIEW') || text.includes('MANUAL')) decision = 'MANUAL_REVIEW';
        
        const confidenceMatch = cleanResponse.match(/0\.\d+/);
        
        if (decision) {
          return {
            decision,
            reason: 'Extracted from AI natural language response',
            confidence: confidenceMatch ? parseFloat(confidenceMatch[0]) : 0.7
          };
        }
        throw new Error('No JSON found in AI response');
      }

      let jsonString = jsonMatch[0];
      
      // Fix common JSON syntax errors from AI
      // Fix unquoted values like confidence:0.0-1.0 or decision:AUTO_APPROVED
      jsonString = jsonString.replace(/:(\s*)([a-zA-Z0-9_.\-]+)(\s*)([,}])/g, ':"$2"$3$4');
      
      // Remove extra closing braces at the end
      while (jsonString.match(/\}\s*\}$/)) {
        jsonString = jsonString.replace(/\}\s*\}$/, '}');
      }
      
      // Fix trailing commas before closing brace
      jsonString = jsonString.replace(/,\s*\}/g, '}');
      
      // Fix missing quotes around property names (common AI error)
      jsonString = jsonString.replace(/(\{|,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');
      
      console.log('Cleaned JSON string:', jsonString);

      const parsed = JSON.parse(jsonString);
      
      logger.info('AI JSON parsed successfully', {
        parsedDecision: parsed.decision,
        parsedReason: parsed.reason,
        parsedConfidence: parsed.confidence,
      });
      
      // Clean up decision value (remove extra spaces and fix common typos)
      let decision = parsed.decision ? parsed.decision.replace(/\s+/g, '').trim().toUpperCase() : '';
      
      // Fix common AI typos and encoding issues
      if (decision === 'AUTO_APPPROVED') decision = 'AUTO_APPROVED';
      if (decision === 'AUTO_APPRROVED') decision = 'AUTO_APPROVED';
      if (decision === 'AUTO_REJECT') decision = 'AUTO_REJECTED';
      if (decision === 'AUTO_REJECTIONS') decision = 'AUTO_REJECTED';
      if (decision === 'AUTO_REJCTED') decision = 'AUTO_REJECTED';
      if (decision === 'NAO') decision = 'AUTO_APPROVED';  // Fix encoding issue
      if (decision === 'NO') decision = 'AUTO_REJECTED';  // Fix encoding issue
      if (decision === 'AUTO_REVIEW') decision = 'MANUAL_REVIEW';  // Fix AI variation
      if (decision === 'Manual_REVIEW') decision = 'MANUAL_REVIEW';  // Fix AI typo
      if (decision === 'MANUAL_REVIEW' || decision === '_MANUAL_REVIEW' || decision.includes('MANUAL')) decision = 'MANUAL_REVIEW';
      if (decision === 'AUTO_APPROVED' || decision === '_AUTO_APPROVED' || decision.includes('APPROVED')) decision = 'AUTO_APPROVED';
      if (decision.includes('REJECT')) decision = 'AUTO_REJECTED';
      
      // Validate required fields
      if (!decision || !parsed.reason) {
        throw new Error('Invalid AI response structure');
      }

      // Handle missing confidence
      let confidence = parsed.confidence;
      if (confidence === undefined || confidence === null || confidence === '') {
        confidence = 0.5;
      } else if (typeof confidence === 'string') {
        // Handle string formats like "0.0-1.0" or "0.8"
        if (confidence.includes('-')) {
          // Extract average of range (e.g., "0.0-1.0" -> 0.5)
          const parts = confidence.split('-').map(p => parseFloat(p.trim()));
          confidence = (parts[0] + parts[1]) / 2;
        } else {
          confidence = parseFloat(confidence);
        }
      }
      
      // Handle NaN
      if (isNaN(confidence)) {
        confidence = 0.5;
      }

      // Validate decision values
      const validDecisions = ['AUTO_APPROVED', 'AUTO_REJECTED', 'MANUAL_REVIEW'];
      if (!validDecisions.includes(decision)) {
        throw new Error('Invalid decision value: ' + decision);
      }

      // Validate and clamp confidence range
      if (confidence < 0 || confidence > 1 || isNaN(confidence)) {
        confidence = 0.5;
      }

      return {
        decision: decision,
        reason: parsed.reason.trim(),
        confidence: confidence,
      };
    } catch (error) {
      logger.error('Failed to parse AI response', { error: error.message, response });
      
      // Return fallback response
      return {
        decision: 'MANUAL_REVIEW',
        reason: 'AI response parsing failed - requires manual review',
        confidence: 0.0,
      };
    }
  }
}

module.exports = new AIService();
