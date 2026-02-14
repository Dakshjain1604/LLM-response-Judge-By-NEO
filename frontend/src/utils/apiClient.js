import apiConfig from '../config/apiConfig';

class ApiClient {
  constructor() {
    this.baseUrl = apiConfig.baseUrl;
  }

  async request(url, options = {}) {
    const config = {
      ...options,
      headers: {
        ...apiConfig.headers,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async validateApiKey(provider, apiKey) {
    return this.request(apiConfig.endpoints.validateKey, {
      method: 'POST',
      body: JSON.stringify({ provider, api_key: apiKey }),
    });
  }

  async evaluateResponses(responses, rubricId, customRubric, apiKey, provider) {
    return this.request(apiConfig.endpoints.evaluate, {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey,
        'X-Provider': provider,
      },
      body: JSON.stringify({
        responses,
        rubric_id: rubricId,
        custom_rubric: customRubric,
      }),
    });
  }

  async getResults(filters = {}) {
    const params = new URLSearchParams(filters);
    return this.request(`${apiConfig.endpoints.results}?${params}`);
  }

  async improveResponse(question, response, evaluation, rubricId, customRubric, apiKey, provider) {
    return this.request(apiConfig.endpoints.improve, {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey,
        'X-Provider': provider,
      },
      body: JSON.stringify({
        question,
        response,
        evaluation,
        rubric_id: rubricId,
        custom_rubric: customRubric,
      }),
    });
  }

  async getDemoResults() {
    return this.request(apiConfig.endpoints.demoResults);
  }

  async getRubrics() {
    return this.request(apiConfig.endpoints.rubrics);
  }

  async createRubric(rubric) {
    return this.request(apiConfig.endpoints.rubrics, {
      method: 'POST',
      body: JSON.stringify(rubric),
    });
  }

  async getRubric(id) {
    return this.request(`${apiConfig.endpoints.rubrics}/${id}`);
  }

  async deleteRubric(id) {
    return this.request(`${apiConfig.endpoints.rubrics}/${id}`, {
      method: 'DELETE',
    });
  }
}

export default new ApiClient();