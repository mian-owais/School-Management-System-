# School/Tuition Institute Management System

A comprehensive role-based School Management System built with **React**, **Node.js**, and **MongoDB**.

## Features

### 1. **Role-Based Access Control**

- **Admin**: Full system access, user management, fee configuration
- **Teacher**: Class management, attendance marking, exam creation, result entry
- **Student**: View classes, attendance, exams, results, course materials, fees
- **Parent**: Track child's progress, attendance, results, fees

### 2. **Class & Subject Management**

- Create and manage classes with sections
- Assign teachers and subjects to classes
- Manage student enrollment with capacity limits
- Track class-wise information

### 3. **Attendance & Leave System**

- Daily attendance marking by teachers
- Leave request management with approval workflow
- Attendance reports with statistics
- Monthly and subject-wise attendance tracking

### 4. **Online Exam & Result Portal**

- Create exams with dates, times, and marking schemes
- Enter exam results with automatic grade calculation
- View results with statistics (average, highest, lowest scores)
- Pass/fail determination based on configurable passing marks

### 5. **Fee & Invoice Management**

- Create fee records for students
- Track payment status (paid, pending, overdue)
- Support multiple payment methods
- Generate pending fees reports
- Email reminders for overdue fees

### 6. **Course Material Upload**

- Teachers can upload study materials (PDF, PPT, images, videos)
- Organize materials by subject and topic
- Publish/unpublish materials
- Students can access materials by class

### 7. **Timetable & Event Calendar**

- Create and manage class timetables
- Schedule events (exams, holidays, activities)
- Calendar view with event details
- Automated notifications for events

### 8. **Notifications**

- Email notifications for exams, fees, results, leaves
- SMS notification support
- In-app notification system
- Notification history and read status

## Technology Stack

### Backend

- **Node.js** with Express.js
- **MongoDB** for database
- **JWT** for authentication
- **bcryptjs** for password encryption
- **Nodemailer** for email notifications
- **Cloudinary** for file storage
- **Multer** for file uploads
- **Helmet** for security headers
- **CORS** for cross-origin requests

### Frontend

- **React 18** with hooks
- **Redux Toolkit** for state management
- **Ant Design** for UI components
- **Axios** for API calls
- **React Router** for navigation
- **Chart.js** for analytics and graphs

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Cloudinary account (for file uploads)
- Gmail account or email service (for notifications)

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Configure environment variables
# Update .env with your database, email, and Cloudinary credentials

# Start development server
npm run dev

# Start production server
npm start
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start development server
npm run dev

# Build for production
npm run build
```

## Environment Variables

### Backend (.env)

```env
# Database
MONGODB_URI=mongodb://localhost:27017/school_management

# Server
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@schoolmanagement.com

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

### Classes

