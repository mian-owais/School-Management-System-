# Task 04 - Complete File Structure & Contents

## Backend Structure

```
backend/
├── config/
│   ├── db.js                          # MongoDB connection configuration
│   └── cloudinary.js                 # Cloudinary file upload configuration
│
├── controllers/
│   ├── authController.js             # Authentication logic (5 functions)
│   │   - register, login, getProfile, updateProfile, changePassword
│   ├── classController.js            # Class management (7 functions)
│   │   - getAllClasses, getClassById, createClass, updateClass, deleteClass, enrollStudent, removeStudent
│   ├── attendanceController.js       # Attendance tracking (4 functions)
│   │   - markAttendance, getStudentAttendance, getClassAttendance, getAttendanceReport
│   ├── examController.js             # Exam management (6 functions)
│   │   - createExam, getAllExams, getExamById, addResult, getStudentResults, getExamResults
│   ├── feeController.js              # Fee management (5 functions)
│   │   - createFee, getStudentFees, recordPayment, getClassFees, getPendingFeesReport
│   ├── materialController.js         # Course materials (7 functions)
│   │   - uploadMaterial, getMaterialsBySubject, getMaterialsByClass, getMaterialById, deleteMaterial, togglePublish
│   └── notificationController.js     # Notifications (5 functions)
│       - sendNotification, getUserNotifications, markAsRead, markAllAsRead, deleteNotification
│
├── middleware/
│   ├── auth.js                       # JWT authentication middleware
│   ├── roleCheck.js                  # Role-based authorization middleware
│   └── errorHandler.js               # Global error handling middleware
│
├── models/
│   ├── User.js                       # User schema with roles
│   ├── Class.js                      # Class schema with students/subjects
│   ├── Subject.js                    # Subject schema
│   ├── Attendance.js                 # Attendance schema with indexed queries
│   ├── Leave.js                      # Leave request schema
│   ├── Exam.js                       # Exam schema
│   ├── Result.js                     # Result schema with compound indexing
│   ├── Fee.js                        # Fee schema with payment tracking
│   ├── CourseMaterial.js             # Course material schema
│   ├── Timetable.js                  # Timetable schema with schedule
│   ├── Event.js                      # Event calendar schema
│   └── Notification.js               # Notification schema with read tracking
│
├── routes/
│   ├── auth.js                       # Auth endpoints (5 routes)
│   ├── classes.js                    # Class management endpoints (7 routes)
│   ├── attendance.js                 # Attendance endpoints (4 routes)
│   ├── exams.js                      # Exam endpoints (6 routes)
│   ├── fees.js                       # Fee endpoints (5 routes)
│   ├── materials.js                  # Material endpoints (6 routes)
│   └── notifications.js              # Notification endpoints (5 routes)
│
├── utils/
│   ├── email.js                      # Email templates and sending logic
│   ├── jwt.js                        # JWT token generation/verification
│   └── fileUpload.js                 # Multer and Cloudinary configuration
│
├── server.js                         # Main Express application
├── package.json                      # Dependencies and scripts
├── .env.example                      # Environment variables template
├── .gitignore                        # Git ignore file
└── README.md                         # Backend documentation
```

## Frontend Structure

```
frontend/
├── public/
│   └── index.html                    # Main HTML file
│
├── src/
│   ├── api/
│   │   └── client.js                 # Axios API client with interceptors
│   │       - authAPI, classAPI, attendanceAPI, examAPI, feeAPI, notificationAPI, materialAPI
│   │
│   ├── components/
│   │   ├── Navbar.jsx                # Top navigation component
│   │   ├── Navbar.css                # Navbar styling
│   │   ├── Sidebar.jsx               # Side navigation with role-based menu
│   │   ├── Sidebar.css               # Sidebar styling
│   │   └── ProtectedRoute.jsx        # Route protection component
│   │
│   ├── pages/
│   │   ├── Login.jsx                 # Login page
│   │   ├── Login.css                 # Login styling
│   │   ├── Dashboard.jsx             # Dashboard with statistics
│   │   ├── Classes.jsx               # Classes management page
│   │   ├── Attendance.jsx            # Attendance tracking page
│   │   ├── Exams.jsx                 # Exam management page
│   │   ├── Fees.jsx                  # Fee management page with summary
│   │   ├── Materials.jsx             # Course materials page
│   │   └── Unauthorized.jsx          # 403 error page
│   │
│   ├── slices/
│   │   └── authSlice.js              # Redux authentication slice
│   │
│   ├── App.jsx                       # Main app with routing
│   ├── App.css                       # App styling
│   ├── index.js                      # React entry point
│   ├── store.js                      # Redux store configuration
│   ├── index.css                     # Global styling
│   └── .gitignore                    # Git ignore file
│
├── package.json                      # Frontend dependencies
└── .gitignore                        # Git ignore file
```

