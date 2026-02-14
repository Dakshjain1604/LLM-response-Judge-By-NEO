import { useState, useEffect } from 'react';

const STORAGE_KEYS = {
  API_KEY: 'neo_llm_judge_api_key',
  PROVIDER: 'neo_llm_judge_provider',
};

export const useApiKey = () => {
  const [apiKey, setApiKey] = useState('');
  const [provider, setProvider] = useState('anthropic');
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem(STORAGE_KEYS.API_KEY);
    const storedProvider = localStorage.getItem(STORAGE_KEYS.PROVIDER);

    if (storedKey) {
      setApiKey(storedKey);
      setIsConfigured(true);
    }
    if (storedProvider) {
      setProvider(storedProvider);
    }
  }, []);

  const saveApiKey = (key, prov) => {
    localStorage.setItem(STORAGE_KEYS.API_KEY, key);
    localStorage.setItem(STORAGE_KEYS.PROVIDER, prov);
    setApiKey(key);
    setProvider(prov);
    setIsConfigured(true);
  };

  const clearApiKey = () => {
    localStorage.removeItem(STORAGE_KEYS.API_KEY);
    localStorage.removeItem(STORAGE_KEYS.PROVIDER);
    setApiKey('');
    setProvider('anthropic');
    setIsConfigured(false);
  };

  return {
    apiKey,
    provider,
    isConfigured,
    saveApiKey,
    clearApiKey,
  };
};