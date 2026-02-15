-- Sessions Table
-- Stores user sessions with IP and device fingerprinting
-- Enables session validation and suspicious activity detection

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT NOT NULL,
  device_fingerprint VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  revoked_at TIMESTAMP,
  revoke_reason VARCHAR(255)
);

-- Indexes for performance
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_created_at ON sessions(created_at);
CREATE INDEX idx_sessions_last_activity_at ON sessions(last_activity_at);
CREATE INDEX idx_sessions_revoked_at ON sessions(revoked_at);
CREATE INDEX idx_sessions_device_fingerprint ON sessions(device_fingerprint);

-- Suspicious Activity Log Table
-- Tracks suspicious login attempts and activities
CREATE TABLE IF NOT EXISTS suspicious_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(50) NOT NULL,
  ip_address VARCHAR(45),
  device_fingerprint VARCHAR(255),
  description TEXT,
  severity VARCHAR(20) DEFAULT 'medium',
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_suspicious_activities_user_id ON suspicious_activities(user_id);
CREATE INDEX idx_suspicious_activities_created_at ON suspicious_activities(created_at);
CREATE INDEX idx_suspicious_activities_severity ON suspicious_activities(severity);
CREATE INDEX idx_suspicious_activities_resolved ON suspicious_activities(resolved);

-- Function to clean up old sessions (run periodically)
CREATE OR REPLACE FUNCTION cleanup_old_sessions(max_age_hours INT DEFAULT 720)
RETURNS void AS $
BEGIN
  DELETE FROM sessions
  WHERE last_activity_at < NOW() - (max_age_hours || ' hours')::INTERVAL;
END;
$ LANGUAGE plpgsql;

-- Function to clean up old suspicious activities (run periodically)
CREATE OR REPLACE FUNCTION cleanup_old_suspicious_activities(max_age_days INT DEFAULT 90)
RETURNS void AS $
BEGIN
  DELETE FROM suspicious_activities
  WHERE created_at < NOW() - (max_age_days || ' days')::INTERVAL
    AND resolved = TRUE;
END;
$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON TABLE sessions IS 'Stores user sessions with IP and device fingerprinting for security validation';
COMMENT ON TABLE suspicious_activities IS 'Tracks suspicious login attempts and activities for security monitoring';
COMMENT ON COLUMN sessions.device_fingerprint IS 'SHA-256 hash of device characteristics (User-Agent, Accept-Language, etc.)';
COMMENT ON COLUMN sessions.revoked_at IS 'Timestamp when session was revoked (NULL if active)';
COMMENT ON COLUMN suspicious_activities.severity IS 'Severity level: low, medium, high, critical';
COMMENT ON COLUMN suspicious_activities.resolved IS 'Whether the suspicious activity has been investigated and resolved';
