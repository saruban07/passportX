# PassportX - Passport Application System UX Redesign

A modern, user-friendly passport application system built with React, Node.js, and MongoDB. This project demonstrates excellent UX design principles with a multi-step form, auto-save feature, and secure authentication.

## 🌟 Features

- ✅ **User Authentication**: Secure login/signup with JWT tokens
- ✅ **Multi-Step Form**: 5-step guided application process with progress indicator
- ✅ **Auto-Save Feature**: Automatically save progress after each step
- ✅ **Dashboard**: View all applications with status tracking
- ✅ **Document Upload**: Upload identity and address proofs
- ✅ **Appointment Booking**: Schedule passport office visits with available slot checking
- ✅ **PDF Generation**: Download completed application as PDF
- ✅ **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- ✅ **Error Handling**: Comprehensive error handling and user feedback
- ✅ **Loading States**: Visual feedback during API calls

## 🏗️ Project Structure

```
PassportX/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Application.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── applications.js
│   │   └── appointments.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── applicationController.js
│   │   └── appointmentController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── errorHandler.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── pdfGenerator.js
│   ├── uploads/ (for document storage)
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Alert.js
    │   │   ├── ProgressBar.js
    │   │   ├── Navbar.js
    │   │   ├── ProtectedRoute.js
    │   │   └── ApplicationForm.js
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Login.js
    │   │   ├── Signup.js
    │   │   ├── Dashboard.js
    │   │   └── ApplicationPage.js
    │   ├── services/
    │   │   └── api.js
    │   ├── context/
    │   │   ├── AuthContext.js
    │   │   └── useAuth.js
    │   ├── styles/
    │   │   └── global.css
    │   ├── App.js
    │   ├── index.js
    │   ├── .env
    │   ├── .gitignore
    │   └── package.json
    └── README.md
```

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **PDFKit** - PDF generation
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **React Router v6** - Navigation
- **Axios** - HTTP client
- **React Icons** - Icon components
- **CSS3** - Styling (custom, no frameworks)

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or MongoDB Atlas)
- Git

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
cd PassportX
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
# Configure with your MongoDB URI and other settings
# Default .env is already created

# Start the backend server
npm start
# Or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Make sure .env file is configured
# REACT_APP_API_URL=http://localhost:5000/api

# Start the frontend development server
npm start
```

The frontend will open at `http://localhost:3000`

## 📝 API Documentation

### Authentication Endpoints

```
POST   /api/auth/signup     - Create new account
POST   /api/auth/login      - Login to account
GET    /api/auth/me         - Get current user (Protected)
```

### Application Endpoints

```
POST   /api/applications             - Create new application
GET    /api/applications             - Get all user applications (Protected)
GET    /api/applications/:id         - Get specific application (Protected)
PATCH  /api/applications/:id/step    - Update form step (Protected)
POST   /api/applications/:id/submit  - Submit application (Protected)
POST   /api/applications/:id/documents - Upload document (Protected)
POST   /api/applications/:id/generate-pdf - Generate PDF (Protected)
GET    /api/applications/:id/download/:fileName - Download PDF (Protected)
```

### Appointment Endpoints

```
GET    /api/appointments/available-slots  - Get available time slots (Protected)
POST   /api/appointments/:appId/book      - Book appointment (Protected)
GET    /api/appointments                  - Get user appointments (Protected)
PATCH  /api/appointments/:id/cancel       - Cancel appointment (Protected)
```

## 🔐 Demo Credentials

Use these credentials to test the application:

```
Email:    hire-me@anshumat.org
Password: HireMe@2025!
```

Or create your own account by signing up.

## 🎯 Application Flow

### Step 1: Authentication
- Users can sign up with email, name, and phone
- Login with email and password
- JWT token stored in localStorage

### Step 2: Dashboard
- View all applications
- Create new application
- See application status and last saved time

