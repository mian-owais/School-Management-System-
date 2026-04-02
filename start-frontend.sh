#!/bin/bash
# Start Frontend Server Only

echo ""
echo "========================================"
echo " Frontend Server Starting..."
echo "========================================"
echo ""
echo "URL: http://localhost:3000"
echo ""

cd "$(dirname "$0")/frontend" || exit 1

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Create/verify .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

echo ""
echo "Starting development server..."
echo "Press Ctrl+C to stop the server."
echo ""

npm start
