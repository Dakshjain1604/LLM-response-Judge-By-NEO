#!/bin/bash

echo "================================================"
echo "Neo LLM Judge - Quick Start"
echo "================================================"
echo ""

if command -v docker-compose &> /dev/null; then
    echo "✓ Docker Compose detected"
    echo ""
    echo "Starting services with Docker Compose..."
    echo "Backend will be available at: http://localhost:8000"
    echo "Frontend will be available at: http://localhost:5173"
    echo "API docs will be available at: http://localhost:8000/docs"
    echo ""
    docker-compose up --build
else
    echo "✗ Docker Compose not found"
    echo ""
    echo "Please install Docker and Docker Compose, or run services manually:"
    echo ""
    echo "Backend:"
    echo "  cd backend"
    echo "  python3 -m venv venv"
    echo "  source venv/bin/activate"
    echo "  pip install -r requirements.txt"
    echo "  uvicorn main:app --reload --host 0.0.0.0 --port 8000"
    echo ""
    echo "Frontend:"
    echo "  cd frontend"
    echo "  npm install"
    echo "  npm run dev"
fi