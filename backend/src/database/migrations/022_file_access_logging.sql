-- File Access Logging Table
-- Tracks all file access for security and audit purposes

CREATE TABLE IF NOT EXISTS file_access_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  action VARCHAR(20) NOT NULL, -- 'download', 'view', 'delete'
  success BOOLEAN DEFAULT TRUE,
  reason VARCHAR(255),
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_file_access_logs_user_id ON file_access_logs(user_id);
CREATE INDEX idx_file_access_logs_created_at ON file_access_logs(created_at);
CREATE INDEX idx_file_access_logs_action ON file_access_logs(action);
CREATE INDEX idx_file_access_logs_success ON file_access_logs(success);
CREATE INDEX idx_file_access_logs_file_path ON file_access_logs(file_path);

-- File Encryption Keys Table
-- Stores encryption keys for file encryption at rest
CREATE TABLE IF NOT EXISTS file_encryption_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_id UUID NOT NULL,
  encryption_key_hash VARCHAR(255) NOT NULL,
  algorithm VARCHAR(50) NOT NULL, -- 'AES-256-GCM', etc.
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  rotated_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_file_encryption_keys_file_id ON file_encryption_keys(file_id);
CREATE INDEX idx_file_encryption_keys_created_at ON file_encryption_keys(created_at);

-- File Metadata Table
-- Stores metadata about uploaded files
CREATE TABLE IF NOT EXISTS file_metadata (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_path TEXT NOT NULL UNIQUE,
  file_hash VARCHAR(255) NOT NULL UNIQUE,
  file_size BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  original_filename TEXT NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_accessed_at TIMESTAMP,
  access_count INTEGER DEFAULT 0,
  is_encrypted BOOLEAN DEFAULT FALSE,
  encryption_key_id UUID REFERENCES file_encryption_keys(id)
);

-- Indexes for performance
CREATE INDEX idx_file_metadata_file_hash ON file_metadata(file_hash);
CREATE INDEX idx_file_metadata_uploaded_by ON file_metadata(uploaded_by);
CREATE INDEX idx_file_metadata_uploaded_at ON file_metadata(uploaded_at);
CREATE INDEX idx_file_metadata_mime_type ON file_metadata(mime_type);

-- Function to clean up old access logs
CREATE OR REPLACE FUNCTION cleanup_old_file_access_logs(max_age_days INT DEFAULT 90)
RETURNS void AS $
BEGIN
  DELETE FROM file_access_logs
  WHERE created_at < NOW() - (max_age_days || ' days')::INTERVAL;
END;
$ LANGUAGE plpgsql;

-- Function to update file access count
CREATE OR REPLACE FUNCTION update_file_access_count()
RETURNS TRIGGER AS $
BEGIN
  UPDATE file_metadata
  SET last_accessed_at = CURRENT_TIMESTAMP,
      access_count = access_count + 1
  WHERE file_path = NEW.file_path;
  RETURN NEW;
END;
$ LANGUAGE plpgsql;

-- Trigger to update file access count when file is accessed
DROP TRIGGER IF EXISTS trigger_update_file_access_count ON file_access_logs;
CREATE TRIGGER trigger_update_file_access_count
  AFTER INSERT ON file_access_logs
  FOR EACH ROW
  WHEN (NEW.success = TRUE AND NEW.action = 'download')
  EXECUTE FUNCTION update_file_access_count();

-- Comments for documentation
COMMENT ON TABLE file_access_logs IS 'Audit log for all file access attempts';
COMMENT ON TABLE file_encryption_keys IS 'Encryption keys for file encryption at rest';
COMMENT ON TABLE file_metadata IS 'Metadata about uploaded files for tracking and deduplication';
COMMENT ON COLUMN file_access_logs.action IS 'Type of file access: download, view, or delete';
COMMENT ON COLUMN file_access_logs.success IS 'Whether the file access was successful';
COMMENT ON COLUMN file_metadata.file_hash IS 'SHA-256 hash of file content for deduplication';
COMMENT ON COLUMN file_metadata.is_encrypted IS 'Whether file is encrypted at rest';
