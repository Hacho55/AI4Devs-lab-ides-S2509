# ATS Frontend - Setup Instructions

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Environment Configuration
Create a `.env` file in the frontend directory with the following variables:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:3010/api

# Application Configuration
REACT_APP_NAME=ATS
REACT_APP_VERSION=1.0.0

# Development Configuration
REACT_APP_DEBUG=true
```

### 3. Start Development Server
```bash
npm start
```

The application will open at `http://localhost:3000`

## 🔐 Authentication

**Demo Credentials:**
- Email: `admin@ats.com`
- Password: `admin123`

## 📱 Features

### Dashboard
- **Candidate List**: View all candidates in a responsive grid
- **Search & Filter**: Search by name, email, or phone
- **Sorting**: Sort by name, email, or creation date
- **Pagination**: Navigate through large candidate lists
- **Statistics**: Overview of total candidates, resumes, and education entries

### Candidate Management
- **Add Candidate**: Create new candidates with comprehensive forms
- **Edit Candidate**: Update existing candidate information
- **Delete Candidate**: Remove candidates with confirmation
- **Resume Upload**: Drag & drop or browse file upload (PDF/DOCX)
- **Resume Download**: Download uploaded resume files

### Form Features
- **Validation**: Real-time form validation with error messages
- **Dynamic Fields**: Add/remove education and work experience entries
- **File Upload**: Secure file upload with type and size validation
- **Auto-save**: Form data persistence during editing

## 🎨 UI/UX Features

### Design System
- **Tailwind CSS**: Modern, responsive design
- **Light Theme**: Clean, professional appearance
- **Inter Font**: Modern typography
- **Custom Colors**: Primary blue and secondary gray palette

### Responsive Design
- **Mobile First**: Optimized for all device sizes
- **Grid Layout**: Responsive candidate cards
- **Touch Friendly**: Mobile-optimized interactions
- **Accessibility**: WCAG compliant components

### User Experience
- **Loading States**: Visual feedback during operations
- **Toast Notifications**: Success and error messages
- **Confirmation Dialogs**: Safe delete operations
- **Smooth Transitions**: Hover effects and animations

## 🛠️ Technical Stack

### Core Technologies
- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe development
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls

### UI Libraries
- **Tailwind CSS**: Utility-first CSS framework
- **React Toastify**: Toast notifications
- **React Icons**: SVG icon components

### State Management
- **Context API**: Authentication state
- **Local State**: Component-level state management
- **Local Storage**: Token and user data persistence

## 📁 Project Structure

```
frontend/src/
├── components/          # Reusable UI components
│   ├── CandidateCard.tsx
│   ├── SearchBar.tsx
│   ├── LoadingSpinner.tsx
│   ├── ProtectedRoute.tsx
│   └── FileUpload.tsx
├── pages/              # Page components
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   └── CandidateFormPage.tsx
├── context/            # React Context providers
│   └── AuthContext.tsx
├── services/           # API services
│   └── api.ts
├── types/              # TypeScript interfaces
│   └── index.ts
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── App.tsx             # Main application component
└── index.tsx           # Application entry point
```

## 🔧 Development Commands

```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App
```

## 🌐 API Integration

### Authentication
- JWT token-based authentication
- Automatic token refresh
- Protected route handling
- Logout functionality

### Candidate Operations
- CRUD operations for candidates
- File upload/download
- Search and pagination
- Real-time validation

### Error Handling
- Global error boundary
- API error handling
- User-friendly error messages
- Retry mechanisms

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🎯 Performance Optimizations

- **Code Splitting**: Route-based code splitting
- **Lazy Loading**: Component lazy loading
- **Memoization**: React.memo for expensive components
- **Debounced Search**: Optimized search input
- **Image Optimization**: Optimized file handling

## 🔒 Security Features

- **Input Validation**: Client-side validation
- **File Type Validation**: Secure file uploads
- **XSS Protection**: Sanitized user inputs
- **CSRF Protection**: Token-based requests
- **Secure Storage**: Encrypted local storage

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Error**
   - Check REACT_APP_API_URL in .env
   - Ensure backend server is running
   - Verify CORS configuration

2. **Authentication Issues**
   - Clear localStorage and login again
   - Check JWT token expiration
   - Verify admin credentials

3. **File Upload Issues**
   - Check file size (max 3MB)
   - Verify file type (PDF/DOCX only)
   - Ensure backend file handling is working

4. **Build Issues**
   - Clear node_modules and reinstall
   - Check TypeScript errors
   - Verify all dependencies are installed

### Development Tips

- Use React Developer Tools for debugging
- Check browser console for errors
- Use Network tab to monitor API calls
- Clear browser cache if issues persist

---

*Last Updated: 2024-12-19*