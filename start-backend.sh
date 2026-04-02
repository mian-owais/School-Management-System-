#!/bin/bash
# Start Backend Server Only

echo ""
echo "========================================"
echo " Backend Server Starting..."
echo "========================================"
echo ""
echo "URL: http://localhost:5000/api"
echo ""

cd "$(dirname "$0")/backend" || exit 1

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Create/verify .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file with defaults..."
    echo "Please edit .env with your actual MongoDB, Cloudinary, and Email credentials!"
    cat > .env << 'EOF'
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/school-management
JWT_SECRET=your_jwt_secret_key_here_change_in_production
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret  
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_email_password
EOF
fi

echo ""
echo "Starting development server..."
echo "Press Ctrl+C to stop the server."
echo ""

npm run dev
