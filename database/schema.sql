-- Database Schema: LTIdb - ATS (Applicant Tracking System)
-- Description: Complete database schema for candidate management system
-- Database: LTIdb
-- Created: 2024-12-19

-- =============================================
-- CANDIDATES TABLE
-- =============================================
-- Main table for storing candidate information
-- Extends the user concept for ATS functionality

CREATE TABLE IF NOT EXISTS candidates (
    id SERIAL PRIMARY KEY,
    
    -- Basic Information (Mandatory fields per requirements)
    name VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    
    -- Education Information (JSON array for multiple entries)
    -- Structure: [{"degree": "Bachelor's", "institution": "University Name", "year": "2020"}]
    education JSONB DEFAULT '[]'::jsonb,
    
    -- Work Experience (JSON array for multiple entries)
    -- Structure: [{"company": "Company Name", "position": "Job Title", "duration": "2 years"}]
    work_experience JSONB DEFAULT '[]'::jsonb,
    
    -- File Upload Information
    resume_file_path VARCHAR(500), -- Path to uploaded file
    resume_file_name VARCHAR(255), -- Original filename
    resume_file_size INTEGER, -- File size in bytes
    resume_file_type VARCHAR(50), -- MIME type
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT valid_file_size CHECK (resume_file_size IS NULL OR resume_file_size <= 3145728), -- 3MB limit
    CONSTRAINT valid_file_type CHECK (resume_file_type IS NULL OR resume_file_type IN ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))
);

-- =============================================
-- FILE STORAGE TABLE
-- =============================================
-- Separate table for managing uploaded files with better organization

CREATE TABLE IF NOT EXISTS file_storage (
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

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Candidates table indexes
CREATE INDEX IF NOT EXISTS idx_candidates_email ON candidates(email);
CREATE INDEX IF NOT EXISTS idx_candidates_name ON candidates(name, surname);
CREATE INDEX IF NOT EXISTS idx_candidates_created_at ON candidates(created_at);

-- File storage table indexes
CREATE INDEX IF NOT EXISTS idx_file_storage_candidate_id ON file_storage(candidate_id);
CREATE INDEX IF NOT EXISTS idx_file_storage_uploaded_at ON file_storage(uploaded_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_file_storage_stored_filename ON file_storage(stored_filename);

-- =============================================
-- FUNCTIONS AND TRIGGERS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for candidates table
DROP TRIGGER IF EXISTS update_candidates_updated_at ON candidates;
CREATE TRIGGER update_candidates_updated_at 
    BEFORE UPDATE ON candidates 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Function to generate unique filename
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

-- =============================================
-- SAMPLE DATA (Optional - for testing)
-- =============================================

-- Insert sample candidates for testing
INSERT INTO candidates (name, surname, email, phone, address, education, work_experience) VALUES
('John', 'Doe', 'john.doe@email.com', '+1234567890', '123 Main St, City, State', 
 '[{"degree": "Bachelor of Computer Science", "institution": "Tech University", "year": "2020"}]',
 '[{"company": "Tech Corp", "position": "Software Developer", "duration": "2 years"}]'),
 
('Jane', 'Smith', 'jane.smith@email.com', '+0987654321', '456 Oak Ave, City, State',
 '[{"degree": "Master of Business Administration", "institution": "Business School", "year": "2019"}]',
 '[{"company": "Business Inc", "position": "Project Manager", "duration": "3 years"}]')

ON CONFLICT (email) DO NOTHING; -- Prevent duplicate emails

-- =============================================
-- PERMISSIONS (Adjust as needed for your setup)
-- =============================================

-- Grant permissions to database user
-- GRANT ALL PRIVILEGES ON TABLE candidates TO LTIdbUser;
-- GRANT ALL PRIVILEGES ON TABLE file_storage TO LTIdbUser;
-- GRANT USAGE, SELECT ON SEQUENCE candidates_id_seq TO LTIdbUser;
-- GRANT USAGE, SELECT ON SEQUENCE file_storage_id_seq TO LTIdbUser;
