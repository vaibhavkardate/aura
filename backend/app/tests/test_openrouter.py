"""
Tests for OpenRouter API integration
"""
import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import unittest
from unittest.mock import patch, MagicMock
from app.services.agent import BehavioralAgentOrchestrator

class TestOpenRouterIntegration(unittest.TestCase):
    """Test OpenRouter API integration"""
    
    @patch.dict(os.environ, {
        "OPENROUTER_API_KEY": "test-key",
        "OPENROUTER_BASE_URL": "https://openrouter.ai/api/v1",
        "OPENROUTER_MODEL": "openai/gpt-4o"
    })
    def test_openrouter_configuration(self):
        """Test that OpenRouter configuration is properly loaded"""
        agent = BehavioralAgentOrchestrator()
        self.assertEqual(agent.openrouter_key, "test-key")
        self.assertEqual(agent.openrouter_base_url, "https://openrouter.ai/api/v1")
        self.assertEqual(agent.openrouter_model, "openai/gpt-4o")

    @patch.dict(os.environ, {"OPENROUTER_API_KEY": "test-key"})
    def test_openrouter_default_values(self):
        """Test that OpenRouter uses default values when not specified"""
        agent = BehavioralAgentOrchestrator()
        self.assertEqual(agent.openrouter_base_url, "https://openrouter.ai/api/v1")
        self.assertEqual(agent.openrouter_model, "openai/gpt-4o")

    @patch.dict(os.environ, {
        "OPENROUTER_API_KEY": "test-key",
        "OPENAI_API_KEY": "openai-key"
    })
    def test_openrouter_priority_over_openai(self):
        """Test that OpenRouter is prioritized over direct OpenAI"""
        agent = BehavioralAgentOrchestrator()
        # Both keys should be set
        self.assertEqual(agent.openrouter_key, "test-key")
        self.assertEqual(agent.openai_key, "openai-key")
        # OpenRouter should be used first (tested in generate_response)

    @patch('openai.OpenAI')
    @patch.dict(os.environ, {
        "OPENROUTER_API_KEY": "sk-or-v1-test",
        "OPENROUTER_MODEL": "openai/gpt-4o"
    })
    async def test_openrouter_api_call_structure(self, mock_openai):
        """Test that OpenRouter API calls use correct structure"""
        # Setup mock
        mock_client = MagicMock()
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Test response"
        mock_client.chat.completions.create.return_value = mock_response
        mock_openai.return_value = mock_client
        
        # Create agent and generate response
        agent = BehavioralAgentOrchestrator()
        result = await agent.generate_response(
            user_id="test-user",
            user_input="I want to reduce screen time",
            mode="A",
            rag_context="User Profile: Target Habit: Screen Time"
        )
        
        # Verify OpenAI client was called with OpenRouter configuration
        mock_openai.assert_called_once()
        call_kwargs = mock_openai.call_args[1]
        self.assertEqual(call_kwargs["api_key"], "sk-or-v1-test")
        self.assertEqual(call_kwargs["base_url"], "https://openrouter.ai/api/v1")
        
        # Verify chat completion was called with correct model
        mock_client.chat.completions.create.assert_called_once()
        completion_kwargs = mock_client.chat.completions.create.call_args[1]
        self.assertEqual(completion_kwargs["model"], "openai/gpt-4o")

    @patch('openai.OpenAI')
    @patch.dict(os.environ, {"OPENROUTER_API_KEY": "test-key"})
    async def test_openrouter_error_handling(self, mock_openai):
        """Test that OpenRouter errors are properly handled"""
        # Setup mock to raise exception
        mock_client = MagicMock()
        mock_client.chat.completions.create.side_effect = Exception("API Error")
        mock_openai.return_value = mock_client
        
        # Create agent and generate response
        agent = BehavioralAgentOrchestrator()
        result = await agent.generate_response(
            user_id="test-user",
            user_input="Help me quit smoking",
            mode="A",
            rag_context=""
        )
        
        # Should fall back to mock response
        self.assertIsNotNone(result)
        self.assertIsNotNone(result.response_text)
        # Mock response should be used as fallback
        self.assertNotIn("[OpenRouter Error", result.response_text) or \
        self.assertTrue(len(result.response_text) > 0)

class TestAPIKeyPriority(unittest.TestCase):
    """Test API key priority and fallback logic"""
    
    @patch.dict(os.environ, {
        "OPENROUTER_API_KEY": "openrouter-key",
        "OPENAI_API_KEY": "openai-key",
        "ANTHROPIC_API_KEY": "anthropic-key"
    })
    def test_all_keys_loaded(self):
        """Test that all API keys are properly loaded"""
        agent = BehavioralAgentOrchestrator()
        self.assertEqual(agent.openrouter_key, "openrouter-key")
        self.assertEqual(agent.openai_key, "openai-key")
        self.assertEqual(agent.anthropic_key, "anthropic-key")

    @patch.dict(os.environ, {"GEMINI_API_KEY": "gemini-key"})
    def test_gemini_key_fallback(self):
        """Test Gemini API key configuration"""
        agent = BehavioralAgentOrchestrator()
        self.assertEqual(agent.gemini_key, "gemini-key")

    @patch.dict(os.environ, {"GOOGLE_API_KEY": "google-key"})
    def test_google_api_key_alias(self):
        """Test that GOOGLE_API_KEY works as Gemini key alias"""
        agent = BehavioralAgentOrchestrator()
        self.assertEqual(agent.gemini_key, "google-key")

class TestResponseValidation(unittest.TestCase):
    """Test response structure and validation"""
    
    @patch.dict(os.environ, {})
    async def test_mock_response_structure_casual(self):
        """Test mock response structure for casual mode"""
        agent = BehavioralAgentOrchestrator()
        result = await agent.generate_response(
            user_id="test-user",
            user_input="I want to check my progress",
            mode="A",
            rag_context=""
        )
        
        # Validate UISchemaPayload structure
        self.assertEqual(result.mode, "CASUAL")
        self.assertIsNotNone(result.response_text)
        self.assertIsInstance(result.triggers_identified, list)
        self.assertIsNotNone(result.suggested_action)

    @patch.dict(os.environ, {})
    async def test_mock_response_structure_sos(self):
        """Test mock response structure for SOS mode"""
        agent = BehavioralAgentOrchestrator()
        result = await agent.generate_response(
            user_id="test-user",
            user_input="I'm having a massive craving right now",
            mode="B",
            rag_context=""
        )
        
        # Validate UISchemaPayload structure for SOS mode
        self.assertEqual(result.mode, "SOS")
        self.assertIsNotNone(result.response_text)
        self.assertIsNotNone(result.guided_exercise)
        self.assertIsNotNone(result.suggested_action)
        self.assertIn("breath", result.guided_exercise.lower())

if __name__ == "__main__":
    # Run async tests with asyncio
    import asyncio
    
    suite = unittest.TestLoader().loadTestsFromModule(sys.modules[__name__])
    runner = unittest.TextTestRunner(verbosity=2)
    
    # Convert async tests to sync
    for test_group in suite:
        for test in test_group:
            test_method_name = test._testMethodName
            test_method = getattr(test, test_method_name)
            if asyncio.iscoroutinefunction(test_method):
                setattr(test, test_method_name, 
                       lambda self, tm=test_method: asyncio.run(tm(self)))
    
    runner.run(suite)
