# Winsup CRM - Sales Opportunity Management System

A production-ready CRM application with AI-powered opportunity approval using Ollama.

## 🚀 Features

- **Opportunity Management**: Create, view, and update sales opportunities
- **AI-Powered Approval**: Automatic approval/rejection using Ollama AI
- **Manual Override**: Managers can override AI decisions with reasons
- **Admin Dashboard**: Comprehensive analytics and insights
- **Audit System**: Complete audit trail of all changes
- **Real-time Updates**: Live status updates and confidence scores

## 📋 System Requirements

- Node.js 16+
- PostgreSQL 12+
- Ollama AI service running locally
- React 18+

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ - Forms         │    │ - REST API      │    │ - Opportunities │
│ - Dashboards    │    │ - AI Service    │    │ - Audit Logs    │
│ - Real-time UI  │    │ - Validation    │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   AI Service    │
                       │   (Ollama)      │
                       │                 │
                       │ - Llama2 Model  │
                       │ - Approval Logic│
                       └─────────────────┘
```

## 📦 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd winsup-crm
```

### 2. Database Setup
```bash
# Create PostgreSQL database
createdb winsup_crm

# Run schema
psql -d winsup_crm -f database/schema.sql
```

### 3. Backend Setup
```bash
cd backend
npm install

# Copy environment file
cp .env.example .env

# Update .env with your database credentials
# and Ollama configuration

# Start backend server
npm run dev
```

### 4. Frontend Setup
```bash
cd frontend
npm install

# Start frontend development server
npm start
```

### 5. Ollama Setup
```bash
# Install Ollama (if not already installed)
# https://ollama.ai/

# Pull the required model
ollama pull llama2

# Start Ollama service
ollama serve
```

## 🔧 Configuration

### Backend Environment Variables (.env)
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=winsup_crm
DB_USER=postgres
DB_PASSWORD=password

# Server Configuration
PORT=3001
NODE_ENV=development

# AI Service Configuration (Ollama)
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama2

# Logging
LOG_LEVEL=info
```

### Frontend Environment Variables
```env
REACT_APP_API_URL=http://localhost:3001/api
```

## 📊 Database Schema

### Opportunities Table
```sql
CREATE TABLE opportunities (
    id SERIAL PRIMARY KEY,
    opportunity_name VARCHAR(255) NOT NULL,
    win_probability NUMERIC(3, 2) NOT NULL CHECK (win_probability >= 0 AND win_probability <= 1),
    pipeline_status pipeline_status_enum NOT NULL,
    lead_source lead_source_enum NOT NULL,
    deal_size NUMERIC(18, 2) NOT NULL,
    triaged BOOLEAN DEFAULT FALSE,
    sales_poc BOOLEAN DEFAULT FALSE,
    technical_poc BOOLEAN DEFAULT FALSE,
    next_steps TEXT,
    approval_status approval_status_enum DEFAULT 'MANUAL_REVIEW',
    ai_reason TEXT,
    ai_confidence NUMERIC(3, 2),
    approved_by VARCHAR(50),
    ai_checked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Audit Logs Table
```sql
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    opportunity_id INTEGER NOT NULL REFERENCES opportunities(id),
    action VARCHAR(255) NOT NULL,
    old_value JSONB,
    new_value JSONB,
    changed_by VARCHAR(255),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## 🚀 API Endpoints

### Opportunities
- `POST /api/opportunity` - Create new opportunity
- `GET /api/opportunity` - Get all opportunities (with filters)
- `GET /api/opportunity/:id` - Get specific opportunity
- `PUT /api/opportunity/:id` - Update opportunity
- `PUT /api/opportunity/:id/override` - Override approval status

### Audit Logs
- `GET /api/opportunity/audit` - Get all audit logs
- `GET /api/opportunity/audit?opportunityId=:id` - Get logs for specific opportunity

### Health Check
- `GET /health` - Server health status

## 🤖 AI Integration

The AI service evaluates opportunities based on:

1. **Win Probability**: High (>70%) → Auto Approve, Low (<30%) → Auto Reject
2. **Pipeline Status**: Qualified with good indicators → Auto Approve
3. **POC Availability**: Missing POCs → Manual Review
4. **Deal Size**: Large deals (>$100k) with good indicators → Auto Approve
5. **Next Steps**: Clear next steps → Higher confidence

### AI Response Format
```json
{
  "decision": "AUTO_APPROVED|AUTO_REJECTED|MANUAL_REVIEW",
  "reason": "Brief explanation of the decision",
  "confidence": 0.85
}
```

## 📝 Example API Usage

### Create Opportunity
```bash
curl -X POST http://localhost:3001/api/opportunity \
  -H "Content-Type: application/json" \
  -d '{
    "opportunity_name": "Enterprise Software Deal",
    "win_probability": 0.75,
    "pipeline_status": "Qualified",
    "lead_source": "Referral",
    "deal_size": 150000,
    "triaged": true,
    "sales_poc": true,
    "technical_poc": true,
    "next_steps": "Schedule technical demo with CTO"
  }'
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

### Override Approval
```bash
curl -X PUT http://localhost:3001/api/opportunity/1/override \
  -H "Content-Type: application/json" \
  -d '{
    "approval_status": "AUTO_REJECTED",
    "reason": "Budget constraints identified in latest discussion"
  }'
```

## 🎯 Frontend Features

### Pages
1. **Opportunity List**: View all opportunities with filters and statistics
2. **Opportunity Form**: Create new opportunities with real-time AI evaluation
3. **Opportunity Detail**: View detailed information and override decisions
4. **Admin Dashboard**: Analytics, charts, and system overview
5. **Audit Logs**: Complete audit trail with search and filtering

### Key Components
- **AI Confidence Display**: Visual confidence indicators
- **Approval Status Badges**: Color-coded status indicators
- **Manual Override Modal**: Easy override interface with reason input
- **Real-time Updates**: Live status changes without page refresh
- **Responsive Design**: Mobile-friendly interface

## 🔒 Security Features

- Input validation and sanitization
- SQL injection prevention with Sequelize ORM
- Rate limiting on API endpoints
- CORS configuration
- Helmet.js for security headers
- Comprehensive error handling

## 📊 Monitoring & Logging

- Winston logging with multiple levels
- Request/response logging
- Error tracking and reporting
- Performance monitoring
- Database query logging (development)

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy build/ directory to your web server
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API examples

## 🔮 Future Enhancements

- User authentication and authorization
- Advanced AI model fine-tuning
- Real-time notifications
- Integration with external CRM systems
- Advanced reporting and analytics
- Mobile application
- API rate limiting per user
- Multi-tenant support
# AI-Auto-Aprroved-Rejected
