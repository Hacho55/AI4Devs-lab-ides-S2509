# ATS Backend - Setup Instructions

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Configuration
Create a `.env` file in the backend directory with the following variables:

```env
# Database Configuration
DATABASE_URL="postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb"

# Server Configuration
PORT=3010
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Authentication Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
ADMIN_EMAIL=admin@ats.com
ADMIN_PASSWORD=admin123

# File Upload Configuration
MAX_FILE_SIZE=3145728
UPLOAD_DIR=uploads
```

### 3. Database Setup
Make sure PostgreSQL is running via Docker Compose:
```bash
# From project root
docker-compose up -d db
```

Execute the database migrations:
```bash
# Connect to database and run migrations
docker exec -it <container_name> psql -U LTIdbUser -d LTIdb -f /path/to/migrations/001_create_candidates_table.sql
docker exec -it <container_name> psql -U LTIdbUser -d LTIdb -f /path/to/migrations/002_create_file_storage_table.sql
```

### 4. Generate Prisma Client
```bash
npm run prisma:generate
```

### 5. Start Development Server
```bash
npm run dev
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login

### Candidates (All require authentication)
- `POST /api/candidates` - Create candidate
- `GET /api/candidates` - List candidates (with search/pagination)
- `GET /api/candidates/:id` - Get candidate by ID
- `PUT /api/candidates/:id` - Update candidate
- `DELETE /api/candidates/:id` - Delete candidate

### File Operations
- `POST /api/candidates/:id/resume` - Upload resume file
- `GET /api/candidates/:id/resume` - Download resume file

### System
- `GET /` - API information
- `GET /health` - Health check
- `GET /api-docs` - Swagger documentation

## 🔐 Authentication

All candidate endpoints require JWT authentication. Login with admin credentials:

```json
POST /api/auth/login
{
  "email": "admin@ats.com",
  "password": "admin123"
}
```

Include the JWT token in subsequent requests:
```
Authorization: Bearer <your-jwt-token>
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/          # Request handlers
│   ├── middleware/          # Custom middleware
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── types/             # TypeScript interfaces
│   ├── utils/             # Utility functions
│   └── index.ts           # Main application file
├── prisma/
│   └── schema.prisma      # Database schema
├── uploads/               # File upload directory
└── package.json
```

## 🛠️ Development Commands

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server
npm test             # Run tests
npm run prisma:generate  # Generate Prisma client
```

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Request throttling
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Request data validation
- **File Upload Security**: Type and size restrictions

## 📊 Data Validation

### Candidate Creation/Update
- **Name/Surname**: Required, 1-100 characters
- **Email**: Required, valid email format, unique
- **Phone**: Required, 1-20 characters
- **Address**: Required, non-empty
- **Education**: Optional array with degree, institution, year
- **Work Experience**: Optional array with company, position, duration

### File Upload
- **Types**: PDF, DOCX only
- **Size**: Maximum 3MB
- **Quantity**: One file per candidate

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running: `docker-compose ps`
   - Check DATABASE_URL in .env file
   - Verify database exists and migrations are applied

2. **Prisma Client Error**
   - Run `npm run prisma:generate`
   - Check Prisma schema syntax

3. **File Upload Issues**
   - Ensure uploads directory exists
   - Check file size and type restrictions
   - Verify multer configuration

4. **Authentication Issues**
   - Check JWT_SECRET in .env
   - Verify admin credentials
   - Ensure token is included in Authorization header

### Logs
Check console output for detailed error messages. In development mode, full error details are shown.

---

*Last Updated: 2024-12-19*
