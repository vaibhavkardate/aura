from pydantic import BaseModel, EmailStr, Field, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import List, Optional

# --- User Schemas ---
class UserCreate(BaseModel):
    email: EmailStr

class UserResponse(BaseModel):
    id: UUID
    email: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Habit Profile Schemas ---
class HabitProfileCreate(BaseModel):
    target_habit: str = Field(..., description="E.g., Screen Time, Vaping, Doomscrolling")
    core_triggers: List[str] = Field(..., description="List of common triggers")
    daily_goal_minutes: int = Field(..., ge=0, description="Target limit or reduction goal in minutes")

class HabitProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    target_habit: str
    core_triggers: List[str]
    daily_goal_minutes: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Behavioral Log Schemas ---
class BehavioralLogCreate(BaseModel):
    behavior_type: str = Field(..., description="E.g., Screen Time, Vaping, Doomscrolling")
    duration_metric: int = Field(..., ge=0, description="Duration in minutes or occurrence count")
    emotional_state_pre: str = Field(..., description="Emotional state before the behavior (e.g., Anxious, Bored)")

class BehavioralLogResponse(BaseModel):
    id: UUID
    user_id: UUID
    timestamp: datetime
    behavior_type: str
    duration_metric: int
    emotional_state_pre: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Chat Session & Message Schemas ---
class ChatSessionCreate(BaseModel):
    email: EmailStr

class ChatMessageCreate(BaseModel):
    message_text: str = Field(..., min_length=1)

class ChatMessageResponse(BaseModel):
    id: UUID
    session_id: UUID
    sender: str
    message_text: str
    mode: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ChatSessionResponse(BaseModel):
    id: UUID
    user_id: UUID
    session_token: str
    summary: Optional[str]
    updated_at: datetime
    messages: List[ChatMessageResponse] = []

    model_config = ConfigDict(from_attributes=True)


# --- UI Schema Output Payload (As required by Step 4 of the challenge) ---
class UISchemaPayload(BaseModel):
    mode: str = Field(..., description="A: CASUAL or B: SOS")
    response_text: str = Field(..., description="Empathic CBT response (Casual) or Grounding Urge Surfing guide (SOS)")
    guided_exercise: Optional[str] = Field(None, description="Detailed instruction for breathing or wave visualization")
    triggers_identified: List[str] = Field(default_factory=list)
    suggested_action: Optional[str] = Field(None, description="Suggested action to divert attention")
    safety_disclaimer: Optional[str] = Field(None, description="Appended healthcare override if danger detected")


# --- Stats & Insights Schemas ---
class EmotionStats(BaseModel):
    emotion: str
    count: int

class HabitStatsResponse(BaseModel):
    total_logs: int
    total_duration: int
    average_duration: float
    logs_by_type: dict
    emotions_breakdown: List[EmotionStats]