## Root Project Structure

```
Task_04/
├── backend/                          # Node.js + Express + MongoDB
├── frontend/                         # React + Redux + Ant Design
├── README.md                         # Complete project documentation
├── QUICKSTART.md                     # Quick setup guide
├── IMPLEMENTATION_SUMMARY.md         # Implementation details
├── PROJECT_OVERVIEW.md               # Project overview and metrics
└── FILE_STRUCTURE.md                 # This file
```

---

## File Sizes & Statistics

### Backend Files
- **server.js**: ~40 lines
- **Models**: ~50-100 lines each (total: ~900 lines)
- **Controllers**: ~100-150 lines each (total: ~800 lines)
- **Routes**: ~30-50 lines each (total: ~250 lines)
- **Middleware**: ~20-50 lines each (total: ~100 lines)
- **Config/Utils**: ~40-60 lines each (total: ~200 lines)

**Backend Total**: ~2,300 lines of code

### Frontend Files
- **Pages**: ~100-200 lines each (total: ~850 lines)
- **Components**: ~50-100 lines each (total: ~300 lines)
- **API Client**: ~100 lines
- **Redux Slice**: ~50 lines
- **Store**: ~20 lines
- **CSS Files**: ~50-100 lines each (total: ~300 lines)

**Frontend Total**: ~1,620 lines of code

**Project Total**: ~3,920 lines of code (+ documentation: ~1,000 lines)

---

## Database Collections

MongoDB will create these collections when you first run the application:

1. **users** - User accounts with all roles
2. **classes** - Classroom information
3. **subjects** - Subject details
4. **attendances** - Daily attendance records
5. **leaves** - Leave requests
6. **exams** - Exam information
7. **results** - Exam results
8. **fees** - Fee records and payments
9. **coursematerials** - Uploaded study materials
10. **timetables** - Class schedules
11. **events** - Calendar events
12. **notifications** - System notifications

---

## API Endpoints by Module

### Authentication (5 endpoints)
```
POST   /api/auth/register              - Register new user
POST   /api/auth/login                 - Login user
GET    /api/auth/profile               - Get user profile
PUT    /api/auth/profile               - Update user profile
POST   /api/auth/change-password       - Change user password
```

### Classes (7 endpoints)
```
GET    /api/classes                    - Get all classes
GET    /api/classes/:id                - Get class details
POST   /api/classes                    - Create class (Admin/Teacher)
PUT    /api/classes/:id                - Update class
DELETE /api/classes/:id                - Delete class (Admin)
POST   /api/classes/enroll/student     - Enroll student
POST   /api/classes/remove/student     - Remove student
```

### Attendance (4 endpoints)
```
POST   /api/attendance/mark            - Mark attendance (Teacher)
GET    /api/attendance/student         - Get student attendance
GET    /api/attendance/class           - Get class attendance for date
GET    /api/attendance/report/class    - Get attendance report
```

### Exams (6 endpoints)
```
POST   /api/exams                      - Create exam
GET    /api/exams                      - Get all exams
GET    /api/exams/:id                  - Get exam details
POST   /api/exams/:id/results          - Add exam results
GET    /api/exams/results/student      - Get student results
GET    /api/exams/:examId/results      - Get exam results
```

### Fees (5 endpoints)
```
POST   /api/fees                       - Create fee record (Admin)
GET    /api/fees/student               - Get student fees
POST   /api/fees/payment/record        - Record payment
GET    /api/fees/class                 - Get class fees
GET    /api/fees/report/pending        - Get pending fees report
```

