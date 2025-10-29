# Database Setup - ATS (Applicant Tracking System)

## 📋 Overview

This directory contains all database-related files for the ATS application. The database is designed to store candidate information, including personal details, education, work experience, and uploaded resume files.

## 🗄️ Database Information

- **Database Name**: `LTIdb`
- **Database Type**: PostgreSQL
- **User**: `LTIdbUser`
- **Port**: `5432`
- **Connection**: Via Docker Compose

## 📁 File Structure

```
database/
├── migrations/
│   ├── 001_create_candidates_table.sql    # Main candidates table
│   └── 002_create_file_storage_table.sql  # File storage management
├── schema.sql                              # Complete database schema
└── README.md                               # This file
```

## 🚀 Setup Instructions

### 1. Start Database
```bash
# From project root directory
docker-compose up -d db
```

### 2. Execute Migrations
```bash
# Connect to PostgreSQL container
docker exec -it <container_name> psql -U LTIdbUser -d LTIdb

# Execute migrations in order
\i /path/to/migrations/001_create_candidates_table.sql
\i /path/to/migrations/002_create_file_storage_table.sql
```

### 3. Verify Setup
```bash
# Check tables were created
\dt

# Check sample data
SELECT * FROM candidates;
```

## 📊 Database Schema

### Candidates Table
| Field | Type | Description |
|-------|------|-------------|
| `id` | SERIAL PRIMARY KEY | Unique identifier |
| `name` | VARCHAR(100) | Candidate first name |
| `surname` | VARCHAR(100) | Candidate last name |
| `email` | VARCHAR(255) UNIQUE | Email address (validated) |
| `phone` | VARCHAR(20) | Phone number |
| `address` | TEXT | Full address |
| `education` | JSONB | Education history array |
| `work_experience` | JSONB | Work experience array |
| `resume_file_path` | VARCHAR(500) | Path to uploaded file |
| `resume_file_name` | VARCHAR(255) | Original filename |
| `resume_file_size` | INTEGER | File size in bytes |
| `resume_file_type` | VARCHAR(50) | MIME type |
| `created_at` | TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | Last update time |

### File Storage Table
| Field | Type | Description |
|-------|------|-------------|
| `id` | SERIAL PRIMARY KEY | Unique identifier |
| `candidate_id` | INTEGER | Foreign key to candidates |
| `original_filename` | VARCHAR(255) | Original file name |
| `stored_filename` | VARCHAR(255) UNIQUE | Unique stored filename |
| `file_path` | VARCHAR(500) | Full file path |
| `file_size` | INTEGER | File size in bytes |
| `mime_type` | VARCHAR(100) | MIME type |
| `file_hash` | VARCHAR(64) | SHA-256 hash |
| `is_validated` | BOOLEAN | Validation status |
| `uploaded_at` | TIMESTAMP | Upload time |

## 🔧 JSON Field Structures

### Education Array
```json
[
  {
    "degree": "Bachelor of Computer Science",
    "institution": "Tech University",
    "year": "2020"
  }
]
```

### Work Experience Array
```json
[
  {
    "company": "Tech Corp",
    "position": "Software Developer",
    "duration": "2 years"
  }
]
```

## 📝 Constraints & Validation

### Email Validation
- Must match regex pattern: `^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$`

### File Constraints
- Maximum file size: 3MB (3,145,728 bytes)
- Allowed MIME types:
  - `application/pdf`
  - `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

### Required Fields
- `name`, `surname`, `email`, `phone`, `address` are mandatory
- All other fields are optional

## 🔍 Indexes for Performance

- `idx_candidates_email` - Email lookup
- `idx_candidates_name` - Name/surname search
- `idx_candidates_created_at` - Date-based queries
- `idx_file_storage_candidate_id` - File-candidate relationship
- `idx_file_storage_stored_filename` - Unique filename lookup

## 🛠️ Database Functions

### `update_updated_at_column()`
Automatically updates the `updated_at` timestamp when records are modified.

### `generate_unique_filename(original_name)`
Generates unique filenames for uploaded files to prevent conflicts.

## 🔒 Security Considerations

- Email addresses are unique and validated
- File uploads are size-limited and type-restricted
- Foreign key constraints ensure data integrity
- Cascade delete removes associated files when candidates are deleted

## 📈 Sample Data

The migration scripts include sample candidate data for testing:
- John Doe (Software Developer)
- Jane Smith (Project Manager)

## 🔄 Prisma Integration

The Prisma schema (`backend/prisma/schema.prisma`) has been updated to match this database structure. After running migrations:

```bash
# Generate Prisma client
cd backend
npm run prisma:generate
```

## 🐛 Troubleshooting

### Common Issues

1. **Connection Refused**
   - Ensure Docker container is running: `docker-compose ps`
   - Check port 5432 is not in use

2. **Permission Denied**
   - Verify database user permissions
   - Check if tables exist: `\dt`

3. **Migration Errors**
   - Run migrations in correct order
   - Check for existing tables before running

### Useful Commands

```bash
# Check container status
docker-compose ps

# View container logs
docker-compose logs db

# Connect to database
docker exec -it <container_name> psql -U LTIdbUser -d LTIdb

# Reset database (WARNING: Deletes all data)
docker-compose down -v
docker-compose up -d db
```

---

*Last Updated: 2024-12-19*
*Database Version: 1.0*
