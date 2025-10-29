-- Migration: 002_create_file_storage_table.sql
-- Description: Create file storage table for managing uploaded resume files
-- Database: LTIdb
-- Created: 2024-12-19

-- Create file_storage table for managing uploaded files
CREATE TABLE file_storage (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    
    -- File Information
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL, -- Unique filename for storage
    file_path VARCHAR(500) NOT NULL, -- Full path to file
    file_size INTEGER NOT NULL, -- Size in bytes
    mime_type VARCHAR(100) NOT NULL, -- MIME type
    
    -- File Validation
    file_hash VARCHAR(64), -- SHA-256 hash for integrity check
    is_validated BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT valid_file_size CHECK (file_size > 0 AND file_size <= 3145728), -- 3MB limit
    CONSTRAINT valid_mime_type CHECK (mime_type IN ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))
);

-- Create indexes
CREATE INDEX idx_file_storage_candidate_id ON file_storage(candidate_id);
CREATE INDEX idx_file_storage_uploaded_at ON file_storage(uploaded_at);
CREATE UNIQUE INDEX idx_file_storage_stored_filename ON file_storage(stored_filename);

-- Create function to generate unique filename
CREATE OR REPLACE FUNCTION generate_unique_filename(original_name VARCHAR)
RETURNS VARCHAR AS $$
DECLARE
    file_extension VARCHAR(10);
    unique_name VARCHAR(255);
    counter INTEGER := 0;
BEGIN
    -- Extract file extension
    file_extension := LOWER(SUBSTRING(original_name FROM '\.([^.]*)$'));
    
    -- Generate unique filename with timestamp and random number
    unique_name := EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT || '_' || 
                   LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0') || 
                   '.' || file_extension;
    
    -- Ensure uniqueness
    WHILE EXISTS (SELECT 1 FROM file_storage WHERE stored_filename = unique_name) LOOP
        counter := counter + 1;
        unique_name := EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT || '_' || 
                       LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0') || 
                       '_' || counter::TEXT || '.' || file_extension;
    END LOOP;
    
    RETURN unique_name;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON TABLE file_storage TO LTIdbUser;
-- GRANT USAGE, SELECT ON SEQUENCE file_storage_id_seq TO LTIdbUser;
