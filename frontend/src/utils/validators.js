export const validateApiKey = (key) => {
  if (!key || key.trim().length === 0) {
    return 'API key is required';
  }
  if (key.length < 10) {
    return 'API key seems too short';
  }
  return null;
};

export const validateProvider = (provider) => {
  const validProviders = ['anthropic', 'openai', 'gemini', 'ollama'];
  if (!provider || !validProviders.includes(provider.toLowerCase())) {
    return 'Please select a valid provider';
  }
  return null;
};

export const validateRubric = (rubric) => {
  if (!rubric.name || rubric.name.trim().length === 0) {
    return 'Rubric name is required';
  }

  if (!rubric.criteria || Object.keys(rubric.criteria).length === 0) {
    return 'At least one criterion is required';
  }

  let totalWeight = 0;
  for (const [key, criterion] of Object.entries(rubric.criteria)) {
    if (!criterion.weight || criterion.weight <= 0) {
      return `Criterion "${key}" must have a positive weight`;
    }
    totalWeight += criterion.weight;
  }

  if (Math.abs(totalWeight - 100) > 0.01) {
    return `Total weight must equal 100% (current: ${totalWeight}%)`;
  }

  return null;
};

export const sanitizeInput = (text, maxLength = 10000) => {
  if (!text) return '';
  return text.trim().slice(0, maxLength);
};