-- Migration: 001_create_candidates_table.sql
-- Description: Create candidates table extending user functionality for ATS system
-- Database: LTIdb
-- Created: 2024-12-19

-- Create candidates table (extending user concept)
CREATE TABLE candidates (
    id SERIAL PRIMARY KEY,
    
    -- Basic Information (Mandatory fields)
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
    resume_file_type VARCHAR(50), -- MIME type (application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document)
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT valid_file_size CHECK (resume_file_size IS NULL OR resume_file_size <= 3145728), -- 3MB limit
    CONSTRAINT valid_file_type CHECK (resume_file_type IS NULL OR resume_file_type IN ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))
);

-- Create indexes for better performance
CREATE INDEX idx_candidates_email ON candidates(email);
CREATE INDEX idx_candidates_name ON candidates(name, surname);
CREATE INDEX idx_candidates_created_at ON candidates(created_at);

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_candidates_updated_at 
    BEFORE UPDATE ON candidates 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing (optional)
INSERT INTO candidates (name, surname, email, phone, address, education, work_experience) VALUES
('John', 'Doe', 'john.doe@email.com', '+1234567890', '123 Main St, City, State', 
 '[{"degree": "Bachelor of Computer Science", "institution": "Tech University", "year": "2020"}]',
 '[{"company": "Tech Corp", "position": "Software Developer", "duration": "2 years"}]'),
 
('Jane', 'Smith', 'jane.smith@email.com', '+0987654321', '456 Oak Ave, City, State',
 '[{"degree": "Master of Business Administration", "institution": "Business School", "year": "2019"}]',
 '[{"company": "Business Inc", "position": "Project Manager", "duration": "3 years"}]');

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON TABLE candidates TO LTIdbUser;
-- GRANT USAGE, SELECT ON SEQUENCE candidates_id_seq TO LTIdbUser;
