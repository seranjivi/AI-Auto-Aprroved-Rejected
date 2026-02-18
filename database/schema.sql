-- Winsup CRM Database Schema
-- PostgreSQL Schema

CREATE TYPE pipeline_status_enum AS ENUM ('Prospect', 'Qualified', 'Won', 'Lost');
CREATE TYPE lead_source_enum AS ENUM ('Referral', 'Cold Call', 'Marketing', 'Partner');
CREATE TYPE approval_status_enum AS ENUM ('AUTO_APPROVED', 'AUTO_REJECTED', 'MANUAL_REVIEW');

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
    approved_by VARCHAR(50), -- 'AI', 'Manager', or NULL
    ai_checked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    action VARCHAR(255) NOT NULL,
    old_value JSONB,
    new_value JSONB,
    changed_by VARCHAR(255),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_opportunities_pipeline_status ON opportunities (pipeline_status);
CREATE INDEX idx_opportunities_approval_status ON opportunities (approval_status);
CREATE INDEX idx_opportunities_created_at ON opportunities (created_at);
CREATE INDEX idx_audit_logs_opportunity_id ON audit_logs (opportunity_id);
CREATE INDEX idx_audit_logs_changed_at ON audit_logs (changed_at);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_opportunities_updated_at 
    BEFORE UPDATE ON opportunities 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample Data (Optional)
INSERT INTO opportunities (
    opportunity_name, win_probability, pipeline_status, lead_source, deal_size,
    triaged, sales_poc, technical_poc, next_steps
) VALUES
('Enterprise Software Deal', 0.75, 'Qualified', 'Referral', 150000.00, true, true, true, 'Schedule technical demo with CTO'),
('SMB Marketing Campaign', 0.40, 'Prospect', 'Marketing', 25000.00, false, false, false, 'Initial discovery call needed'),
('Partner Integration', 0.90, 'Qualified', 'Partner', 300000.00, true, true, true, 'Final contract negotiation');
