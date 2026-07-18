# 📋 Quick Deployment Overview

## ✨ Same Repo, Multiple Deployment Options

Your `vaibhavkardate/aura` repository contains both frontend and backend **in the same repo**.

### 🎯 Choose Your Deployment Method:

**Option 1: All-in-One Vercel** ⚡
- Single Vercel project
- Backend as serverless functions at `/api`
- Frontend at root `/`
- Easiest URL structure
- **Best for:** Simple setup, single domain

**Option 2: Two Vercel Projects** ✅  
- Two separate Vercel projects
- Both connect to same GitHub repo
- Use "Root Directory" setting
- **Best for:** Maximum reliability, independent scaling

**Option 3: Vercel + Render** 🔧
- Frontend on Vercel
- Backend on Render (traditional server)
- **Best for:** Long-running processes, WebSockets

### 📚 Complete Guide:

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for step-by-step instructions for all three options!

### Key Files:

- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Complete deployment guide with step-by-step instructions
- **[vercel.json](vercel.json)** - Optional Vercel configuration (not required if using Root Directory setting)
- **[render.yaml](render.yaml)** - Render configuration for backend
- **[frontend/.env.production](frontend/.env.production)** - Production environment template

### Steps:

1. Read [DEPLOYMENT.md](DEPLOYMENT.md)
2. Set up Neon database
3. Deploy backend (Vercel or Render)
4. Deploy frontend (Vercel)
5. Update CORS settings

**Total Time:** 15-20 minutes
**Total Cost:** $0/month

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete instructions!
