#!/bin/bash

# BUP Smart Timetable Backend - Quick Start Script

echo "=================================="
echo "BUP Smart Timetable Backend Setup"
echo "=================================="
echo ""

# Check Python installation
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

echo "✅ Python found: $(python3 --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
pip install -r requirements.txt

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "=================================="
echo "🚀 Starting FastAPI Server..."
echo "=================================="
echo ""
echo "API will be available at: http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo "Sample CSV files: ./sample_data/"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Run the server
python3 main.py
