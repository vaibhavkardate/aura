// API Configuration for Aura
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const apiConfig = {
  baseURL: API_BASE_URL,
  endpoints: {
    auth: `${API_BASE_URL}/api/auth`,
    habits: `${API_BASE_URL}/api/habits`,
    logs: `${API_BASE_URL}/api/logs`,
    stats: `${API_BASE_URL}/api/stats`,
    chat: `${API_BASE_URL}/api/chat/session`,
    chatMessage: `${API_BASE_URL}/api/chat/message`,
    interventions: `${API_BASE_URL}/api/interventions`,
  }
};

export default apiConfig;
