-- Create audit_logs table for tracking administrative actions
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES users(id),
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on admin_id for faster queries
CREATE INDEX idx_audit_logs_admin_id ON audit_logs(admin_id);

-- Create index on created_at for time-based queries
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Create index on action for filtering by action type
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- Create index on entity_type and entity_id for entity-specific queries
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
