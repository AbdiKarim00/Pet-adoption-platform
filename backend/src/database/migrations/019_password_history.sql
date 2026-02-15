-- Migration: Add password history tracking
-- Purpose: Track password history to prevent reuse of recent passwords
-- Security: Implements password history policy (OWASP recommendation)

CREATE TABLE IF NOT EXISTS password_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes for performance
  CONSTRAINT fk_password_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index for efficient lookups by user
CREATE INDEX IF NOT EXISTS idx_password_history_user_id ON password_history(user_id);

-- Index for efficient sorting by date
CREATE INDEX IF NOT EXISTS idx_password_history_created_at ON password_history(user_id, created_at DESC);

-- Add comment
COMMENT ON TABLE password_history IS 'Stores password history to prevent password reuse';
COMMENT ON COLUMN password_history.user_id IS 'Reference to the user';
COMMENT ON COLUMN password_history.password_hash IS 'Bcrypt hash of the password';
COMMENT ON COLUMN password_history.created_at IS 'When the password was set';
