# 🚀 School Management System - Startup Guide

## Quick Start (Recommended)

### Windows Users

Double-click: **`START_ALL.bat`**

This will automatically:

- Install dependencies (if needed)
- Create configuration files
- Start both the backend and frontend servers
- Open two new terminal windows

### Mac/Linux Users

```bash
bash start-all.sh  # (if created)
# OR manually run these separately:
bash start-backend.sh
bash start-frontend.sh
```

---

## Individual Server Startup

### Start Frontend Only

**Windows:** Double-click `START_FRONTEND.bat`  
**Mac/Linux:** `bash start-frontend.sh`

**Expected output:**

```
Compiled successfully!
You can now view school-management-frontend in the browser.
Local: http://localhost:3000
```

### Start Backend Only

**Windows:** Double-click `START_BACKEND.bat`  
**Mac/Linux:** `bash start-backend.sh`

**Expected output:**

```
Server running on http://localhost:5000
API Base: http://localhost:5000/api
```

---

## Manual Setup (If Scripts Don't Work)

### Step 1: Install Frontend Dependencies

```bash
cd Task_04/frontend
npm install
```

### Step 2: Start Frontend

```bash
cd Task_04/frontend
npm start
# Opens http://localhost:3000
```

### Step 3: Install Backend Dependencies (New Terminal)

```bash
cd Task_04/backend
npm install
```

### Step 4: Configure Backend (First Time Only)

1. Create `Task_04/backend/.env` file with:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/school-management
JWT_SECRET=your_jwt_secret_key_here
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_email_password
```

2. Update with your actual credentials

### Step 5: Start Backend

```bash
cd Task_04/backend
npm run dev
# Opens http://localhost:5000
```

---

## Access the Application

Once both servers are running:

1. **Open Browser:** http://localhost:3000
2. **Default Login:**
   - Email: `student@school.com`
   - Password: `Student@123`

**Other Test Accounts:**

- Admin: `admin@school.com` / `Admin@123`
- Teacher: `teacher@school.com` / `Teacher@123`
- Parent: `parent@school.com` / `Parent@123`

---

## Troubleshooting

### ❌ "Port 3000 already in use"

```bash
# Kill the process using port 3000
# Windows:
netstat -ano | find ":3000"
# Then: taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :3000
kill -9 <PID>
```

### ❌ "Cannot find module 'react-scripts'"

```bash
# Delete and reinstall
cd Task_04/frontend
rm -rf node_modules package-lock.json
npm install
```

### ❌ "MongoDB connection refused"

- Ensure MongoDB is running: `mongod`
- Or update `MONGODB_URI` in `.env` if using MongoDB Atlas
- Default: `mongodb://localhost:27017/school-management`

### ❌ "Port 5000 already in use"

```bash
# Windows:
netstat -ano | find ":5000"
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

### ❌ Browser shows blank page

1. Check browser console for errors (F12)
2. Verify backend is running at http://localhost:5000/api/health
3. Clear browser cache: Ctrl+F5
4. Restart both servers

---

## Directory Structure

```
Task_04/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── ...
│   ├── package.json
│   ├── node_modules/
│   └── .env
│
├── backend/
│   ├── server.js
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── package.json
│   ├── node_modules/
│   └── .env
│
├── START_ALL.bat          ← Double-click this!
├── START_FRONTEND.bat
├── START_BACKEND.bat
├── start-frontend.sh
├── start-backend.sh
└── STARTUP_GUIDE.md       ← You are here
```

---

## System Requirements

- **Node.js:** v14.0.0 or higher
- **npm:** v6.0.0 or higher
- **MongoDB:** v4.4 or higher (local or Atlas)
- **RAM:** 2GB minimum
- **Disk Space:** 500MB free for node_modules

### Check Versions

```bash
node --version
npm --version
```

---

## Useful Commands

```bash
# Rebuild frontend
cd frontend && npm run build

# Run tests
cd frontend && npm test

# Copy environment template
cp backend/.env.example backend/.env

# Clean install
rm -rf node_modules package-lock.json
npm install

# Check if ports are available
netstat -tlnp  # Linux/Mac
netstat -ano   # Windows
```

---

## Notes

- **First Load:** May take 30+ seconds as servers start up
- **Password Reset:** Default passwords are hardcoded for demo
- **Email Notifications:** Requires SMTP configuration (Gmail, SendGrid, etc.)
- **File Uploads:** Requires Cloudinary credentials
- **Production:** Never commit `.env` files with real credentials

---

## Support

For issues, check:

1. Terminal output for error messages
2. Browser developer console (F12)
3. MongoDB connection status
4. Firewall/proxy blocking ports 3000 or 5000

---

**Created:** School Management System  
**Status:** Ready to run! 🎉
