# Testing Guide for Aura

This guide covers all testing aspects of the Aura AI-powered habit breaking application.

## 📋 Table of Contents
- [Quick Start](#quick-start)
- [Test Structure](#test-structure)
- [Running Tests](#running-tests)
- [Test Categories](#test-categories)
- [Writing New Tests](#writing-new-tests)
- [Coverage Reports](#coverage-reports)
- [Continuous Integration](#continuous-integration)

## 🚀 Quick Start

### Setup Testing Environment

1. **Activate virtual environment**
   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   ```

2. **Install test dependencies**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Run all tests**
   ```powershell
   # From project root
   .\run-tests.ps1
   
   # Or manually
   cd backend
   python -m pytest app/tests/ -v
   ```

## 📁 Test Structure

```
backend/app/tests/
├── test_api.py           # Unit tests for agent logic
├── test_integration.py   # API endpoint integration tests
└── test_openrouter.py    # OpenRouter-specific tests
```

## 🧪 Running Tests

### Run All Tests
```powershell
python -m pytest app/tests/ -v
```

### Run Specific Test File
```powershell
# Unit tests only
python -m pytest app/tests/test_api.py -v

# Integration tests only
python -m pytest app/tests/test_integration.py -v

# OpenRouter tests only
python -m pytest app/tests/test_openrouter.py -v
```

### Run Specific Test Class
```powershell
python -m pytest app/tests/test_api.py::TestAuraBehavioralAgent -v
```

### Run Specific Test Method
```powershell
python -m pytest app/tests/test_api.py::TestAuraBehavioralAgent::test_intent_classification_casual -v
```

### Run with Coverage
```powershell
python -m pytest app/tests/ --cov=app --cov-report=html --cov-report=term-missing
```

### Run with Detailed Output
```powershell
python -m pytest app/tests/ -vv -s
```

## 📊 Test Categories

### 1. Unit Tests (`test_api.py`)

Tests core agent logic without external dependencies.

**Test Classes:**
- `TestAuraBehavioralAgent`: Core agent functionality
  - Intent classification (Casual vs SOS mode)
  - Safety risk detection
  - Mock response generation
  - Trigger identification

- `TestAgentConfiguration`: Configuration handling
  - Environment variable loading
  - Production mode validation
  - API key priority

**Example:**
```python
def test_intent_classification_casual(self):
    """Tests that normal check-ins default to Casual Mode"""
    inputs = [
        "I want to log my progress today.",
        "I'm feeling alright."
    ]
    for user_input in inputs:
        mode = self.orchestrator.classify_intent(user_input)
        self.assertEqual(mode, "A")
```

### 2. Integration Tests (`test_integration.py`)

Tests API endpoints with database integration.

**Test Classes:**
- `TestAuthEndpoints`: User authentication
- `TestHabitEndpoints`: Habit profile management
- `TestBehavioralLogEndpoints`: Behavioral logging
- `TestStatsEndpoints`: Statistics and insights
- `TestChatEndpoints`: AI chat functionality

**Example:**
```python
@pytest.mark.asyncio
async def test_create_habit_profile(self, client: AsyncClient):
    """Test creating a habit profile"""
    response = await client.post(
        "/api/habits",
        params={"email": "test@example.com"},
        json={
            "target_habit": "Screen Time",
            "core_triggers": ["boredom", "stress"],
            "daily_goal_minutes": 120
        }
    )
    assert response.status_code == 200
```

### 3. OpenRouter Tests (`test_openrouter.py`)

Tests OpenRouter API integration and configuration.

**Test Classes:**
- `TestOpenRouterIntegration`: OpenRouter configuration
- `TestAPIKeyPriority`: API key priority logic
- `TestResponseValidation`: Response structure validation

**Example:**
```python
@patch.dict(os.environ, {"OPENROUTER_API_KEY": "test-key"})
def test_openrouter_configuration(self):
    """Test OpenRouter configuration loading"""
    agent = BehavioralAgentOrchestrator()
    self.assertEqual(agent.openrouter_key, "test-key")
```

## ✍️ Writing New Tests

### Unit Test Template

```python
import unittest
from app.services.agent import BehavioralAgentOrchestrator

class TestNewFeature(unittest.TestCase):
    def setUp(self):
        """Set up test fixtures"""
        self.orchestrator = BehavioralAgentOrchestrator()

    def test_feature_behavior(self):
        """Test description"""
        # Arrange
        input_data = "test input"
        
        # Act
        result = self.orchestrator.some_method(input_data)
        
        # Assert
        self.assertEqual(result, expected_value)
```

### Integration Test Template

```python
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_new_endpoint(client: AsyncClient):
    """Test description"""
    # Arrange
    test_data = {"key": "value"}
    
    # Act
    response = await client.post("/api/endpoint", json=test_data)
    
    # Assert
    assert response.status_code == 200
    data = response.json()
    assert data["key"] == "value"
```

### Async Test Template

```python
import asyncio

async def test_async_feature(self):
    """Test async functionality"""
    result = await self.orchestrator.async_method()
    self.assertIsNotNone(result)

# Run with:
# asyncio.run(test_instance.test_async_feature())
```

## 📈 Coverage Reports

### Generate Coverage Report

```powershell
# Terminal report
coverage run -m pytest app/tests/
coverage report

# HTML report
coverage html
# Opens in: htmlcov/index.html
```

### Coverage Targets

- **Overall Coverage**: > 90%
- **Critical Paths**: 100%
  - Intent classification
  - Safety detection
  - API authentication
  - Error handling

### View Coverage by File

```powershell
coverage report --show-missing
```

### Example Output

```
Name                          Stmts   Miss  Cover   Missing
-----------------------------------------------------------
app/services/agent.py           145      8    94%   67-69, 234-236
app/api/routes.py               98      5    95%   145-147
app/db/models.py                45      0   100%
-----------------------------------------------------------
TOTAL                           288     13    95%
```

## 🔧 Test Configuration

### pytest.ini

```ini
[tool:pytest]
testpaths = app/tests
python_files = test_*.py
asyncio_mode = auto
addopts = -v --cov=app --cov-report=html
```

### Environment Variables for Testing

Create `backend/.env.test`:

```env
APP_ENV=testing
DATABASE_URL=sqlite+aiosqlite:///:memory:
OPENROUTER_API_KEY=test-key-for-mocking
```

Load in tests:
```python
from dotenv import load_dotenv
load_dotenv('.env.test')
```

## 🔍 Debugging Tests

### Run with PDB Debugger

```powershell
python -m pytest app/tests/test_api.py --pdb
```

### Run with Print Statements

```powershell
python -m pytest app/tests/ -s  # -s disables output capture
```

### Run Last Failed Tests

```powershell
python -m pytest --lf  # --last-failed
```

### Run Failed Tests First

```powershell
python -m pytest --ff  # --failed-first
```

## 🚨 Common Issues & Solutions

### Issue: Import Errors

```
ModuleNotFoundError: No module named 'app'
```

**Solution:**
```python
import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
```

### Issue: Async Test Not Running

```
RuntimeWarning: coroutine was never awaited
```

**Solution:**
```python
# Add decorator
@pytest.mark.asyncio
async def test_async_function():
    result = await async_operation()
```

### Issue: Database Conflicts

```
sqlalchemy.exc.OperationalError: database is locked
```

**Solution:**
Use in-memory database for tests:
```python
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"
```

### Issue: API Key Errors in Tests

**Solution:**
Mock environment variables:
```python
@patch.dict(os.environ, {"OPENROUTER_API_KEY": "test-key"})
def test_with_api_key(self):
    ...
```

## 📝 Best Practices

### 1. Test Independence
- Each test should be independent
- Use `setUp()` and `tearDown()` for fixtures
- Clean up database after each test

### 2. Descriptive Names
```python
# Good
def test_casual_mode_detects_routine_checkin(self):
    pass

# Bad
def test_mode(self):
    pass
```

### 3. AAA Pattern
```python
def test_feature(self):
    # Arrange
    input_data = setup_test_data()
    
    # Act
    result = function_under_test(input_data)
    
    # Assert
    assert result == expected_value
```

### 4. Mock External Dependencies
```python
@patch('openai.OpenAI')
def test_with_mocked_api(self, mock_openai):
    mock_openai.return_value = MagicMock()
    # Test code here
```

### 5. Test Edge Cases
- Empty inputs
- Null values
- Maximum lengths
- Invalid data types
- Concurrent requests

## 🔄 Continuous Integration

### GitHub Actions Example

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    - uses: actions/setup-python@v2
      with:
        python-version: '3.9'
    
    - name: Install dependencies
      run: |
        cd backend
        pip install -r requirements.txt
    
    - name: Run tests
      run: |
        cd backend
        python -m pytest app/tests/ --cov=app
```

## 📚 Additional Resources

- [pytest Documentation](https://docs.pytest.org/)
- [pytest-asyncio](https://pytest-asyncio.readthedocs.io/)
- [Coverage.py](https://coverage.readthedocs.io/)
- [HTTP Testing with httpx](https://www.python-httpx.org/)

## 🎯 Quick Reference

```powershell
# Run all tests
python -m pytest app/tests/ -v

# Run with coverage
python -m pytest app/tests/ --cov=app --cov-report=html

# Run specific test
python -m pytest app/tests/test_api.py::test_name -v

# Run and stop on first failure
python -m pytest app/tests/ -x

# Run in parallel (requires pytest-xdist)
python -m pytest app/tests/ -n auto

# Run with markers
python -m pytest app/tests/ -m "not slow"
```

---

**Happy Testing! 🧪**
