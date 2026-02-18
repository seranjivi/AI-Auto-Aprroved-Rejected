# API Examples - Winsup CRM

This document provides comprehensive examples of API requests and responses for the Winsup CRM system.

## Base URL
```
http://localhost:3001/api
```

## Content-Type
All requests should use:
```
Content-Type: application/json
```

---

## 1. Create Opportunity

### Request
```bash
POST /api/opportunity
```

### Body
```json
{
  "opportunity_name": "Enterprise Software Deal",
  "win_probability": 0.75,
  "pipeline_status": "Qualified",
  "lead_source": "Referral",
  "deal_size": 150000,
  "triaged": true,
  "sales_poc": true,
  "technical_poc": true,
  "next_steps": "Schedule technical demo with CTO"
}
```

### Response
```json
{
  "success": true,
  "message": "Opportunity created successfully",
  "data": {
    "id": 1,
    "opportunity_name": "Enterprise Software Deal",
    "win_probability": "0.75",
    "pipeline_status": "Qualified",
    "lead_source": "Referral",
    "deal_size": "150000.00",
    "triaged": true,
    "sales_poc": true,
    "technical_poc": true,
    "next_steps": "Schedule technical demo with CTO",
    "approval_status": "AUTO_APPROVED",
    "ai_reason": "High win probability with qualified status and all POCs available",
    "ai_confidence": "0.85",
    "approved_by": "AI",
    "ai_checked_at": "2024-01-15T10:30:00.000Z",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## 2. Get All Opportunities

### Request
```bash
GET /api/opportunity
```

### With Filters
```bash
GET /api/opportunity?pipeline_status=Qualified&approval_status=AUTO_APPROVED
```

### Response
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "opportunity_name": "Enterprise Software Deal",
      "win_probability": "0.75",
      "pipeline_status": "Qualified",
      "lead_source": "Referral",
      "deal_size": "150000.00",
      "triaged": true,
      "sales_poc": true,
      "technical_poc": true,
      "next_steps": "Schedule technical demo with CTO",
      "approval_status": "AUTO_APPROVED",
      "ai_reason": "High win probability with qualified status and all POCs available",
      "ai_confidence": "0.85",
      "approved_by": "AI",
      "ai_checked_at": "2024-01-15T10:30:00.000Z",
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z",
      "auditLogs": []
    }
  ],
  "count": 1
}
```

---

## 3. Get Specific Opportunity

### Request
```bash
GET /api/opportunity/1
```

### Response
```json
{
  "success": true,
  "data": {
    "id": 1,
    "opportunity_name": "Enterprise Software Deal",
    "win_probability": "0.75",
    "pipeline_status": "Qualified",
    "lead_source": "Referral",
    "deal_size": "150000.00",
    "triaged": true,
    "sales_poc": true,
    "technical_poc": true,
    "next_steps": "Schedule technical demo with CTO",
    "approval_status": "AUTO_APPROVED",
    "ai_reason": "High win probability with qualified status and all POCs available",
    "ai_confidence": "0.85",
    "approved_by": "AI",
    "ai_checked_at": "2024-01-15T10:30:00.000Z",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z",
    "auditLogs": [
      {
        "id": 1,
        "opportunity_id": 1,
        "action": "CREATE",
        "old_value": null,
        "new_value": {
          "opportunity_name": "Enterprise Software Deal",
          "win_probability": 0.75,
          "pipeline_status": "Qualified",
          "lead_source": "Referral",
          "deal_size": 150000,
          "triaged": true,
          "sales_poc": true,
          "technical_poc": true,
          "next_steps": "Schedule technical demo with CTO"
        },
        "changed_by": "anonymous",
        "changed_at": "2024-01-15T10:30:00.000Z"
      },
      {
        "id": 2,
        "opportunity_id": 1,
        "action": "AI_EVALUATION",
        "old_value": null,
        "new_value": {
          "approval_status": "AUTO_APPROVED",
          "ai_reason": "High win probability with qualified status and all POCs available",
          "ai_confidence": 0.85,
          "approved_by": "AI"
        },
        "changed_by": "AI",
        "changed_at": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
}
```

---

## 4. Update Opportunity

### Request
```bash
PUT /api/opportunity/1
```

### Body
```json
{
  "win_probability": 0.85,
  "next_steps": "Technical demo completed - awaiting budget approval"
}
```

