# Deployment Guide - BUP Smart Timetable Backend

Complete guide for deploying the AI-powered timetable backend to production.

## Table of Contents
1. [Local Development](#local-development)
2. [Deploy to Render](#deploy-to-render)
3. [Deploy to Railway](#deploy-to-railway)
4. [Deploy to Fly.io](#deploy-to-flyio)
5. [Docker Deployment](#docker-deployment)
6. [Frontend Integration](#frontend-integration)

---

## Local Development

### Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Run the server
python main.py
```

### Test
```bash
# In a new terminal, run tests
python test_api.py
```

### Access
- API: http://localhost:8000
- Docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

---

## Deploy to Render

### Step 1: Prepare Repository
1. Push your backend code to GitHub
2. Ensure `requirements.txt` and `main.py` are in the backend folder

### Step 2: Create Web Service
1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name:** `bup-timetable-backend`
   - **Environment:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Root Directory:** `backend` (if backend is in subdirectory)

### Step 3: Environment Variables
Add in Render dashboard:
```
CORS_ORIGINS=https://your-frontend.vercel.app
```

### Step 4: Deploy
- Click **"Create Web Service"**
- Wait 2-3 minutes for deployment
- Your API will be at: `https://bup-timetable-backend.onrender.com`

### Free Tier Notes
- ⚠️ Free tier spins down after 15 min of inactivity
- First request after spin-down takes ~30-60 seconds
- Consider upgrading for production use

---

## Deploy to Railway

### Step 1: Install Railway CLI
```bash
npm install -g @railway/cli
# or
curl -fsSL https://railway.app/install.sh | sh
```

### Step 2: Deploy
```bash
cd backend
railway login
railway init
railway up
```

### Step 3: Configure
1. Go to Railway dashboard
2. Add environment variables:
   ```
   CORS_ORIGINS=https://your-frontend.vercel.app
   ```

### Step 4: Get URL
```bash
railway domain
```

Your API: `https://your-app.railway.app`

### Pricing
- $5/month credit for free
- Pay per usage after that

---

## Deploy to Fly.io

### Step 1: Install Flyctl
```bash
# macOS/Linux
curl -L https://fly.io/install.sh | sh

# Windows
iwr https://fly.io/install.ps1 -useb | iex
```

### Step 2: Login & Launch
```bash
cd backend
fly auth login
fly launch
```

### Step 3: Configure
When prompted:
- **App name:** `bup-timetable-backend`
- **Region:** Choose closest to your users
- **PostgreSQL:** No (not needed for this app)
- **Redis:** No

### Step 4: Set Environment
```bash
fly secrets set CORS_ORIGINS=https://your-frontend.vercel.app
```

### Step 5: Deploy
```bash
fly deploy
```

### Step 6: Access
```bash
fly open
```

Your API: `https://bup-timetable-backend.fly.dev`

### Scaling (if needed)
```bash
fly scale count 2  # Run 2 instances
fly scale memory 512  # 512 MB RAM
```

---

## Docker Deployment

### Build & Run Locally
```bash
cd backend

# Build image
docker build -t bup-timetable-backend .

# Run container
docker run -p 8000:8000 bup-timetable-backend
```

### Using Docker Compose
```bash
docker-compose up -d
```

### Deploy to DigitalOcean/AWS/GCP

#### 1. Build & Push to Registry
```bash
# Tag image
docker tag bup-timetable-backend your-registry/bup-timetable-backend:latest

# Push to registry
docker push your-registry/bup-timetable-backend:latest
```

#### 2. Pull & Run on Server
```bash
ssh your-server

docker pull your-registry/bup-timetable-backend:latest
docker run -d -p 8000:8000 --restart always your-registry/bup-timetable-backend:latest
```

---

## Frontend Integration

### Update Frontend API URL

#### Option 1: Environment Variables (Recommended)
Create `.env` in frontend:
```env
VITE_API_URL=https://your-backend.onrender.com
```

Update frontend code:
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Use in API calls
fetch(`${API_URL}/generate`, {...})
```

#### Option 2: Direct Configuration
```typescript
const API_URL = 'https://bup-timetable-backend.onrender.com';
```

### CORS Configuration
Ensure backend allows your frontend domain:

In `main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "https://your-frontend.vercel.app",
        "https://your-frontend.netlify.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Production Checklist

### Security
- [ ] Set CORS to specific frontend URLs (not `*`)
- [ ] Add API key authentication (if handling sensitive data)
- [ ] Use HTTPS only
- [ ] Add rate limiting
- [ ] Validate all CSV inputs

### Performance
- [ ] Test with large datasets (100+ courses)
- [ ] Monitor memory usage during GA
- [ ] Consider caching timetable results
- [ ] Add request timeout handling

### Monitoring
- [ ] Set up error logging (Sentry, LogRocket)
- [ ] Monitor API response times
- [ ] Track GA performance metrics
- [ ] Set up uptime monitoring

### Optimization
- [ ] Adjust GA parameters based on dataset size:
  - Small (<50 courses): `population=50, generations=100`
  - Medium (50-100): `population=100, generations=200`
  - Large (100+): `population=200, generations=300`

---

## Testing Production API

### Health Check
```bash
curl https://your-api.com/health
```

### Upload Test Data
```bash
curl -X POST https://your-api.com/upload/departments \
  -F "file=@sample_data/departments.csv"
```

### Generate Timetable
```bash
curl -X POST "https://your-api.com/generate?population_size=100&generations=200"
```

---

## Troubleshooting

### "502 Bad Gateway" on Render
- Backend is still starting (wait 30-60s)
- Check build logs for errors
- Verify start command uses `$PORT` variable

### "CORS Error" in Frontend
- Add frontend URL to CORS origins
- Redeploy backend after changing CORS
- Check browser console for exact error

### "Timeout during Generation"
- Reduce population_size or generations
- Consider upgrading to paid tier (more CPU)
- Optimize dataset (remove unnecessary courses)

### "Module not found" Error
- Ensure all files in same directory
- Check `requirements.txt` has all dependencies
- Verify Python version (3.8+)

---

## Cost Estimates

### Free Tier Options
| Platform | Free Allowance | Limitations |
|----------|---------------|-------------|
| Render | 750 hrs/month | Spins down after 15 min |
| Railway | $5 credit/month | ~100 hours runtime |
| Fly.io | 3 VMs free | 256MB RAM each |

### Paid Recommendations
- **Render:** $7/month (always on, 512MB RAM)
- **Railway:** ~$5-10/month (usage-based)
- **Fly.io:** ~$3-5/month (256MB VM)

---

## Support

### API Documentation
- Swagger UI: `https://your-api.com/docs`
- ReDoc: `https://your-api.com/redoc`

### Logs
```bash
# Render: View in dashboard
# Railway: railway logs
# Fly.io: fly logs
# Docker: docker logs container-name
```

---

**🚀 Ready to deploy? Choose your platform and follow the guide above!**
