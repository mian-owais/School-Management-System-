# School Management System - QUICKSTART GUIDE

## Quick Setup (5 minutes)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and edit .env file
cp .env.example .env

# Edit .env with your details:
# - MONGODB_URI: your MongoDB connection string
# - CLOUDINARY_*: your Cloudinary credentials
# - EMAIL_*: your email configuration
# - JWT_SECRET: a random secret string

# Start server
npm run dev
```

Server will run on: **http://localhost:5000**

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start app
npm run dev
```

App will run on: **http://localhost:3000**

## Default Test Credentials

After database setup, create test users:

```
Admin:
- Email: admin@school.com
- Password: Admin@123
- Role: admin

Teacher:
- Email: teacher@school.com
- Password: Teacher@123
- Role: teacher

Student:
- Email: student@school.com
- Password: Student@123
- Role: student

Parent:
- Email: parent@school.com
- Password: Parent@123
- Role: parent
```

## Key Features to Test

1. **Login/Register** - Authentication with JWT
2. **Dashboard** - Role-based dashboard
3. **Classes** - Create and manage classes
4. **Attendance** - Mark and view attendance
5. **Exams** - Create exams and add results
6. **Fees** - Manage student fees
7. **Materials** - Upload course materials
8. **Notifications** - Send notifications

## Troubleshooting

### Backend Issues

- Ensure MongoDB is running
- Check .env variables are set correctly
- Verify Cloudinary credentials
- Check port 5000 is available

### Frontend Issues

- Clear cache: `rm -rf node_modules package-lock.json`
- Reinstall: `npm install`
- Restart dev server: `npm start`

## API Testing

Use Postman or curl to test APIs:

```bash
# Test health check
curl http://localhost:5000/api/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "pass123",
    "phone": "9876543210",
    "role": "student"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "pass123"
  }'
```

## File Upload

To test file uploads in Postman:

1. Set request to `POST /api/materials/upload`
2. Add Authorization header with Bearer token
3. Select `form-data`
4. Add file as `file` field
5. Add other fields: `title`, `description`, `subjectId`, `classId`

## Need Help?

Refer to the main README.md for detailed documentation.
