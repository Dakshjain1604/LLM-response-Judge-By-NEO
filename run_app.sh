#!/bin/bash

set -e

echo "================================================"
echo "Neo LLM Judge - Docker Cleanup & Startup"
echo "================================================"
echo ""

PROJECT_NAME="llmjudge"

echo "Step 1: Stopping all running containers..."
docker-compose down 2>/dev/null || true
echo "✓ Containers stopped"
echo ""

echo "Step 2: Removing corrupted containers..."
CONTAINERS_TO_REMOVE=(
    "${PROJECT_NAME}_backend_1"
    "${PROJECT_NAME}_frontend_1"
    "${PROJECT_NAME}_db-init_1"
)

for container in "${CONTAINERS_TO_REMOVE[@]}"; do
    if docker ps -a --format '{{.Names}}' | grep -q "^${container}$"; then
        echo "  Removing ${container}..."
        docker rm -f "${container}" 2>/dev/null || true
    fi
done
echo "✓ Corrupted containers removed"
echo ""

echo "Step 3: Pruning dangling images to prevent ContainerConfig errors..."
docker image prune -f > /dev/null 2>&1
echo "✓ Dangling images cleaned"
echo ""

echo "Step 4: Building and starting services..."
echo "  Backend will be available at: http://localhost:8000"
echo "  Frontend will be available at: http://localhost:5173"
echo "  API docs will be available at: http://localhost:8000/docs"
echo ""

docker-compose up --build

echo ""
echo "================================================"
echo "Application stopped. Run './run_app.sh' to restart."
echo "================================================"