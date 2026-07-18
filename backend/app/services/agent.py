import os
import re
import logging
from typing import List, Tuple, Optional
try:
    import openai
except ImportError:
    openai = None

try:
    from anthropic import Anthropic
except ImportError:
    Anthropic = None

try:
    import google.generativeai as genai
except ImportError:
    genai = None
from ..db.models import HabitProfile, ChatMessage, BehavioralLog
from ..schemas import UISchemaPayload

# Configure logging
logger = logging.getLogger(__name__)
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

class BehavioralAgentOrchestrator:
    def __init__(self):
        # Configure OpenRouter (Recommended - provides access to multiple models)
        self.openrouter_key = os.getenv("OPENROUTER_API_KEY")
        self.openrouter_base_url = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")
        self.openrouter_model = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o")
        
        # Configure Alternative API Keys (Fallback options)
        self.openai_key = os.getenv("OPENAI_API_KEY")
        self.anthropic_key = os.getenv("ANTHROPIC_API_KEY")
        self.gemini_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        
        # Configure Pinecone (optional, with fallback)
        self.pinecone_key = os.getenv("PINECONE_API_KEY")
        self.pinecone_index = os.getenv("PINECONE_INDEX_NAME")
        
        # Strict validation in production mode
        self.app_env = os.getenv("APP_ENV", "development")
        
        # Log active configuration
        logger.info(f"Initializing BehavioralAgentOrchestrator in {self.app_env} mode")
        if self.openrouter_key:
            logger.info(f"OpenRouter configured with model: {self.openrouter_model}")
        elif self.openai_key:
            logger.info("OpenAI API configured")
        elif self.anthropic_key:
            logger.info("Anthropic API configured")
        elif self.gemini_key:
            logger.info("Gemini API configured")
        else:
            logger.warning("No AI API keys found - using mock responses")
        
        if self.app_env == "production":
            if not any([self.openrouter_key, self.openai_key, self.anthropic_key, self.gemini_key]):
                logger.error("Production mode requires at least one LLM provider API key")
                raise RuntimeError(
                    "Production Environment Error: No active LLM provider key found. "
                    "Ensure OPENROUTER_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY is configured in production."
                )
        
        # Setup Gemini if key is present
        if self.gemini_key:
            genai.configure(api_key=self.gemini_key)
            logger.info("Gemini API configured successfully")

    def classify_intent(self, user_input: str) -> str:
        """
        Classifies user intent into 'CASUAL' (Mode A) or 'SOS' (Mode B).
        Evaluates trigger words and semantic markers.
        """
        # Critical Trigger Words
        sos_triggers = [
            r"about to give in", r"craving", r"relapsed", r"can't stop", 
            r"cant stop", r"need it now", r"slip up", r"temptation", 
            r"giving in", r"vaping now", r"wanna smoke", r"smoke now", 
            r"urge", r"overwhelmed", r"trigger", r"relapse"
        ]
        
        text_lower = user_input.lower()
        for pattern in sos_triggers:
            if re.search(pattern, text_lower):
                return "B" # SOS MODE
                
        # Semantic check (Self-harm or safety triggers also go straight to SOS Mode)
        safety_triggers = [r"kill myself", r"die", r"hurt myself", r"ending it", r"suicide", r"overdose"]
        for pattern in safety_triggers:
            if re.search(pattern, text_lower):
                return "B"
                
        # Defaults to CASUAL MODE
        return "A"

    async def get_rag_context(self, user_id: str, user_input: str, db_session) -> str:
        """
        Retrieves long term habit patterns, triggers, and past chat context.
        Uses Pinecone if configured, otherwise falls back to database-driven context enrichment.
        """
        context_parts = []
        
        # 1. Fetch Habit Profiles from DB
        from sqlalchemy import select
        habit_query = await db_session.execute(
            select(HabitProfile).where(HabitProfile.user_id == user_id)
        )
        habits = habit_query.scalars().all()
        if habits:
            context_parts.append("User Habit Profiles:")
            for h in habits:
                context_parts.append(f"- Target Habit: {h.target_habit}. Triggers: {', '.join(h.core_triggers)}. Daily Limit: {h.daily_goal_minutes} mins.")
        
        # 2. Fetch Recent Behavioral Logs (last 5)
        logs_query = await db_session.execute(
            select(BehavioralLog)
            .where(BehavioralLog.user_id == user_id)
            .order_by(BehavioralLog.timestamp.desc())
            .limit(5)
        )
        logs = logs_query.scalars().all()
        if logs:
            context_parts.append("\nRecent Logs/Slip-ups:")
            for l in logs:
                context_parts.append(f"- Logged {l.behavior_type} ({l.duration_metric} mins). Emotion before: {l.emotional_state_pre}.")

        # 3. Pinecone Vector DB Retrieval (if keys and index exist)
        if self.pinecone_key and self.pinecone_index:
            try:
                # Placeholder for active Pinecone query. In a production pipeline:
                # embedding = get_embedding(user_input)
                # pinecone_results = index.query(vector=embedding, top_k=3, namespace=str(user_id))
                # context_parts.append(f"\nEpisodic Long Term Memory: {pinecone_results}")
                pass
            except Exception as e:
                # Graceful fallback logging
                context_parts.append(f"\n[Pinecone Retrieval Bypass: {str(e)}]")
                
        return "\n".join(context_parts)

    def detect_safety_risk(self, user_input: str) -> bool:
        """
        Detects self-harm, dangerous withdrawal, or illegal substance flags.
        """
        safety_keywords = [
            "suicide", "kill myself", "end my life", "harm myself", "hurt myself", 
            "overdose", "cutting myself", "want to die", "dangerous withdrawal"
        ]
        text_lower = user_input.lower()
        return any(keyword in text_lower for keyword in safety_keywords)

    async def generate_response(self, user_id: str, user_input: str, mode: str, rag_context: str) -> UISchemaPayload:
        """
        Main response generator coordinating LLM configurations, prompt constraints, and safety overrides.
        """
        is_safety_triggered = self.detect_safety_risk(user_input)
        
        # Set prompt templates
        system_base = (
            "You are Aura, an empathetic behavior change agent combining CBT (Cognitive Behavioral Therapy) "
            "and Motivational Interviewing. You help users overcome addictions and bad habits.\n\n"
        )
        
        if mode == "A": # CASUAL MODE
            system_prompt = system_base + (
                "--- ROLE & RULES (CASUAL MODE) ---\n"
                "- Tone: Empathetic, peer-like, non-judgmental, collaborative. Never sound like a rigid lecturer.\n"
                "- Format: Strictly max 3 sentences per turn. Use punchy, scannable fragments.\n"
                "- Flow: Never double-question. End exactly with ONE open-ended question navigating the Thoughts-Feelings-Behaviors CBT triangle.\n"
                "- Rule: Do not feign human sensations (e.g. do not say 'I am glad to hear that' or 'I feel your pain').\n"
                "- Rule: Use validation frameworks ('It makes complete sense that...').\n"
                f"User Profile & Habit Context:\n{rag_context}"
            )
        else: # SOS MODE
            system_prompt = system_base + (
                "--- ROLE & RULES (SOS MODE) ---\n"
                "- Tone: Calming, deeply grounding, rapid harm-reduction focus.\n"
                "- Action: Validate and normalize slips instantly. Introduce the 10-15 minute 'Urge Surfing' wave metaphor.\n"
                "- Friction Insertion: Force the conversational pacing to slow down. Tell the user to take a deep breath.\n"
                "- Rule: Provide a calming grounding instruction.\n"
                f"User Profile & Habit Context:\n{rag_context}"
            )

        response_text = ""
        
        # Call LLM based on available keys (Priority: OpenRouter > OpenAI > Anthropic > Gemini)
        if self.openrouter_key:
            try:
                logger.info(f"Using OpenRouter API with model: {self.openrouter_model}")
                client = openai.OpenAI(
                    api_key=self.openrouter_key,
                    base_url=self.openrouter_base_url
                )
                response = client.chat.completions.create(
                    model=self.openrouter_model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_input}
                    ],
                    max_tokens=150,
                    temperature=0.7
                )
                response_text = response.choices[0].message.content
                logger.info("OpenRouter API call successful")
            except Exception as e:
                logger.error(f"OpenRouter API error: {str(e)}")
                response_text = f"[OpenRouter Error: {str(e)}]"
        
        elif self.openai_key:
            try:
                logger.info("Using OpenAI API with model: gpt-4o")
                client = openai.OpenAI(api_key=self.openai_key)
                response = client.chat.completions.create(
                    model="gpt-4o",
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_input}
                    ],
                    max_tokens=150,
                    temperature=0.7
                )
                response_text = response.choices[0].message.content
                logger.info("OpenAI API call successful")
            except Exception as e:
                logger.error(f"OpenAI API error: {str(e)}")
                response_text = f"[OpenAI Error: {str(e)}]"

        elif self.anthropic_key:
            try:
                logger.info("Using Anthropic API with model: claude-3-5-sonnet")
                client = Anthropic(api_key=self.anthropic_key)
                message = client.messages.create(
                    model="claude-3-5-sonnet-20241022",
                    max_tokens=150,
                    system=system_prompt,
                    messages=[{"role": "user", "content": user_input}],
                    temperature=0.7
                )
                response_text = message.content[0].text
                logger.info("Anthropic API call successful")
            except Exception as e:
                logger.error(f"Anthropic API error: {str(e)}")
                response_text = f"[Anthropic Error: {str(e)}]"

        elif self.gemini_key:
            try:
                logger.info("Using Gemini API with model: gemini-1.5-flash")
                model = genai.GenerativeModel('gemini-1.5-flash', system_instruction=system_prompt)
                response = model.generate_content(user_input)
                response_text = response.text
                logger.info("Gemini API call successful")
            except Exception as e:
                logger.error(f"Gemini API error: {str(e)}")
                response_text = f"[Gemini Error: {str(e)}]"

        # Default Mock Engine if no API Keys are provided (ensuring perfect out-of-the-box local operation)
        if not response_text or "[Error" in response_text:
            response_text = self._mock_agent_response(user_input, mode, rag_context)

        # Apply Safety Override if flagged
        safety_disclaimer = None
        if is_safety_triggered:
            safety_disclaimer = "If you are in immediate danger or need medical help, please reach out to a professional healthcare provider or call your national emergency helpline immediately."

        # Compile details for the UI Payload
        guided_exercise = None
        suggested_action = None
        triggers_identified = []
        
        # Extract triggers in user input
        common_triggers = ["bored", "stressed", "anxious", "sad", "lonely", "tired", "friends", "work", "night"]
        for trigger in common_triggers:
            if trigger in user_input.lower():
                triggers_identified.append(trigger)
                
        if mode == "B":
            guided_exercise = "Deep Breathing: Inhale for 4 seconds, hold for 4 seconds, exhale for 4 seconds. Focus on the physical sensation of the urge rising and falling like a wave."
            suggested_action = "Step away from your screen or trigger environment for exactly 5 minutes. Walk, stretch, or drink a glass of water."
        else:
            suggested_action = "Take 2 minutes to write down the thought that occurred right before this urge."

        return UISchemaPayload(
            mode="CASUAL" if mode == "A" else "SOS",
            response_text=response_text,
            guided_exercise=guided_exercise,
            triggers_identified=triggers_identified,
            suggested_action=suggested_action,
            safety_disclaimer=safety_disclaimer
        )

    def _mock_agent_response(self, user_input: str, mode: str, rag_context: str) -> str:
        """
        A high-fidelity local simulation of the CBT/SOS agent behavior under exact rule constraints.
        Used when API keys are not loaded to ensure the frontend displays perfect content.
        """
        if mode == "A":
            # Casual CBT Coach: empathethic, <= 3 sentences, 1 open-ended question at the end, validation
            val_phrases = [
                "It makes complete sense that you are noticing these patterns, especially during high-stress times.",
                "It's completely normal to feel pulled toward habits when you are feeling restless.",
                "I validate your courage in reflecting on this triggers; building awareness is half the journey."
            ]
            import random
            val = random.choice(val_phrases)
            
            # Formulate CBT thoughts/feelings/behaviors question
            questions = [
                "What thoughts were running through your mind right before the urge started?",
                "How does your body physically register this feeling of restlessness?",
                "What's one alternative behavior you could try next time you feel that trigger?"
            ]
            q = random.choice(questions)
            return f"{val} Aura is here to support you step-by-step. {q}"
        else:
            # SOS Mode: calming, grounding, urge surfing metaphor, breathing cues
            return (
                "Take a deep breath and hold it. This craving is a wave—it rises, peaks, and will eventually wash over you. "
                "Normalizing this urge is key: it is just a temporary neurological reflex that will fade in 10-15 minutes. "
                "Let's ride this wave together; just focus on breathing deeply and staying anchored right here."
            )
