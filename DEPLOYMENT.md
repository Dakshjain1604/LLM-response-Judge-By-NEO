# Deployment Guide - Neo LLM Judge

This guide covers deploying the Neo LLM Judge application to various cloud platforms.

## Table of Contents
- [Quick Deploy (One-Click)](#quick-deploy-one-click)
- [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
- [Backend Deployment (Railway)](#backend-deployment-railway)
- [Backend Deployment (Render)](#backend-deployment-render)
- [Docker Deployment](#docker-deployment)
- [Environment Variables](#environment-variables)

---

## Quick Deploy (One-Click)

### Deploy Frontend to Vercel
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/neo-llm-judge&project-name=neo-llm-judge-frontend&root-directory=frontend)

### Deploy Backend to Railway
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/yourusername/neo-llm-judge&plugins=postgresql&envs=ANTHROPIC_API_KEY,OPENAI_API_KEY,GEMINI_API_KEY,CORS_ORIGINS)

---

## Frontend Deployment (Vercel)

### Prerequisites
- Vercel account (free tier available)
- GitHub repository with your code

### Steps

1. **Push code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Import to Vercel:**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Configure project:
     - **Framework Preset:** Vite
     - **Root Directory:** `frontend`
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`

3. **Set Environment Variables:**
   ```
   ```
   VITE_API_URL=https://your-backend-url.railway.app
   VITE_DEMO_MODE=false
   ```
   ```

4. **Deploy:**
   - Click "Deploy"
   - Wait for build to complete (~2 minutes)
   - Your app will be live at `https://your-project.vercel.app`

### Custom Domain (Optional)
1. Go to Project Settings > Domains
2. Add your custom domain
3. Follow DNS configuration instructions

---

## Backend Deployment (Railway)

### Prerequisites
- Railway account (free tier: $5 credit/month)
- GitHub repository

### Steps

1. **Create new project:**
   - Go to https://railway.app/new
   - Select "Deploy from GitHub repo"
   - Choose your repository

2. **Configure service:**
   - **Root Directory:** `backend`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`

3. **Add PostgreSQL (Optional):**
   - Click "New" > "Database" > "PostgreSQL"
   - Railway will provide `DATABASE_URL` automatically

4. **Set Environment Variables:**
   ```
   ```
   ANTHROPIC_API_KEY=your_key_here
   OPENAI_API_KEY=your_key_here
   GEMINI_API_KEY=your_key_here
   OLLAMA_BASE_URL=http://localhost:11434
   DATABASE_URL=sqlite:///./evaluations.db
   CORS_ORIGINS=https://your-frontend.vercel.app,http://localhost:5173
   API_RATE_LIMIT=100
   LOG_LEVEL=INFO
   ```
   ```

5. **Deploy:**
   - Railway automatically deploys on push to main branch
   - Check logs for any errors
   - Your API will be live at `https://your-project.railway.app`

### Custom Domain (Optional)
1. Go to Settings > Domains
2. Add custom domain
3. Update CORS_ORIGINS to include new domain

---

## Backend Deployment (Render)

### Prerequisites
- Render account (free tier available)
- GitHub repository

### Steps

1. **Create new Web Service:**
   - Go to https://dashboard.render.com/new/web
   - Connect your GitHub repository
   - Configure:
     - **Name:** neo-llm-judge-backend
     - **Root Directory:** `backend`
     - **Runtime:** Python 3
     - **Build Command:** `pip install -r requirements.txt`
     - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`

2. **Set Environment Variables:**
   Add all variables from `.env.example`:
   ```
   ```
   ANTHROPIC_API_KEY=your_key_here
   OPENAI_API_KEY=your_key_here
   GEMINI_API_KEY=your_key_here
   DATABASE_URL=sqlite:///./evaluations.db
   CORS_ORIGINS=https://your-frontend.vercel.app
   API_RATE_LIMIT=100
   ```
   ```

3. **Deploy:**
   - Click "Create Web Service"
   - Wait for initial deployment (~5 minutes)
   - Service will be available at `https://your-service.onrender.com`

### Database Setup (Optional)
For production, consider using Render's PostgreSQL:
1. Create new PostgreSQL database
2. Copy connection string
3. Update `DATABASE_URL` environment variable

---

## Docker Deployment

### Deploy to Any Platform Supporting Docker

#### DigitalOcean App Platform

1. **Create new app:**
   - Go to Apps > Create App
   - Choose GitHub repository
   - Add two components:
     - **Frontend:** Dockerfile in `frontend/`
     - **Backend:** Dockerfile in `backend/`

2. **Configure:**
   - Set environment variables for both services
   - Configure health checks
   - Set up custom domains

#### AWS ECS (Elastic Container Service)

1. **Build and push images:**
   ```bash
   # Backend
   docker build -t neo-llm-judge-backend ./backend
   docker tag neo-llm-judge-backend:latest <your-ecr-repo>/backend:latest
   docker push <your-ecr-repo>/backend:latest

   # Frontend
   docker build -t neo-llm-judge-frontend ./frontend
   docker tag neo-llm-judge-frontend:latest <your-ecr-repo>/frontend:latest
   docker push <your-ecr-repo>/frontend:latest
   ```

2. **Create ECS task definitions** for both services

3. **Configure ALB** (Application Load Balancer) for routing

4. **Set up ECS services** with auto-scaling

#### Google Cloud Run

1. **Build and push to GCR:**
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT-ID/neo-llm-judge-backend ./backend
   gcloud builds submit --tag gcr.io/PROJECT-ID/neo-llm-judge-frontend ./frontend
   ```

2. **Deploy:**
   ```bash
   gcloud run deploy backend --image gcr.io/PROJECT-ID/neo-llm-judge-backend --platform managed
   gcloud run deploy frontend --image gcr.io/PROJECT-ID/neo-llm-judge-frontend --platform managed
   ```

---

## Environment Variables

### Backend Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | No* | - | Anthropic Claude API key |
| `OPENAI_API_KEY` | No* | - | OpenAI GPT-4 API key |
| `GEMINI_API_KEY` | No* | - | Google Gemini API key |
| `OLLAMA_BASE_URL` | No | `http://localhost:11434` | Ollama server URL |
| `DATABASE_URL` | Yes | `sqlite:///./evaluations.db` | Database connection string |
| `DEMO_MODE` | No | `false` | Enable demo mode |
| `CORS_ORIGINS` | Yes | `http://localhost:5173` | Allowed CORS origins (comma-separated) |
| `API_RATE_LIMIT` | No | `100` | API rate limit per minute |
| `LOG_LEVEL` | No | `INFO` | Logging level |

*At least one LLM provider API key is required for real evaluation mode.

### Frontend Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_URL` | Yes | `http://localhost:8000` | Backend API URL |
| `VITE_DEMO_MODE` | No | `false` | Enable demo mode |

---

## Health Checks

### Backend Health Endpoint
```
```
GET /health
```
```

Response:
```json
{
  "status": "healthy",
  "demo_mode": false
}
```

Configure your platform's health check to use this endpoint.

---

## SSL/HTTPS

### Vercel (Frontend)
- Automatic SSL with Let's Encrypt
- No configuration needed

### Railway (Backend)
- Automatic SSL for Railway domains
- Custom domains require DNS configuration

### Render (Backend)
- Automatic SSL for all domains
- Custom domains supported with DNS setup

---

## Scaling Considerations

### Frontend (Static)
- Vercel CDN handles global distribution
- No manual scaling needed
- Supports high traffic out of the box

### Backend (API)
- **Free Tier:** Single instance, sufficient for demos
- **Production:**
  - Railway: Scale to multiple instances via dashboard
  - Render: Enable auto-scaling in service settings
  - Docker: Use orchestration (Kubernetes, ECS) for auto-scaling

### Database
- **Development:** SQLite (included)
- **Production:** PostgreSQL recommended
  - Railway: Built-in PostgreSQL
  - Render: Managed PostgreSQL available
  - AWS: RDS PostgreSQL

---

## Monitoring

### Recommended Tools
- **Vercel Analytics:** Built-in frontend analytics
- **Railway Logs:** Real-time backend logs
- **Sentry:** Error tracking (optional)
- **Grafana:** Custom metrics (optional)

### Key Metrics to Monitor
- API response times
- Evaluation success/failure rates
- LLM provider API usage
- Database connection pool
- Memory and CPU usage

---

## Troubleshooting Deployment

### Build Fails

**Frontend:**
```bash
# Test build locally
cd frontend
npm install
npm run build
```

**Backend:**
```bash
# Test locally
cd backend
pip install -r requirements.txt
python -c "import app.api.routes"
```

### CORS Errors
- Ensure `CORS_ORIGINS` includes your frontend URL
- Check protocol (http vs https)
- Verify no trailing slashes

### Database Connection Issues
- Verify `DATABASE_URL` format
- Check network security groups
- Ensure database is accessible from backend

### API Key Validation Fails
- Test keys locally first
- Check for whitespace in environment variables
- Verify provider account has access to specified models

---

## Cost Estimates

### Free Tier Deployment

**Vercel (Frontend):**
- Free for personal projects
- 100GB bandwidth/month
- Unlimited deployments

**Railway (Backend):**
- $5 credit/month (free tier)
- Estimated usage: 500 hours (~$5/month)
- Sufficient for demos and small projects

**Render (Backend):**
- Free tier available (sleeps after inactivity)
- Not recommended for production

**Total:** $0-5/month for demo/development

### Production Deployment

**Estimated monthly costs:**
- Frontend (Vercel Pro): $20/month
- Backend (Railway Pro): $20-50/month
- Database (Managed PostgreSQL): $15-50/month
- LLM API costs: Variable (pay-per-use)

**Total:** $55-120/month + LLM usage

---

## Support

For deployment issues:
1. Check platform-specific documentation
2. Review logs for error messages
3. Test locally with production environment variables
4. Open an issue on GitHub with deployment logs

---

**Happy Deploying! 🚀**