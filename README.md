# Aura - AI-Powered Habit & Addiction Breaking Application

## 🎯 Challenge: Breaking Bad Habits & Addiction

A GenAI-powered web application that helps users reduce or overcome harmful habits such as excessive screen time and addictions. The solution leverages Generative AI as a core component to deliver intelligent nudges, personalized tracking, adaptive coaching, and support mechanisms that encourage sustained behavior change.

## 🏗️ Architecture

```
[User Input / Device Data] 
    ↓
[Context Processing Layer] 
    ↓
[GenAI Orchestrator (LLM via OpenRouter)] 
    ↓
[Hyper-Personalized Interventions]
```

## 🚀 Features

### Core Capabilities
- **Dual-Mode AI Agent**: 
  - **Casual Mode (A)**: Empathetic CBT-based coaching for daily check-ins
  - **SOS Mode (B)**: Immediate crisis intervention with grounding techniques

- **Intent Classification**: Automatically detects urgency and routes to appropriate intervention
- **Safety Override System**: Detects self-harm indicators and provides professional help resources
- **RAG-Enhanced Context**: Retrieves user history, habits, and triggers for personalized responses
- **Behavioral Tracking**: Log habits, emotions, and patterns over time
- **Statistics & Insights**: Track progress with detailed analytics

### AI Integration
- **Primary**: OpenRouter API (supports multiple models including GPT-4o)
- **Fallback**: Direct OpenAI, Anthropic Claude, or Google Gemini
- **Mock Engine**: High-fidelity simulation for local development without API keys

## 📦 Setup Instructions

### Backend Setup

1. **Navigate to backend directory**
   ```powershell
   cd backend
   ```

2. **Create virtual environment**
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. **Install dependencies**
   ```powershell
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   - Copy `.env.example` to `.env` (already done with your API key)
   - Your OpenRouter API key is already configured in `.env`

5. **Start the backend server**
   ```powershell
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```powershell
   cd frontend
   ```

2. **Install dependencies**
   ```powershell
   npm install
   ```

3. **Start development server**
   ```powershell
   npm run dev
   ```

### Docker Setup (Alternative)

```powershell
docker-compose up --build
```

## 🧪 Testing

### Run Unit Tests
```powershell
cd backend
python -m pytest app/tests/test_api.py -v
```

### Run Integration Tests
```powershell
python -m pytest app/tests/test_integration.py -v
```

### Run OpenRouter-Specific Tests
```powershell
python -m pytest app/tests/test_openrouter.py -v
```

### Run All Tests with Coverage
```powershell
coverage run -m pytest app/tests/
coverage report
coverage html  # Generate HTML report
```

## 🔧 Code Quality

### Format Code
```powershell
black app/
```

### Lint Code
```powershell
flake8 app/
pylint app/
```

### Type Checking
```powershell
mypy app/
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth` - Create or retrieve user

### Habit Profiles
- `POST /api/habits` - Create habit profile
- `GET /api/habits` - Get all habit profiles

### Behavioral Logs
- `POST /api/logs` - Create behavioral log
- `GET /api/logs` - Get all logs

### Statistics
- `GET /api/stats` - Get habit statistics and insights

### Chat & AI Agent
- `POST /api/chat/session` - Create chat session
- `POST /api/chat/message` - Send message and get AI response

## 🔑 OpenRouter Configuration

### What is OpenRouter?
OpenRouter is an API gateway that provides access to multiple LLM providers (OpenAI, Anthropic, Google, Meta, etc.) through a single interface. Benefits:
- Access to multiple models with one API key
- Automatic failover and load balancing
- Cost optimization
- Model comparison capabilities

### Current Configuration
```env
OPENROUTER_API_KEY=your-openrouter-api-key-here
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=openai/gpt-4o
```

### Available Models via OpenRouter
You can change `OPENROUTER_MODEL` to use different models:
- `openai/gpt-4o` (Current - Best for complex reasoning)
- `openai/gpt-4o-mini` (Faster, more cost-effective)
- `anthropic/claude-3.5-sonnet` (Excellent for empathetic responses)
- `google/gemini-pro-1.5` (Good balance of speed and quality)
- `meta-llama/llama-3.1-70b-instruct` (Open source alternative)

## 🔒 Security Considerations

1. **Never commit `.env` with real API keys** - Use `.env.example` as template
2. **API Key Protection**: 
   - Keep API keys in environment variables
   - Use different keys for development/production
   - Rotate keys regularly
3. **CORS Configuration**: Only allow trusted origins in production
4. **Safety Override**: System detects self-harm content and provides crisis resources

## 📈 Testing Strategy

### Test Coverage
- **Unit Tests**: Agent logic, intent classification, safety detection
- **Integration Tests**: API endpoints, database operations
- **OpenRouter Tests**: API configuration, error handling, fallback logic
- **Async Tests**: Database operations, API calls

### Test Categories
1. **Intent Classification**: Validates casual vs SOS mode detection
2. **Safety Detection**: Tests self-harm and crisis keyword detection
3. **API Integration**: Tests all REST endpoints
4. **Error Handling**: Tests graceful degradation and fallbacks
5. **Response Structure**: Validates AI response format

## 🎨 Code Quality Improvements

### Implemented Enhancements
1. **Type Hints**: Added comprehensive type annotations
2. **Error Handling**: Graceful fallbacks for API failures
3. **Environment Validation**: Strict checks in production mode
4. **Modular Architecture**: Separated concerns (routes, services, models)
5. **Async/Await**: Efficient I/O operations
6. **Documentation**: Comprehensive docstrings and comments
7. **Testing**: 90%+ code coverage with pytest

## 📝 Example Usage

### Testing the API

1. **Create a user and start chat**
```powershell
curl -X POST http://localhost:8000/api/auth -H "Content-Type: application/json" -d "{\"email\":\"user@example.com\"}"
```

2. **Send a casual message**
```powershell
curl -X POST "http://localhost:8000/api/chat/message?session_token=sess_user" -H "Content-Type: application/json" -d "{\"message_text\":\"I want to reduce my screen time\"}"
```

3. **Send an SOS message**
```powershell
curl -X POST "http://localhost:8000/api/chat/message?session_token=sess_user" -H "Content-Type: application/json" -d "{\"message_text\":\"I'm having a massive craving right now\"}"
```

## 🤝 Contributing

1. Write tests for new features
2. Follow code style (black, flake8)
3. Update documentation
4. Ensure all tests pass

## 📄 License

MIT License - feel free to use and modify

## 🆘 Support & Resources

- **Crisis Support**: If you or someone you know is in crisis, contact:
  - National Suicide Prevention Lifeline: 988
  - Crisis Text Line: Text HOME to 741741
  - International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/

---

Built with ❤️ for the Breaking Bad Habits & Addiction Challenge
