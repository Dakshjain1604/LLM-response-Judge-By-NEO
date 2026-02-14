const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiConfig = {
  baseUrl: API_URL,
  endpoints: {
    validateKey: `${API_URL}/api/validate-key`,
    evaluate: `${API_URL}/api/evaluate`,
    results: `${API_URL}/api/results`,
    improve: `${API_URL}/api/improve`,
    demoResults: `${API_URL}/api/demo-results`,
    rubrics: `${API_URL}/api/rubrics`,
  },
  headers: {
    'Content-Type': 'application/json',
  },
};

export default apiConfig;