### Response
```json
{
  "success": true,
  "message": "Opportunity updated successfully",
  "data": {
    "id": 1,
    "opportunity_name": "Enterprise Software Deal",
    "win_probability": "0.85",
    "pipeline_status": "Qualified",
    "lead_source": "Referral",
    "deal_size": "150000.00",
    "triaged": true,
    "sales_poc": true,
    "technical_poc": true,
    "next_steps": "Technical demo completed - awaiting budget approval",
    "approval_status": "AUTO_APPROVED",
    "ai_reason": "Updated win probability increases confidence in approval",
    "ai_confidence": "0.90",
    "approved_by": "AI",
    "ai_checked_at": "2024-01-15T11:00:00.000Z",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

---

## 5. Override Approval Status

### Request
```bash
PUT /api/opportunity/1/override
```

### Body
```json
{
  "approval_status": "AUTO_REJECTED",
  "reason": "Budget constraints identified in latest discussion with client"
}
```

### Response
```json
{
  "success": true,
  "message": "Approval overridden successfully",
  "data": {
    "id": 1,
    "opportunity_name": "Enterprise Software Deal",
    "win_probability": "0.85",
    "pipeline_status": "Qualified",
    "lead_source": "Referral",
    "deal_size": "150000.00",
    "triaged": true,
    "sales_poc": true,
    "technical_poc": true,
    "next_steps": "Technical demo completed - awaiting budget approval",
    "approval_status": "AUTO_REJECTED",
    "ai_reason": "Budget constraints identified in latest discussion with client",
    "ai_confidence": "0.90",
    "approved_by": "manager",
    "ai_checked_at": "2024-01-15T11:00:00.000Z",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T11:15:00.000Z"
  }
}
```

---

## 6. Get Audit Logs

### Request
```bash
GET /api/opportunity/audit
```

### With Opportunity Filter
```bash
GET /api/opportunity/audit?opportunityId=1
```

### Response
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "opportunity_id": 1,
      "action": "CREATE",
      "old_value": null,
      "new_value": {
        "opportunity_name": "Enterprise Software Deal",
        "win_probability": 0.75,
        "pipeline_status": "Qualified",
        "lead_source": "Referral",
        "deal_size": 150000,
        "triaged": true,
        "sales_poc": true,
        "technical_poc": true,
        "next_steps": "Schedule technical demo with CTO"
      },
      "changed_by": "anonymous",
      "changed_at": "2024-01-15T10:30:00.000Z",
      "opportunity": {
        "id": 1,
        "opportunity_name": "Enterprise Software Deal"
      }
    },
    {
      "id": 2,
      "opportunity_id": 1,
      "action": "AI_EVALUATION",
      "old_value": null,
      "new_value": {
        "approval_status": "AUTO_APPROVED",
        "ai_reason": "High win probability with qualified status and all POCs available",
        "ai_confidence": 0.85,
        "approved_by": "AI"
      },
      "changed_by": "AI",
      "changed_at": "2024-01-15T10:30:00.000Z",
      "opportunity": {
        "id": 1,
        "opportunity_name": "Enterprise Software Deal"
      }
    },
    {
      "id": 3,
      "opportunity_id": 1,
      "action": "UPDATE",
      "old_value": {
        "win_probability": 0.75,
        "next_steps": "Schedule technical demo with CTO"
      },
      "new_value": {
        "win_probability": 0.85,
        "next_steps": "Technical demo completed - awaiting budget approval"
      },
      "changed_by": "manager",
      "changed_at": "2024-01-15T11:00:00.000Z",
      "opportunity": {
        "id": 1,
        "opportunity_name": "Enterprise Software Deal"
      }
    },
    {
      "id": 4,
      "opportunity_id": 1,
      "action": "AI_REEVALUATION",
      "old_value": null,
      "new_value": {
        "approval_status": "AUTO_APPROVED",
        "ai_reason": "Updated win probability increases confidence in approval",
        "ai_confidence": 0.90,
        "approved_by": "AI"
      },
      "changed_by": "AI",
      "changed_at": "2024-01-15T11:00:00.000Z",
      "opportunity": {
        "id": 1,
        "opportunity_name": "Enterprise Software Deal"
      }
    },
    {
      "id": 5,
      "opportunity_id": 1,
      "action": "MANUAL_OVERRIDE",
      "old_value": {
        "approval_status": "AUTO_APPROVED",
        "approved_by": "AI"
      },
      "new_value": {
        "approval_status": "AUTO_REJECTED",
        "approved_by": "manager"
      },
      "changed_by": "manager",
      "changed_at": "2024-01-15T11:15:00.000Z",
      "opportunity": {
        "id": 1,
        "opportunity_name": "Enterprise Software Deal"
      }
    }
  ],
  "count": 5
}
```