### Step 3: Multi-Step Form
- **Step 1 - Personal Details**: Name, DOB, gender, nationality
- **Step 2 - Address Details**: Current and permanent address
- **Step 3 - Identity Details**: Aadhar, PAN, driving license
- **Step 4 - Document Upload**: Upload identity proofs
- **Step 5 - Review & Submit**: Review and submit application

### Step 4: Status Tracking
- Applications show status: Draft, Submitted, Approved, Rejected
- Download PDF of submitted applications
- View appointment details

## 💾 Auto-Save Feature

- Form data is automatically saved after each step
- "Last saved at" message displays save time
- Progress is never lost even if browser is closed
- Manual save button available on each page

## 📦 Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb://localhost:27017/passport_db
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 🎨 UI/UX Features

- **Clean, Modern Design**: Professional color scheme and typography
- **Responsive Layout**: Mobile-first approach
- **Progress Indicator**: Visual step progress
- **Error Messages**: Clear, actionable error feedback
- **Loading States**: Visual feedback during operations
- **Status Badges**: Color-coded application status
- **Form Validation**: Real-time input validation

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcryptjs for password encryption
- **CORS Enabled**: Secure cross-origin requests
- **Protected Routes**: Client-side route protection
- **Authorization Middleware**: Backend route protection
- **File Upload Validation**: MIME type and size checks

## 🧪 Testing

To test the application:

1. **Signup Test**:
   - Create a new account with your details
   - Fill all required fields

2. **Application Form Test**:
   - Create a new application
   - Fill multi-step form
   - Test auto-save after each step
   - Verify "Last saved" message

3. **Dashboard Test**:
   - Create multiple applications
   - Verify status tracking
   - Test application filtering

4. **PDF Generation**:
   - Submit an application
   - Download as PDF
   - Verify all details are included

## 📱 Responsive Design

The application is fully responsive and tested on:
- Desktop (1920x1080, 1366x768)
- Tablet (768x1024)
- Mobile (375x667, 414x896)

## 🚨 Error Handling

- Network error handling
- Validation error messages
- File upload error messages
- Duplicate email detection
- Missing field validation

## 📄 File Upload Support

Supported file types:
- JPEG images
- PNG images
- PDF documents
- Word documents (.doc, .docx)

Maximum file size: 5MB

## 🔄 API Response Format

### Success Response
```json
{
  "message": "Operation successful",
  "data": { ... },
  "token": "jwt_token_if_applicable"
}
```

### Error Response
```json
{
  "message": "Error description",
  "error": "Error details (in development mode)"
}
```

## 🌐 Deployment

### Backend Deployment (Heroku)
```bash
cd backend
git init
heroku create your-app-name
git push heroku main
```

### Frontend Deployment (Vercel)
```bash
cd frontend
npm run build
vercel
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or MongoDB Atlas is accessible
- Check MONGODB_URI in .env file
- Verify network access for MongoDB Atlas

### CORS Errors
- Ensure CORS_ORIGIN matches your frontend URL
- Check network tab in browser dev tools

### Token Issues
- Clear localStorage and login again
- Check JWT_SECRET is consistent
- Verify token is being sent in Authorization header

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review error messages in browser console
3. Check network requests in browser dev tools
4. Verify all environment variables are set correctly

## 🎓 Learning Outcomes

This project demonstrates:
- Full-stack MERN development
- RESTful API design
- JWT authentication
- MongoDB schema design
- React hooks and context API
- Responsive web design
- Error handling best practices
- UX/UI design principles

## 📝 License

This project is open source and available for educational purposes.

## ✨ Future Enhancements

- Email notifications for application status
- SMS alerts for appointments
- Payment integration for fees
- Interview scheduling
- Advanced document verification
- Real-time application tracking
- Admin dashboard for staff
- Mobile app (React Native)

## 🙏 Acknowledgments

Built with care for excellent user experience in government applications.

---

**PassportX** - Making Passport Applications Simple and Accessible ✨