- `GET /api/classes` - Get all classes
- `GET /api/classes/:id` - Get class details
- `POST /api/classes` - Create class (Admin/Teacher)
- `PUT /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Delete class (Admin only)
- `POST /api/classes/enroll/student` - Enroll student
- `POST /api/classes/remove/student` - Remove student

### Attendance

- `POST /api/attendance/mark` - Mark attendance (Teacher)
- `GET /api/attendance/student` - Get student attendance
- `GET /api/attendance/class` - Get class attendance for date
- `GET /api/attendance/report/class` - Get attendance report

### Exams & Results

- `POST /api/exams` - Create exam (Teacher/Admin)
- `GET /api/exams` - Get all exams
- `GET /api/exams/:id` - Get exam details
- `POST /api/exams/:id/results` - Add exam results
- `GET /api/exams/:examId/results` - Get exam results

### Fees

- `POST /api/fees` - Create fee record (Admin)
- `GET /api/fees/student` - Get student fees
- `POST /api/fees/payment/record` - Record payment
- `GET /api/fees/report/pending` - Get pending fees report

### Course Materials

- `POST /api/materials/upload` - Upload material (Teacher/Admin)
- `GET /api/materials/subject` - Get materials by subject
- `GET /api/materials/class/:classId` - Get class materials
- `DELETE /api/materials/:id` - Delete material

### Notifications

- `POST /api/notifications` - Send notification
- `GET /api/notifications` - Get user notifications
- `PATCH /api/notifications/:id/read` - Mark as read
- `DELETE /api/notifications/:id` - Delete notification

## Database Schema

### User Model

- firstName, lastName, email, password
- phone, role (admin/teacher/student/parent)
- profileImage, enrollmentNumber (for students)
- subjects (for teachers), children (for parents)
- isActive, lastLogin

### Class Model

- name, section, classTeacher
- subjects[], students[], capacity
- academicYear

### Subject Model

- name, code, description
- teacher, classes[], totalMarks

### Attendance Model

- student, class, subject
- date, status (present/absent/leave)
- remarks

### Exam Model

- title, subject, class
- examDate, startTime, endTime
- totalMarks, passingMarks
- instructions, createdBy

### Result Model

- student, exam, subject
- marksObtained, totalMarks
- percentage, grade, status
- remarks

### Fee Model

- student, class, amount, dueDate
- status (paid/pending/overdue)
- paymentMethod, transactionId
- month, academicYear

### CourseMaterial Model

- title, description, subject, class
- uploadedBy, fileUrl, fileType
- topic, uploadDate, isPublished

### Event Model

- title, description, eventDate
- location, organizedBy
- eventType, applicableTo classes
- image

### Notification Model

- recipient, sender
- title, message, type (email/sms/in-app)
- category, relatedData
- isRead, sentAt, status

## Security Features

✅ **Password Security**

- Passwords hashed with bcryptjs (salt rounds: 10)
- Password strength validation
- Password change functionality

✅ **Authentication & Authorization**

- JWT-based token authentication
- Token expiration and refresh
- Role-based access control (RBAC)
- Protected API endpoints

✅ **Data Protection**

- MongoDB data validation schemas
- Input sanitization with express-validator
- CORS configuration
- Helmet for security headers
- Rate limiting ready

✅ **File Security**

- File upload validation
- Cloudinary storage with secure URLs
- Restricted file types
- File size limits (50MB)

## Usage Examples

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "securepass123",
    "phone": "9876543210",
    "role": "student"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepass123"
  }'
```

### Mark Attendance

```bash
curl -X POST http://localhost:5000/api/attendance/mark \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "classId": "CLASS_ID",
    "date": "2024-01-15",
    "students": ["STUDENT_ID1", "STUDENT_ID2"],
    "status": "present"
  }'
```

## Project Structure

```
Task_04/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── classController.js
│   │   ├── attendanceController.js
│   │   ├── examController.js
│   │   ├── feeController.js
│   │   ├── materialController.js
│   │   └── notificationController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── roleCheck.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Class.js
│   │   ├── Subject.js
│   │   ├── Attendance.js
│   │   ├── Leave.js
│   │   ├── Exam.js
│   │   ├── Result.js
│   │   ├── Fee.js
│   │   ├── CourseMaterial.js
│   │   ├── Timetable.js
│   │   ├── Event.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── classes.js
│   │   ├── attendance.js
│   │   ├── exams.js
│   │   ├── fees.js
│   │   ├── materials.js
│   │   └── notifications.js
│   ├── utils/
│   │   ├── email.js
│   │   ├── jwt.js
│   │   └── fileUpload.js
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── slices/
│   │   │   └── authSlice.js
│   │   ├── App.jsx
│   │   ├── index.js
│   │   ├── store.js
│   │   ├── index.css
│   │   └── App.css
│   ├── package.json
│   └── .gitignore
│
└── README.md
```

## Future Enhancements

- [ ] Real-time notifications with Socket.io
- [ ] Mobile app with React Native
- [ ] Advanced analytics and reports
- [ ] Student performance predictions using ML
- [ ] Video conferencing for online classes
- [ ] Assignment and homework management
- [ ] Parent-teacher communication portal
- [ ] SMS notifications integration
- [ ] Multi-language support
- [ ] Payment gateway integration (Razorpay, Stripe)

## License

MIT License

## Support

For issues or questions, please contact the development team.