### Materials (6 endpoints)
```
POST   /api/materials/upload           - Upload material
GET    /api/materials/subject          - Get materials by subject
GET    /api/materials/class/:classId   - Get class materials
GET    /api/materials/:id              - Get material details
DELETE /api/materials/:id              - Delete material
PATCH  /api/materials/:id/publish      - Toggle publish status
```

### Notifications (5 endpoints)
```
POST   /api/notifications              - Send notification
GET    /api/notifications              - Get user notifications
PATCH  /api/notifications/:id/read     - Mark as read
PATCH  /api/notifications/mark-all/read - Mark all as read
DELETE /api/notifications/:id          - Delete notification
```

**Total: 38 API endpoints**

---

## Dependencies Overview

### Backend Dependencies
```
express: Web framework
mongoose: MongoDB ODM
bcryptjs: Password hashing
jsonwebtoken: JWT authentication
dotenv: Environment variables
nodemailer: Email sending
cors: Cross-origin requests
cloudinary: File storage
multer: File uploads
express-validator: Input validation
helmet: Security headers
nodemon: Development auto-reload
```

### Frontend Dependencies
```
react: UI library
react-dom: React DOM rendering
react-router-dom: Client-side routing
axios: HTTP client
redux: State management
react-redux: Redux bindings
@reduxjs/toolkit: Redux utilities
antd: UI component library
@ant-design/icons: Icon library
moment: Date manipulation
chart.js: Charts
react-chartjs-2: Chart component
react-scripts: Build tools
```

---

## Configuration Files

### .env.example (Backend)
```
MONGODB_URI=mongodb://localhost:27017/school_management
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here_change_in_production
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_specific_password
EMAIL_FROM=noreply@schoolmanagement.com
FRONTEND_URL=http://localhost:3000
JWT_EXPIRE=7d
```

### Frontend .env
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Key Features by File

### Most Important Backend Files
1. **server.js** - Express app setup and route configuration
2. **models/User.js** - Core user model with all roles
3. **controllers/authController.js** - Authentication logic
4. **middleware/auth.js** - JWT verification
5. **middleware/roleCheck.js** - Authorization logic

### Most Important Frontend Files
1. **App.jsx** - Main routing and layout
2. **pages/Login.jsx** - Authentication UI
3. **api/client.js** - API integration
4. **slices/authSlice.js** - State management
5. **components/ProtectedRoute.jsx** - Route protection

---

## How to Navigate the Code

### To Add a New Feature:
1. Create model in `backend/models/`
2. Create controller in `backend/controllers/`
3. Create route in `backend/routes/`
4. Create API functions in `frontend/src/api/client.js`
5. Create page component in `frontend/src/pages/`
6. Add route in `frontend/src/App.jsx`

### To Debug API Issues:
1. Check `server.js` for route registration
2. Check route file for middleware
3. Check controller for business logic
4. Check model for schema validation
5. Check MongoDB database directly

### To Debug Frontend Issues:
1. Check browser console for errors
2. Check Redux state with React DevTools
3. Check network tab for API responses
4. Check component props with React DevTools
5. Check localStorage for token

---

## File Creation Order (Development Timeline)

1. ✅ Backend Models (foundation)
2. ✅ Database configuration
3. ✅ Authentication middleware
4. ✅ Controllers (business logic)
5. ✅ Routes (API endpoints)
6. ✅ Main server file
7. ✅ Frontend structure
8. ✅ Redux store
9. ✅ API client
10. ✅ Components
11. ✅ Pages
12. ✅ Routing
13. ✅ Styling
14. ✅ Documentation

---

## Quick Reference

### Start Backend
```bash
cd backend
npm install
npm run dev
# or npm start for production
```

### Start Frontend
```bash
cd frontend
npm install
npm run dev
# or npm run build for production
```

### Key Ports
- Backend API: `http://localhost:5000`
- Frontend App: `http://localhost:3000`
- MongoDB: `mongodb://localhost:27017`

### Default Test User
```
Email: student@school.com
Password: Student@123
Role: student
```

---

## Documentation Files

1. **README.md** - Comprehensive project documentation
2. **QUICKSTART.md** - Quick implementation guide
3. **IMPLEMENTATION_SUMMARY.md** - Feature and technical summary
4. **PROJECT_OVERVIEW.md** - High-level overview and metrics
5. **FILE_STRUCTURE.md** - This file

---

**All files are complete, documented, and ready for development!**
