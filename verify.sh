#!/bin/bash

echo "========================================"
echo "Neo LLM Judge - Verification Script"
echo "========================================"
echo ""

ERRORS=0
WARNINGS=0

# Check data files
echo "1. Checking data assets..."
if [ -f "data/sample_responses.json" ]; then
    COUNT=$(python3 -c "import json; print(len(json.load(open('data/sample_responses.json'))))" 2>/dev/null)
    if [ "$COUNT" = "100" ]; then
        echo "   ✓ sample_responses.json: $COUNT Q&A pairs"
    else
        echo "   ⚠ sample_responses.json: Expected 100, found $COUNT"
        WARNINGS=$((WARNINGS+1))
    fi
else
    echo "   ✗ sample_responses.json missing"
    ERRORS=$((ERRORS+1))
fi

if [ -f "data/demo_results.json" ]; then
    COUNT=$(python3 -c "import json; print(len(json.load(open('data/demo_results.json'))))" 2>/dev/null)
    if [ "$COUNT" = "20" ]; then
        echo "   ✓ demo_results.json: $COUNT pre-evaluated responses"
    else
        echo "   ⚠ demo_results.json: Expected 20, found $COUNT"
        WARNINGS=$((WARNINGS+1))
    fi
else
    echo "   ✗ demo_results.json missing"
    ERRORS=$((ERRORS+1))
fi

# Check backend
echo ""
echo "2. Checking backend structure..."
BACKEND_FILES=(
    "backend/main.py"
    "backend/requirements.txt"
    "backend/Dockerfile"
    "backend/app/api/routes.py"
    "backend/app/llm/anthropic_client.py"
    "backend/app/llm/openai_client.py"
    "backend/app/llm/gemini_client.py"
    "backend/app/llm/ollama_client.py"
)

for file in "${BACKEND_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✓ $file"
    else
        echo "   ✗ $file missing"
        ERRORS=$((ERRORS+1))
    fi
done

# Check frontend
echo ""
echo "3. Checking frontend structure..."
FRONTEND_FILES=(
    "frontend/package.json"
    "frontend/Dockerfile"
    "frontend/src/App.jsx"
    "frontend/src/components/SettingsPage.jsx"
    "frontend/src/components/RubricBuilder.jsx"
    "frontend/src/components/ResultsDashboard.jsx"
)

for file in "${FRONTEND_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✓ $file"
    else
        echo "   ✗ $file missing"
        ERRORS=$((ERRORS+1))
    fi
done

# Check documentation
echo ""
echo "4. Checking documentation..."
DOC_FILES=("README.md" "DEPLOYMENT.md" "LICENSE")

for file in "${DOC_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✓ $file"
    else
        echo "   ✗ $file missing"
        ERRORS=$((ERRORS+1))
    fi
done

# Check Docker configuration
echo ""
echo "5. Checking Docker configuration..."
if [ -f "docker-compose.yml" ]; then
    echo "   ✓ docker-compose.yml"
    if command -v docker-compose &> /dev/null || command -v docker &> /dev/null; then
        echo "   ✓ Docker available"
    else
        echo "   ⚠ Docker not installed"
        WARNINGS=$((WARNINGS+1))
    fi
else
    echo "   ✗ docker-compose.yml missing"
    ERRORS=$((ERRORS+1))
fi

# Summary
echo ""
echo "========================================"
echo "VERIFICATION SUMMARY"
echo "========================================"
echo "Errors: $ERRORS"
echo "Warnings: $WARNINGS"
echo ""

if [ $ERRORS -eq 0 ]; then
    echo "✅ ALL CHECKS PASSED!"
    echo ""
    echo "Next steps:"
    echo "1. Configure API key: Edit backend/.env"
    echo "2. Start services: docker-compose up --build"
    echo "3. Access frontend: http://localhost:5173"
    echo "4. Access API docs: http://localhost:8000/docs"
    exit 0
else
    echo "❌ VERIFICATION FAILED"
    echo "Please fix the errors above"
    exit 1
fi