from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List
import uuid

from ..db.database import get_db
from ..db import models
from .. import schemas
from ..services.agent import BehavioralAgentOrchestrator

router = APIRouter()
orchestrator = BehavioralAgentOrchestrator()

# Helper to automatically create or get a user to simplify local demos
async def get_or_create_demo_user(email: str, db: AsyncSession) -> models.User:
    result = await db.execute(select(models.User).where(models.User.email == email))
    user = result.scalar_one_or_none()
    if not user:
        user = models.User(email=email)
        db.add(user)
        await db.commit()
        await db.refresh(user)
    return user

# --- Auth / User Endpoint ---
@router.post("/auth", response_model=schemas.UserResponse)
async def authenticate_user(payload: schemas.UserCreate, db: AsyncSession = Depends(get_db)):
    user = await get_or_create_demo_user(payload.email, db)
    return user


# --- Habit Profile Endpoints ---
@router.post("/habits", response_model=schemas.HabitProfileResponse)
async def create_habit_profile(
    habit: schemas.HabitProfileCreate,
    email: str,
    db: AsyncSession = Depends(get_db)
):
    user = await get_or_create_demo_user(email, db)
    
    # Create the habit profile
    new_habit = models.HabitProfile(
        user_id=user.id,
        target_habit=habit.target_habit,
        core_triggers=habit.core_triggers,
        daily_goal_minutes=habit.daily_goal_minutes
    )
    db.add(new_habit)
    await db.commit()
    await db.refresh(new_habit)
    return new_habit

@router.get("/habits", response_model=List[schemas.HabitProfileResponse])
async def get_habit_profiles(email: str, db: AsyncSession = Depends(get_db)):
    user = await get_or_create_demo_user(email, db)
    result = await db.execute(
        select(models.HabitProfile).where(models.HabitProfile.user_id == user.id)
    )
    return result.scalars().all()


# --- Behavioral Log Endpoints ---
@router.post("/logs", response_model=schemas.BehavioralLogResponse)
async def create_behavioral_log(
    log: schemas.BehavioralLogCreate,
    email: str,
    db: AsyncSession = Depends(get_db)
):
    user = await get_or_create_demo_user(email, db)
    
    new_log = models.BehavioralLog(
        user_id=user.id,
        behavior_type=log.behavior_type,
        duration_metric=log.duration_metric,
        emotional_state_pre=log.emotional_state_pre
    )
    db.add(new_log)
    await db.commit()
    await db.refresh(new_log)
    return new_log

@router.get("/logs", response_model=List[schemas.BehavioralLogResponse])
async def get_behavioral_logs(email: str, db: AsyncSession = Depends(get_db)):
    user = await get_or_create_demo_user(email, db)
    result = await db.execute(
        select(models.BehavioralLog)
        .where(models.BehavioralLog.user_id == user.id)
        .order_by(models.BehavioralLog.timestamp.desc())
    )
    return result.scalars().all()


# --- Insights / Stats Endpoints ---
@router.get("/stats", response_model=schemas.HabitStatsResponse)
async def get_habit_stats(email: str, db: AsyncSession = Depends(get_db)):
    user = await get_or_create_demo_user(email, db)
    
    # 1. Total logs
    logs_result = await db.execute(
        select(models.BehavioralLog).where(models.BehavioralLog.user_id == user.id)
    )
    logs = logs_result.scalars().all()
    
    total_logs = len(logs)
    total_duration = sum(l.duration_metric for l in logs)
    average_duration = (total_duration / total_logs) if total_logs > 0 else 0
    
    # 2. Logs by type
    logs_by_type = {}
    for l in logs:
        logs_by_type[l.behavior_type] = logs_by_type.get(l.behavior_type, 0) + 1
        
    # 3. Emotions breakdown
    emotions_map = {}
    for l in logs:
        emotions_map[l.emotional_state_pre] = emotions_map.get(l.emotional_state_pre, 0) + 1
        
    emotions_breakdown = [
        schemas.EmotionStats(emotion=k, count=v) for k, v in emotions_map.items()
    ]
    
    # Sort emotions by count desc
    emotions_breakdown.sort(key=lambda x: x.count, reverse=True)
    
    return schemas.HabitStatsResponse(
        total_logs=total_logs,
        total_duration=total_duration,
        average_duration=average_duration,
        logs_by_type=logs_by_type,
        emotions_breakdown=emotions_breakdown
    )


# --- Chat Endpoints ---
@router.post("/chat/session", response_model=schemas.ChatSessionResponse)
async def create_chat_session(payload: schemas.ChatSessionCreate, db: AsyncSession = Depends(get_db)):
    user = await get_or_create_demo_user(payload.email, db)
    
    # Check if a session already exists to avoid cluttering sessions
    session_token = f"sess_{user.email.split('@')[0]}"
    result = await db.execute(
        select(models.ChatSession).where(models.ChatSession.session_token == session_token)
    )
    session = result.scalar_one_or_none()
    
    if not session:
        session = models.ChatSession(
            user_id=user.id,
            session_token=session_token,
            summary="Initial CBT Behavioral Change Chat Setup"
        )
        db.add(session)
        await db.commit()
        await db.refresh(session)
        
    # Fetch messages
    msg_result = await db.execute(
        select(models.ChatMessage)
        .where(models.ChatMessage.session_id == session.id)
        .order_by(models.ChatMessage.created_at.asc())
    )
    messages = msg_result.scalars().all()
    
    # Format and return
    response_session = schemas.ChatSessionResponse.model_validate(session)
    response_session.messages = [schemas.ChatMessageResponse.model_validate(m) for m in messages]
    return response_session

@router.post("/chat/message", response_model=schemas.UISchemaPayload)
async def send_chat_message(
    session_token: str,
    message_in: schemas.ChatMessageCreate,
    db: AsyncSession = Depends(get_db)
):
    # 1. Fetch Session and User
    result = await db.execute(
        select(models.ChatSession).where(models.ChatSession.session_token == session_token)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
        
    user_id = session.user_id
    user_input = message_in.message_text

    # 2. Run Pipeline (Step 4 & 5 of requirements)
    # A. Intent Classification Node
    mode = orchestrator.classify_intent(user_input)
    
    # B. Context Enrichment (RAG via database context)
    rag_context = await orchestrator.get_rag_context(user_id, user_input, db)
    
    # C. Target Prompt Execution (Generates response with constraints and overlays)
    payload = await orchestrator.generate_response(user_id, user_input, mode, rag_context)

    # 3. Store Messages in DB
    user_msg = models.ChatMessage(
        session_id=session.id,
        sender="user",
        message_text=user_input,
        mode=payload.mode.lower()
    )
    ai_msg = models.ChatMessage(
        session_id=session.id,
        sender="ai",
        message_text=payload.response_text,
        mode=payload.mode.lower()
    )
    db.add_all([user_msg, ai_msg])
    
    # Update Session summary periodically
    if payload.triggers_identified:
        summary_update = f"Trigger words detected: {', '.join(payload.triggers_identified)}."
        session.summary = (session.summary or "") + " " + summary_update
        
    await db.commit()
    
    return payload
