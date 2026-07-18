# 🚀 Aura Deployment Guide

## 📦 Monorepo Deployment Strategy

Your app has both frontend and backend in **one GitHub repository** (`vaibhavkardate/aura`).

### Three Deployment Options:

| Option | Description | Complexity | Speed | Setup |
|--------|-------------|------------|-------|-------|
| **Option 1: All-in-One Vercel** | Single project, backend as serverless | ⭐⭐⭐⭐ Simple | ⚡ Fast | 10 min |
| **Option 2: Two Vercel Projects** | Separate projects for frontend/backend | ⭐⭐⭐⭐⭐ Easiest | ⚡ Fast | 15 min |
| **Option 3: Vercel + Render** | Frontend on Vercel, Backend on Render | ⭐⭐⭐ Moderate | 🐌 Slow start | 20 min |

---

## Option 1: All-in-One Vercel (Single Project) ⚡

Deploy everything together! Backend runs as Vercel Serverless Functions.

### Prerequisites
Your repo already has:
- ✅ `vercel.json` - Configured for monorepo deployment  
- ✅ `backend/vercel_app.py` - Serverless adapter using Mangum
- ✅ `mangum` in requirements.txt

### Steps:

#### 1. Set Up Database (Neon)

1. Go to [neon.tech](https://neon.tech) and sign up
2. Create project "aura"
3. Copy connection string and convert:
   - From: `postgresql://user:pass@host.neon.tech/aura`
   - To: `postgresql+asyncpg://user:pass@host.neon.tech/aura?sslmode=require`

#### 2. Deploy to Vercel (Everything Together!)

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New..." → "Project"
3. Import `vaibhavkardate/aura`
4. Configure:
   - **Project Name**: `aura`
   - **Framework Preset**: Other
   - **Root Directory**: `.` (leave as root - **important!**)
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Output Directory**: `frontend/.next`

5. Add Environment Variables:
   ```
   DATABASE_URL=postgresql+asyncpg://user:pass@host.neon.tech/aura?sslmode=require
   OPENROUTER_API_KEY=<your-key>
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   OPENROUTER_MODEL=openai/gpt-4o
   APP_ENV=production
   ALLOWED_ORIGINS=*
   NEXT_PUBLIC_API_URL=/api
   ```

6. Deploy!

**How it works:**
- Frontend: Deployed to `/` 
- Backend API: Available at `/api/*` (serverless functions)
- Both in one project, one URL!

**Result:** Your app is live at `https://aura-yourname.vercel.app`

---

## Option 2: Two Vercel Projects (Most Reliable) ✅

#### Step 1: Set Up Database First

1. Go to [neon.tech](https://neon.tech)
2. Sign up with GitHub
3. Create a new project named "aura"
4. Copy the connection string
5. **Important**: Change `postgresql://` to `postgresql+asyncpg://`
   - Example: `postgresql+asyncpg://user:pass@ep-xxx.neon.tech/aura?sslmode=require`
6. Keep this handy for Step 2

**Free Tier:** 0.5 GB storage, always-on

---

#### Step 2: Deploy Backend to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click "Add New..." → "Project"
4. Select your **existing `vaibhavkardate/aura` repository** (same repo!)
5. Configure:
   - **Project Name**: `aura-backend`
   - **Framework Preset**: Other
   - **Root Directory**: `backend` ⬅️ **This tells Vercel to only deploy the backend folder**
   - **Build Command**: (leave empty)
   - **Output Directory**: (leave empty)
3: Deploy Frontend to Vercel

1. In Vercel, click "Add New..." → "Project"
2. Select the **same `vaibhavkardate/aura` repository again** (yes, same repo!)
3. Configure:
   - **Project Name**: `aura-frontend`
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend` ⬅️ **This tells Vercel to only deploy the frontend folder**
   ALLOWED_ORIGINS=*
   ```

7. Click "Deploy"
8. Copy your backend URL: `https://aura-backend.vercel.app`

#### Step 2: Deploy Frontend to Vercel

1. In Vercel, click "Add New..." → "Project"
2. Import the same `vaibhavkardate/aura` repository again
3. Configure:
   - **Project Name**: `aura-frontend`
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

4. Add Environment Variable:
   ```
   NEXT_PUBLIC_API_URL=https://aura-backend.vercel.app
   ```

5. Click "Deploy"
6. Your app will be live at: `https://aura-frontend.vercel.app`

#### Step 4: Update Backend CORS

Go back to your **backend project** on Vercel:
1. Settings → Environment Variables
2. Edit `ALLOWED_ORIGINS`
3. Set to: `https://aura-frontend.vercel.app` (use your actual frontend URL)
4. Redeploy from Deployments tab

**🎉 Done! Your app is live at `https://aura-frontend.vercel.app`**

---

### How This Works

```
GitHub Repo: vaibhavkardate/aura
│
├── backend/          ← Vercel Project 1 reads only this
│   ├── app/
│   ├── requirements.txt
│   └── ...
│
└── frontend/         ← Vercel Project 2 reads only this
    ├── app/Vercel Frontend + Render Backend

Use different providers if you prefer. **Same GitHub repo approach!**

**Stack:**
- Frontend: Vercel
- Backend: Render (750 hrs/month, sleeps after 15 min)
- Database: Neon

#### 1. Set Up Database (Neon)

Follow Step 1 from Option 1 above.

---

#5. **Important**: Convert to async format: `postgresql+asyncpg://user:pass@host.neon.tech/aura?sslmode=require`

**Free Tier:**
- 0.5 GB storage
- Always-on (no sleep)
- Generous compute hours

---

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Select your **`vaibhavkardate/aura` repository** (same repo!)
5. Configure:
   - **Name**: `aura-backend`
   - **Region**: Singapore (or closest to you)
   - **Root Directory**: `backend` ⬅️ **Render will only look in this folder**
   - **Region**: Singapore (or closest to you)
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Free

6. Add Environment Variables (in Render dashboard):
   ```
   DATABASE_URL=<your-neon-connection-string-with-asyncpg>
   OPENROUTER_API_KEY=<your-openrouter-api-key>
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   OPENROUTER_MODEL=openai/gpt-4o
   APP_ENV=production
   ALLOWED_ORIGINS=https://aura-your-project.vercel.app
   ```

7. Click "Create Web Service"
8. Wait 5-10 minutes for deployment
9. Copy your backend URL: `https://aura-backend.onrender.com`

**Free Tier Limitations:**
- Sleeps after 15 minutes of inactivity (takes ~30s to wake up)
- 750 hours/month (plenty for personal use)

---

#### 3. Frontend - Vercel (Next.js)

**Steps:**
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click "Add New..." → "Project"
4. Import `vaibhavkardate/aura` repository
5. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

6. Add Environment Variable:
   ```
   NEXT_PUBLIC_API_URL=https://aura-backend.onrender.com
   ```

7. Click "Deploy"
8. Wait 2-3 minutes
9. You'll get a URL like: `https://aura-your-project.vercel.app`

**Free Tier:**
- Unlimited deployments
- 100 GB bandwidth/month
- Automatic HTTPS
- Fast global CDN

---

#### 4. Update CORS Settings (Option 2 Only)

After getting your Vercel URL, go back to Render:
1. Go to your backend service on Render
2. Environment → Edit `ALLOWED_ORIGINS`
3. Update to: `https://aura-your-project.vercel.app`
4. Save (will auto-redeploy)

---

## 🔧 Local Development

Keep using Docker Compose for local development:
```bash
docker-compose up
```

---

## 📝 Important Notes

### Backend Configuration
- The backend needs `requirements.txt` in the `backend/` folder
- Make sure FastAPI is using `$PORT` environment variable (Render provides this)
- Database schema will be created automatically on first run

### Frontend Configuration
- Make sure `NEXT_PUBLIC_API_URL` is used in your API calls
- Update any hardcoded `http://localhost:8000` references

### Database Migration
- Neon provides automatic backups on free tier
- Can import schema using: `psql <neon-connection-string> < backend/app/db/schema.sql`

---

## 🌐 Final URLs

After deployment, you'll have:
- **Frontend**: `https://aura-yourname.vercel.app` (your public URL ✨)
- **Backend API**: `https://aura-backend.onrender.com/docs` (API documentation)
- **Database**: Managed by Neon (private)

Share the Vercel URL with anyone to let them access your app!

---

## 🆘 Troubleshooting

**Backend won't start:**
- Check Render logs for errors
- Verify DATABASE_URL format includes `postgresql+asyncpg://`
- Ensure all required env vars are set

**Frontend can't connect to backend:**
- Check CORS settings in backend
- Verify NEXT_PUBLIC_API_URL is correct
- Check browser console for errors

**Database connection errors:**
- Verify Neon connection string is correct
- Add `?sslmode=require` at the end
- Check if Neon project is active

---

## 💰 Cost Breakdown

**Total: $0/month** 🎉
- Neon: Free forever (0.5GB limit)
- Render: Free (sleeps after 15 min)
- Vercel: Free (100GB bandwidth)
