# 🚀 Aura Quick Reference Card

## Essential Commands

### 🏃 Start Application
```powershell
# Backend
.\start-backend.ps1
# OR manually:
cd backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000

# Frontend  
cd frontend
npm run dev
```

### 🧪 Run Tests
```powershell
# All tests with coverage
.\run-tests.ps1

# Quick test
cd backend
python -m pytest app/tests/ -v

# Specific test file
python -m pytest app/tests/test_api.py -v
```

### 🔍 Code Quality
```powershell
.\check-quality.ps1

# Manual checks
black app/              # Format code
flake8 app/            # Lint
mypy app/              # Type check
```

## 🔑 Environment Variables (.env)

```env
# OpenRouter (Primary - Already Configured)
OPENROUTER_API_KEY=your-openrouter-api-key-here
OPENROUTER_MODEL=openai/gpt-4o

# Database
DATABASE_URL=postgresql+asyncpg://postgres:postgrespassword@localhost:5432/aura

# App Settings
APP_ENV=development
ALLOWED_ORIGINS=http://localhost:3000
```

## 📡 API Endpoints

### Base URL
```
http://localhost:8000
```

### Documentation
```
http://localhost:8000/docs (Swagger UI)
```

### Key Endpoints
```http
POST   /api/auth                    # Create/get user
POST   /api/habits                  # Create habit profile
GET    /api/habits?email=...        # Get habits
POST   /api/logs                    # Log behavior
GET    /api/logs?email=...          # Get logs
GET    /api/stats?email=...         # Get statistics
POST   /api/chat/session            # Create chat session
POST   /api/chat/message?session_token=... # Send message
```

## 🧪 Test Quick Reference

```powershell
# All tests
pytest app/tests/ -v

# With coverage
pytest app/tests/ --cov=app --cov-report=html

# Unit tests only
pytest app/tests/test_api.py -v

# Integration tests only  
pytest app/tests/test_integration.py -v

# OpenRouter tests
pytest app/tests/test_openrouter.py -v

# Stop on first failure
pytest app/tests/ -x

# Show print statements
pytest app/tests/ -s
```

## 🎯 Testing Modes

### Casual Mode (A)
Triggers: Normal conversation, check-ins, progress tracking

Example input:
```
"I want to log my progress today"
"How can I reduce screen time?"
```

### SOS Mode (B)
Triggers: craving, relapse, giving in, can't stop, urge, overwhelmed

Example input:
```
"I'm having a massive craving right now"
"About to give in to vaping"
```

## 📊 Response Structure

```json
{
  "mode": "CASUAL" | "SOS",
  "response_text": "AI generated response",
  "guided_exercise": "Breathing instructions (SOS mode)",
  "triggers_identified": ["bored", "stressed"],
  "suggested_action": "Concrete next step",
  "safety_disclaimer": "Professional help resources (if triggered)"
}
```

## 🔄 Common Workflows

### First Time Setup
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
.\start-backend.ps1
```

### Daily Development
```powershell
# Terminal 1: Backend
.\start-backend.ps1

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Tests (when needed)
.\run-tests.ps1
```

### Before Committing
```powershell
.\check-quality.ps1
.\run-tests.ps1
git add .
git commit -m "Your message"
```

## 🐛 Debug Mode

```powershell
# Run with debug output
cd backend
python -m pytest app/tests/ -vv -s --log-cli-level=DEBUG

# Check specific test with debugger
python -m pytest app/tests/test_api.py::test_name --pdb
```

## 📝 Quick Test Examples

### Test Casual Chat
```powershell
curl -X POST "http://localhost:8000/api/chat/session" -H "Content-Type: application/json" -d "{\"email\":\"test@example.com\"}"

curl -X POST "http://localhost:8000/api/chat/message?session_token=sess_test" -H "Content-Type: application/json" -d "{\"message_text\":\"I want to reduce screen time\"}"
```

### Test SOS Chat
```powershell
curl -X POST "http://localhost:8000/api/chat/message?session_token=sess_test" -H "Content-Type: application/json" -d "{\"message_text\":\"I'm having a massive craving right now\"}"
```

## 🔒 Security Checklist

- [x] .env file in .gitignore
- [x] API keys not in source code
- [x] Production mode validation
- [x] CORS configured
- [x] Security headers enabled
- [x] Safety detection system active

## 📦 Project Structure

```
aura/
├── .env                     # Your API keys (not in git)
├── .env.example            # Template
├── .gitignore              # Security
├── README.md               # Main docs
├── TESTING.md              # Test guide
├── SUMMARY.md              # Implementation summary
├── start-backend.ps1       # Start server
├── run-tests.ps1          # Run tests
├── check-quality.ps1      # Quality checks
├── backend/
│   ├── app/
│   │   ├── services/agent.py     # AI orchestrator
│   │   ├── api/routes.py         # Endpoints
│   │   ├── tests/                # All tests
│   │   └── main.py               # FastAPI app
│   ├── requirements.txt
│   ├── pytest.ini
│   └── setup.cfg
└── frontend/
    ├── app/
    ├── components/
    └── package.json
```

## 🎯 OpenRouter Models

Change in .env:
```env
OPENROUTER_MODEL=openai/gpt-4o              # Current (best quality)
OPENROUTER_MODEL=openai/gpt-4o-mini         # Faster, cheaper
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet # More empathetic
OPENROUTER_MODEL=google/gemini-pro-1.5      # Good balance
```

## 🆘 Emergency Contacts

Built into safety system:
- National Suicide Prevention: 988
- Crisis Text Line: Text HOME to 741741

## ✅ Health Check

```powershell
# Check backend health
curl http://localhost:8000/

# Expected response:
{
  "status": "healthy",
  "app": "Aura AI Backend Engine",
  "mode": "Active"
}
```

## 📚 Documentation Links

- Main README: `README.md`
- Testing Guide: `TESTING.md`
- Implementation Summary: `SUMMARY.md`
- API Docs: `http://localhost:8000/docs`

---

**Keep this card handy for quick reference! 📌**