---

## 7. Health Check

### Request
```bash
GET /health
```

### Response
```json
{
  "success": true,
  "message": "Winsup CRM API is running",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "environment": "development"
}
```

---

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    "opportunity_name is required",
    "win_probability must be between 0 and 1"
  ]
}
```

### Not Found Error (404)
```json
{
  "success": false,
  "message": "Opportunity not found"
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Database connection failed"
}
```

### Rate Limit Error (429)
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## AI Evaluation Examples

### Example 1: High Confidence Auto Approval
**Input:**
- Win Probability: 0.85
- Pipeline Status: Qualified
- Deal Size: $200,000
- All POCs: Available

**AI Response:**
```json
{
  "decision": "AUTO_APPROVED",
  "reason": "High win probability (85%) with qualified status and large deal size. All POCs are available, indicating strong stakeholder engagement.",
  "confidence": 0.92
}
```

### Example 2: Manual Review Required
**Input:**
- Win Probability: 0.45
- Pipeline Status: Prospect
- Deal Size: $50,000
- Technical POC: Missing

**AI Response:**
```json
{
  "decision": "MANUAL_REVIEW",
  "reason": "Moderate win probability but still in prospect stage. Missing technical POC creates uncertainty about implementation capability.",
  "confidence": 0.65
}
```

### Example 3: Auto Rejection
**Input:**
- Win Probability: 0.20
- Pipeline Status: Lost
- Deal Size: $25,000
- Next Steps: Not specified

**AI Response:**
```json
{
  "decision": "AUTO_REJECTED",
  "reason": "Very low win probability (20%) and opportunity marked as lost. Unclear next steps indicate lack of engagement.",
  "confidence": 0.88
}
```

---

## cURL Examples

### Create Opportunity with cURL
```bash
curl -X POST http://localhost:3001/api/opportunity \
  -H "Content-Type: application/json" \
  -d '{
    "opportunity_name": "SMB Marketing Campaign",
    "win_probability": 0.40,
    "pipeline_status": "Prospect",
    "lead_source": "Marketing",
    "deal_size": 25000,
    "triaged": false,
    "sales_poc": false,
    "technical_poc": false,
    "next_steps": "Initial discovery call needed"
  }'
```

### Override Approval with cURL
```bash
curl -X PUT http://localhost:3001/api/opportunity/1/override \
  -H "Content-Type: application/json" \
  -d '{
    "approval_status": "AUTO_APPROVED",
    "reason": "Client has confirmed budget and timeline"
  }'
```

### Get Opportunities with Filters
```bash
curl "http://localhost:3001/api/opportunity?pipeline_status=Qualified&approval_status=MANUAL_REVIEW"
```

---

## JavaScript/Fetch Examples

### Create Opportunity
```javascript
const createOpportunity = async (opportunityData) => {
  try {
    const response = await fetch('http://localhost:3001/api/opportunity', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(opportunityData),
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Opportunity created:', result.data);
      return result.data;
    } else {
      console.error('Error:', result.message);
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Network error:', error);
    throw error;
  }
};

// Usage
const newOpportunity = {
  opportunity_name: "Partner Integration Deal",
  win_probability: 0.90,
  pipeline_status: "Qualified",
  lead_source: "Partner",
  deal_size: 300000,
  triaged: true,
  sales_poc: true,
  technical_poc: true,
  next_steps: "Final contract negotiation"
};

createOpportunity(newOpportunity);
```

### Override Approval
```javascript
const overrideApproval = async (opportunityId, approvalStatus, reason) => {
  try {
    const response = await fetch(`http://localhost:3001/api/opportunity/${opportunityId}/override`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        approval_status: approvalStatus,
        reason: reason,
      }),
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Approval overridden:', result.data);
      return result.data;
    } else {
      console.error('Error:', result.message);
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Network error:', error);
    throw error;
  }
};

// Usage
overrideApproval(1, 'AUTO_APPROVED', 'Client confirmed budget availability');
```
