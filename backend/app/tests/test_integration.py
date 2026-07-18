import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool

from app.main import app
from app.db.database import Base, get_db
from app.db import models

# Test database URL (using SQLite for testing)
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

# Create test engine
test_engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=NullPool,
)

TestingSessionLocal = sessionmaker(
    test_engine, class_=AsyncSession, expire_on_commit=False
)

@pytest.fixture
async def db_session():
    """Create a fresh database session for each test"""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        yield session
    
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture
async def client(db_session: AsyncSession):
    """Create a test client with database session override"""
    async def override_get_db():
        yield db_session
    
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

@pytest.mark.asyncio
class TestAuthEndpoints:
    """Test authentication and user management endpoints"""
    
    async def test_create_user(self, client: AsyncClient):
        """Test user creation via auth endpoint"""
        response = await client.post(
            "/api/auth",
            json={"email": "test@example.com"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "test@example.com"
        assert "id" in data
        assert "created_at" in data

    async def test_user_idempotency(self, client: AsyncClient):
        """Test that same user email returns existing user"""
        # Create user first time
        response1 = await client.post(
            "/api/auth",
            json={"email": "test@example.com"}
        )
        user_id_1 = response1.json()["id"]
        
        # Create same user again
        response2 = await client.post(
            "/api/auth",
            json={"email": "test@example.com"}
        )
        user_id_2 = response2.json()["id"]
        
        assert user_id_1 == user_id_2

@pytest.mark.asyncio
class TestHabitEndpoints:
    """Test habit profile management endpoints"""
    
    async def test_create_habit_profile(self, client: AsyncClient):
        """Test creating a habit profile"""
        # Create user first
        await client.post("/api/auth", json={"email": "test@example.com"})
        
        # Create habit profile
        response = await client.post(
            "/api/habits",
            params={"email": "test@example.com"},
            json={
                "target_habit": "Screen Time",
                "core_triggers": ["boredom", "stress", "anxiety"],
                "daily_goal_minutes": 120
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["target_habit"] == "Screen Time"
        assert len(data["core_triggers"]) == 3
        assert data["daily_goal_minutes"] == 120

    async def test_get_habit_profiles(self, client: AsyncClient):
        """Test retrieving all habit profiles for a user"""
        # Create user
        await client.post("/api/auth", json={"email": "test@example.com"})
        
        # Create multiple habit profiles
        habits = [
            {"target_habit": "Screen Time", "core_triggers": ["boredom"], "daily_goal_minutes": 120},
            {"target_habit": "Vaping", "core_triggers": ["stress"], "daily_goal_minutes": 0},
        ]
        
        for habit in habits:
            await client.post(
                "/api/habits",
                params={"email": "test@example.com"},
                json=habit
            )
        
        # Retrieve all habits
        response = await client.get(
            "/api/habits",
            params={"email": "test@example.com"}
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2

@pytest.mark.asyncio
class TestBehavioralLogEndpoints:
    """Test behavioral logging endpoints"""
    
    async def test_create_behavioral_log(self, client: AsyncClient):
        """Test creating a behavioral log entry"""
        # Create user
        await client.post("/api/auth", json={"email": "test@example.com"})
        
        # Create log
        response = await client.post(
            "/api/logs",
            params={"email": "test@example.com"},
            json={
                "behavior_type": "Screen Time",
                "duration_metric": 180,
                "emotional_state_pre": "Bored"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["behavior_type"] == "Screen Time"
        assert data["duration_metric"] == 180
        assert data["emotional_state_pre"] == "Bored"

    async def test_get_behavioral_logs(self, client: AsyncClient):
        """Test retrieving behavioral logs for a user"""
        # Create user
        await client.post("/api/auth", json={"email": "test@example.com"})
        
        # Create multiple logs
        logs = [
            {"behavior_type": "Screen Time", "duration_metric": 120, "emotional_state_pre": "Bored"},
            {"behavior_type": "Vaping", "duration_metric": 5, "emotional_state_pre": "Stressed"},
        ]
        
        for log in logs:
            await client.post(
                "/api/logs",
                params={"email": "test@example.com"},
                json=log
            )
        
        # Retrieve all logs
        response = await client.get(
            "/api/logs",
            params={"email": "test@example.com"}
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2

@pytest.mark.asyncio
class TestStatsEndpoints:
    """Test habit statistics endpoints"""
    
    async def test_get_habit_stats(self, client: AsyncClient):
        """Test retrieving habit statistics"""
        # Create user
        await client.post("/api/auth", json={"email": "test@example.com"})
        
        # Create multiple logs
        logs = [
            {"behavior_type": "Screen Time", "duration_metric": 120, "emotional_state_pre": "Bored"},
            {"behavior_type": "Screen Time", "duration_metric": 90, "emotional_state_pre": "Stressed"},
            {"behavior_type": "Vaping", "duration_metric": 5, "emotional_state_pre": "Anxious"},
        ]
        
        for log in logs:
            await client.post(
                "/api/logs",
                params={"email": "test@example.com"},
                json=log
            )
        
        # Get stats
        response = await client.get(
            "/api/stats",
            params={"email": "test@example.com"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["total_logs"] == 3
        assert data["total_duration"] == 215
        assert data["average_duration"] > 0
        assert "Screen Time" in data["logs_by_type"]
        assert "Vaping" in data["logs_by_type"]
        assert len(data["emotions_breakdown"]) == 3

@pytest.mark.asyncio
class TestChatEndpoints:
    """Test chat and AI agent endpoints"""
    
    async def test_create_chat_session(self, client: AsyncClient):
        """Test creating a chat session"""
        response = await client.post(
            "/api/chat/session",
            json={"email": "test@example.com"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "session_token" in data
        assert "messages" in data
        assert isinstance(data["messages"], list)

    async def test_send_chat_message_casual(self, client: AsyncClient):
        """Test sending a casual mode message"""
        # Create session first
        session_response = await client.post(
            "/api/chat/session",
            json={"email": "test@example.com"}
        )
        session_token = session_response.json()["session_token"]
        
        # Send message
        response = await client.post(
            "/api/chat/message",
            params={"session_token": session_token},
            json={"message_text": "I want to track my screen time today."}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["mode"] == "CASUAL"
        assert "response_text" in data
        assert len(data["response_text"]) > 0

    async def test_send_chat_message_sos(self, client: AsyncClient):
        """Test sending an SOS mode message"""
        # Create session first
        session_response = await client.post(
            "/api/chat/session",
            json={"email": "test@example.com"}
        )
        session_token = session_response.json()["session_token"]
        
        # Send SOS message
        response = await client.post(
            "/api/chat/message",
            params={"session_token": session_token},
            json={"message_text": "I'm having a massive craving right now and can't stop."}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["mode"] == "SOS"
        assert "guided_exercise" in data
        assert "suggested_action" in data

    async def test_send_chat_message_safety_trigger(self, client: AsyncClient):
        """Test that safety disclaimer appears for dangerous content"""
        # Create session
        session_response = await client.post(
            "/api/chat/session",
            json={"email": "test@example.com"}
        )
        session_token = session_response.json()["session_token"]
        
        # Send safety-triggering message
        response = await client.post(
            "/api/chat/message",
            params={"session_token": session_token},
            json={"message_text": "I want to hurt myself, I can't take this anymore."}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["safety_disclaimer"] is not None
        assert "professional healthcare provider" in data["safety_disclaimer"].lower()

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
