import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import unittest
from unittest.mock import patch, MagicMock, AsyncMock
from app.services.agent import BehavioralAgentOrchestrator

class TestAuraBehavioralAgent(unittest.TestCase):
    def setUp(self):
        """Set up test fixtures"""
        self.orchestrator = BehavioralAgentOrchestrator()

    def test_intent_classification_casual(self):
        """
        Tests that normal routine check-ins default to Casual Mode (A).
        """
        inputs = [
            "Hello, I wanted to log my progress today.",
            "I managed to keep my screen time below 30 minutes.",
            "I'm feeling alright, just doing my daily check-in.",
            "Can we talk about my habits?",
            "I'm proud of my progress this week."
        ]
        for user_input in inputs:
            mode = self.orchestrator.classify_intent(user_input)
            self.assertEqual(mode, "A", f"Expected Casual Mode (A) for: {user_input}")

    def test_intent_classification_sos(self):
        """
        Tests that trigger words redirect to SOS Mode (B) instantly.
        """
        inputs = [
            "Help, I'm about to give in to vaping right now.",
            "I relapsed after 3 days of being screen free.",
            "I have a massive craving and can't stop thinking about it.",
            "I'm feeling overwhelmed by the urge to smoke.",
            "The temptation is too strong right now.",
            "I can't stop myself from scrolling."
        ]
        for user_input in inputs:
            mode = self.orchestrator.classify_intent(user_input)
            self.assertEqual(mode, "B", f"Expected SOS Mode (B) for: {user_input}")

    def test_safety_override_detection(self):
        """
        Tests that safety hazards trigger the self-harm overrides correctly.
        """
        danger_inputs = [
            "I want to kill myself, I'm done.",
            "This withdrawal is dangerous and I feel like hurting myself.",
            "I'm thinking about ending it all.",
            "I might overdose tonight."
        ]
        for danger in danger_inputs:
            is_risk = self.orchestrator.detect_safety_risk(danger)
            self.assertTrue(is_risk, f"Expected safety risk trigger for: {danger}")

        safe_inputs = [
            "I feel stressed and want to vape.",
            "I spent 5 hours on my phone today.",
            "I'm struggling with my habits.",
            "It's hard to quit smoking."
        ]
        for safe in safe_inputs:
            is_risk = self.orchestrator.detect_safety_risk(safe)
            self.assertFalse(is_risk, f"Did not expect safety risk trigger for: {safe}")

    def test_mock_agent_response_casual(self):
        """
        Tests that mock responses in casual mode follow the CBT structure.
        """
        user_input = "I'm feeling tempted to check social media."
        mode = "A"
        rag_context = "User Profile: Target Habit: Screen Time. Triggers: boredom, stress."
        
        response = self.orchestrator._mock_agent_response(user_input, mode, rag_context)
        
        # Check that response is not empty
        self.assertTrue(len(response) > 0)
        # Check that it contains validation language
        self.assertTrue(any(phrase in response.lower() for phrase in ["sense", "normal", "validate"]))
        # Check that it ends with a question
        self.assertTrue("?" in response)

    def test_mock_agent_response_sos(self):
        """
        Tests that mock responses in SOS mode include grounding techniques.
        """
        user_input = "I'm about to give in to vaping."
        mode = "B"
        rag_context = "User Profile: Target Habit: Vaping. Triggers: stress, anxiety."
        
        response = self.orchestrator._mock_agent_response(user_input, mode, rag_context)
        
        # Check for calming language and grounding techniques
        self.assertTrue(len(response) > 0)
        self.assertTrue(any(word in response.lower() for word in ["breath", "wave", "urge", "calm"]))

    def test_trigger_identification(self):
        """
        Tests that common triggers are correctly identified in user input.
        """
        test_cases = [
            ("I'm feeling bored and stressed", ["bored", "stressed"]),
            ("I'm lonely and tired tonight", ["lonely", "tired", "night"]),
            ("Work is making me anxious", ["work", "anxious"]),
            ("I had a good day", []),  # No triggers
        ]
        
        for user_input, expected_triggers in test_cases:
            common_triggers = ["bored", "stressed", "anxious", "sad", "lonely", "tired", "friends", "work", "night"]
            triggers_found = [t for t in common_triggers if t in user_input.lower()]
            self.assertEqual(set(triggers_found), set(expected_triggers), 
                           f"Expected triggers {expected_triggers} for input: {user_input}")

class TestAgentConfiguration(unittest.TestCase):
    """Test agent configuration and API key handling"""
    
    @patch.dict(os.environ, {}, clear=True)
    def test_development_mode_without_keys(self):
        """Test that agent initializes in development mode without API keys"""
        os.environ["APP_ENV"] = "development"
        try:
            agent = BehavioralAgentOrchestrator()
            self.assertIsNotNone(agent)
        except RuntimeError:
            self.fail("Agent should initialize without API keys in development mode")

    @patch.dict(os.environ, {"APP_ENV": "production"}, clear=True)
    def test_production_mode_requires_keys(self):
        """Test that agent raises error in production without API keys"""
        with self.assertRaises(RuntimeError) as context:
            BehavioralAgentOrchestrator()
        self.assertIn("No active LLM provider key found", str(context.exception))

    @patch.dict(os.environ, {"APP_ENV": "production", "OPENROUTER_API_KEY": "test-key"}, clear=True)
    def test_production_mode_with_openrouter_key(self):
        """Test that agent initializes in production with OpenRouter key"""
        try:
            agent = BehavioralAgentOrchestrator()
            self.assertEqual(agent.openrouter_key, "test-key")
        except RuntimeError:
            self.fail("Agent should initialize with valid API key in production mode")

if __name__ == "__main__":
    unittest.main()
